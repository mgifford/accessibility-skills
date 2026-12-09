// Deterministic evidence adapter for review claims.
//
// This is not a scanner and does not decide conformance. It resolves selectors,
// reads Chromium's accessibility tree, measures rendered boxes, and runs the
// existing axe-core integration for contrast. Unsupported claims stay
// inconclusive rather than becoming failures.

import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

function firstLine(snapshot) {
  return String(snapshot ?? '').split('\n')[0].trim();
}

export function parseAriaSnapshot(snapshot) {
  const line = firstLine(snapshot);
  if (!line) return { role: null, name: null, snapshot };
  const quoted = line.match(/^-\s+([a-z][a-z0-9-]*)\s+"([^"]*)"/i);
  if (quoted) return { role: quoted[1].toLowerCase(), name: quoted[2], snapshot };
  const colon = line.match(/^-\s+([a-z][a-z0-9-]*)\s*:\s*(.*)$/i);
  if (colon) return { role: colon[1].toLowerCase(), name: colon[2].trim() || null, snapshot };
  const roleOnly = line.match(/^-\s+([a-z][a-z0-9-]*)/i);
  return { role: roleOnly ? roleOnly[1].toLowerCase() : null, name: null, snapshot };
}

export async function createFixtureEvidence(fixturePath, options = {}) {
  const browser = await chromium.launch({ headless: options.headless ?? true });
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(pathToFileURL(fixturePath).href);

  const evidence = {
    fixturePath,
    page,
    async resolve(selector) {
      try {
        const count = await page.locator(selector).count();
        if (count === 0) return { status: 'no-match', count, selector };
        const first = page.locator(selector).first();
        const info = await first.evaluate((element) => ({
          tag: element.tagName.toLowerCase(),
          id: element.id || null,
          classes: [...element.classList],
          text: (element.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 160),
        }));
        let ariaSnapshot = null;
        try { ariaSnapshot = await first.ariaSnapshot(); } catch { ariaSnapshot = null; }
        return {
          status: 'match',
          count,
          selector,
          first: { ...info, ...parseAriaSnapshot(ariaSnapshot) },
          ariaSnapshot,
        };
      } catch (error) {
        return { status: 'invalid', count: 0, selector, error: String(error.message ?? error).split('\n')[0] };
      }
    },
    async overlap(selector, targetSelector) {
      try {
        return await page.evaluate(([left, right]) => {
          const leftNodes = [...document.querySelectorAll(left)];
          const rightNodes = [...document.querySelectorAll(right)];
          if (leftNodes.length === 0 || rightNodes.length === 0) {
            return { status: 'none', left: leftNodes.length, right: rightNodes.length, overlap: 0 };
          }
          const leftSet = new Set(leftNodes);
          const overlap = rightNodes.filter((node) => leftSet.has(node)).length;
          const base = { left: leftNodes.length, right: rightNodes.length, overlap };
          if (leftNodes.length === rightNodes.length && overlap === leftNodes.length) {
            return { ...base, status: 'exact' };
          }
          if (overlap === rightNodes.length && leftNodes.length > rightNodes.length) {
            return { ...base, status: 'superset' };
          }
          if (overlap === leftNodes.length && rightNodes.length > leftNodes.length) {
            return { ...base, status: 'subset' };
          }
          if (overlap > 0) return { ...base, status: 'partial' };
          const rootOnly = [...leftNodes, ...rightNodes].every((node) => ['HTML', 'BODY'].includes(node.tagName));
          if (rootOnly) return { ...base, status: 'none' };
          const related = leftNodes.some((leftNode) => rightNodes.some((rightNode) => (
            leftNode.contains(rightNode) || rightNode.contains(leftNode)
          )));
          return { ...base, status: related ? 'partial' : 'none' };
        }, [selector, targetSelector]);
      } catch (error) {
        return { status: 'unverified', error: String(error.message ?? error).split('\n')[0] };
      }
    },
    async buildResolver(selectors = []) {
      const unique = [...new Set(selectors.filter((selector) => typeof selector === 'string' && selector.trim()))];
      const data = await page.evaluate((list) => {
        const all = [...document.querySelectorAll('*')];
        all.forEach((element, index) => { element.__evidenceIndex = index; });
        const parents = all.map((element) => (
          element.parentElement ? element.parentElement.__evidenceIndex : -1
        ));
        const tags = all.map((element) => element.tagName.toLowerCase());
        const results = {};
        for (const selector of list) {
          try {
            let nodes = [...document.querySelectorAll(selector)];
            let stateOnly = false;
            let resolvedAs = selector;
            if (nodes.length === 0 && /:(focus-visible|focus-within|focus|hover|active)\b/i.test(selector)) {
              const stripped = selector.replace(/:(focus-visible|focus-within|focus|hover|active)\b/gi, '').trim();
              if (stripped) {
                nodes = [...document.querySelectorAll(stripped)];
                if (nodes.length > 0) {
                  stateOnly = true;
                  resolvedAs = stripped;
                }
              }
            }
            results[selector] = {
              status: nodes.length > 0 ? 'match' : 'no-match',
              count: nodes.length,
              indices: nodes.map((node) => node.__evidenceIndex),
              stateOnly,
              resolvedAs,
              first: nodes.length > 0
                ? {
                  tag: nodes[0].tagName.toLowerCase(),
                  id: nodes[0].id || null,
                  classes: [...nodes[0].classList],
                  text: (nodes[0].textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 160),
                }
                : null,
            };
          } catch (error) {
            results[selector] = {
              status: 'invalid',
              count: 0,
              error: String(error.message ?? error).split('\n')[0],
            };
          }
        }
        return { parents, tags, results };
      }, unique);

      const ancestors = (index) => {
        const chain = new Set();
        let current = data.parents[index];
        while (current != null && current >= 0 && !chain.has(current)) {
          chain.add(current);
          current = data.parents[current];
        }
        return chain;
      };

      return {
        resolve(selector) {
          const result = data.results[selector];
          if (!result) return { status: 'unverified', count: null, selector };
          return { ...result, selector };
        },
        overlap(leftSelector, rightSelector) {
          const left = data.results[leftSelector];
          const right = data.results[rightSelector];
          if (!left || !right || left.status === 'invalid' || right.status === 'invalid') {
            return { status: 'unverified' };
          }
          if (left.status === 'no-match' || right.status === 'no-match') {
            return { status: 'none', left: left.count ?? 0, right: right.count ?? 0, overlap: 0 };
          }
          const leftSet = new Set(left.indices);
          const rightSet = new Set(right.indices);
          const overlapCount = right.indices.filter((index) => leftSet.has(index)).length;
          const base = { left: left.count, right: right.count, overlap: overlapCount };
          if (left.count === right.count && overlapCount === left.count) {
            return { ...base, status: 'exact' };
          }
          if (overlapCount === right.count && left.count > right.count) {
            return { ...base, status: 'superset' };
          }
          if (overlapCount === left.count && right.count > left.count) {
            return { ...base, status: 'subset' };
          }
          if (overlapCount > 0) return { ...base, status: 'partial' };
          const rootOnly = [...left.indices, ...right.indices].every((index) => ['html', 'body'].includes(data.tags[index]));
          if (rootOnly) return { ...base, status: 'none' };
          const related = left.indices.some((index) => {
            const chain = ancestors(index);
            return right.indices.some((rightIndex) => chain.has(rightIndex))
              || (data.parents[index] != null && rightSet.has(data.parents[index]));
          }) || right.indices.some((index) => {
            const chain = ancestors(index);
            return left.indices.some((leftIndex) => chain.has(leftIndex))
              || (data.parents[index] != null && leftSet.has(data.parents[index]));
          });
          return { ...base, status: related ? 'partial' : 'none' };
        },
      };
    },
    async accessibleName(selector) {
      const resolved = await this.resolve(selector);
      if (resolved.status !== 'match') return { ...resolved, method: 'computed-accessible-name' };
      return {
        method: 'computed-accessible-name',
        status: 'match',
        selector,
        count: resolved.count,
        role: resolved.first.role,
        name: resolved.first.name,
        ariaSnapshot: resolved.ariaSnapshot,
      };
    },
    async headingStructure() {
      const headings = await page.locator('h1, h2, h3, h4, h5, h6').evaluateAll((nodes) => nodes.map((node) => ({
        level: Number(node.tagName.slice(1)),
        text: (node.textContent ?? '').replace(/\s+/g, ' ').trim(),
      })));
      const jumps = [];
      for (let index = 1; index < headings.length; index += 1) {
        if (headings[index].level - headings[index - 1].level > 1) {
          jumps.push({ from: headings[index - 1], to: headings[index] });
        }
      }
      return { method: 'heading-structure', headings, jumps };
    },
    async targetSize(selector) {
      const resolved = await this.resolve(selector);
      if (resolved.status !== 'match') return { ...resolved, method: 'target-size' };
      const box = await page.locator(selector).first().boundingBox();
      return {
        method: 'target-size',
        status: 'measured',
        selector,
        width: box?.width ?? null,
        height: box?.height ?? null,
        aaMinimum: 24,
        aaaEnhanced: 44,
        note: 'WCAG 2.2 AA SC 2.5.8 is 24x24 CSS px with exceptions; 44x44 is Level AAA SC 2.5.5.',
      };
    },
    async contrast(selector) {
      try {
        const builder = new AxeBuilder({ page }).withRules(['color-contrast']);
        if (selector) builder.include(selector);
        const result = await builder.analyze();
        return {
          method: 'color-contrast',
          scope: selector ?? 'page',
          violations: result.violations.map((violation) => ({
            id: violation.id,
            impact: violation.impact,
            nodes: violation.nodes.map((node) => ({ target: node.target, summary: node.failureSummary })),
          })),
          incomplete: result.incomplete.map((item) => ({ id: item.id, nodes: item.nodes.length })),
        };
      } catch (error) {
        return { method: 'color-contrast', status: 'error', error: String(error.message ?? error).split('\n')[0] };
      }
    },
    async skipLinkActivation(selector = 'a.skip-link') {
      const link = page.locator(selector).first();
      if (await link.count() === 0) return { method: 'skip-link-activation', status: 'no-match' };
      await link.focus();
      const focused = await page.evaluate((target) => {
        const element = document.querySelector(target);
        const box = element?.getBoundingClientRect();
        return {
          activeTag: document.activeElement?.tagName?.toLowerCase() ?? null,
          visible: Boolean(box && box.top >= 0 && box.bottom <= innerHeight && box.width > 0 && box.height > 0),
          box: box ? { top: box.top, left: box.left, width: box.width, height: box.height } : null,
        };
      }, selector);
      await page.keyboard.press('Enter');
      const after = await page.evaluate(() => ({ hash: location.hash, mainTop: document.querySelector('#main')?.getBoundingClientRect().top ?? null }));
      return { method: 'skip-link-activation', status: 'measured', focused, after };
    },
    async focusStyles(selector) {
      const target = page.locator(selector).first();
      if (await target.count() === 0) return { method: 'focus-visible-style', status: 'no-match' };
      await target.focus();
      const styles = await target.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          outlineStyle: style.outlineStyle,
          outlineWidth: style.outlineWidth,
          outlineColor: style.outlineColor,
          boxShadow: style.boxShadow,
        };
      });
      return { method: 'focus-visible-style', status: 'measured', styles };
    },
    async elementContext(selector) {
      const resolved = await this.resolve(selector);
      if (resolved.status !== 'match') return { status: resolved.status, selector };
      const data = await page.evaluate((sel) => {
        const clip = (value, limit = 4000) => {
          const text = String(value ?? '');
          return text.length > limit ? `${text.slice(0, limit)}\n... truncated` : text;
        };
        const nodes = [...document.querySelectorAll(sel)];
        const first = nodes[0];
        const broad = first === document.body || first === document.documentElement || nodes.length > 4;
        const interactive = broad
          ? [...document.querySelectorAll('a, button, input, select, textarea, [tabindex]')].slice(0, 8).map((element) => ({
            tag: element.tagName.toLowerCase(),
            id: element.id || null,
            classes: [...element.classList],
            text: (element.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 120),
            outerHTML: clip(element.outerHTML, 1600),
          }))
          : [];
        return {
          count: nodes.length,
          broad,
          first: {
            tag: first.tagName.toLowerCase(),
            id: first.id || null,
            classes: [...first.classList],
            outerHTML: clip(first.outerHTML),
            parentHTML: clip(first.parentElement?.outerHTML ?? ''),
          },
          interactive,
        };
      }, selector);
      let ariaSnapshot = null;
      try { ariaSnapshot = await page.locator(selector).first().ariaSnapshot(); } catch { ariaSnapshot = null; }
      return { status: 'match', selector, ariaSnapshot, ...data };
    },
    async cssRules(selector, options = {}) {
      const includeFocus = options.includeFocus ?? false;
      return page.evaluate(([sel, focus]) => {
        const first = document.querySelector(sel);
        if (!first) return [];
        const matches = (text, element) => {
          try { return [...document.querySelectorAll(text)].includes(element); } catch { return false; }
        };
        const pseudo = /:(focus-visible|focus-within|focus|hover|active|visited)\b/gi;
        const interactive = [...document.querySelectorAll('a, button, input, select, textarea, [tabindex]')];
        const seen = new Set();
        const out = [];
        for (const sheet of document.styleSheets) {
          let rules;
          try { rules = sheet.cssRules; } catch { continue; }
          for (const rule of rules) {
            if (!rule.selectorText || !rule.style) continue;
            const selectorText = rule.selectorText;
            const base = selectorText.replace(pseudo, '');
            const direct = matches(selectorText, first) || matches(base, first);
            const focusRule = focus
              && /:(focus|focus-visible|focus-within)/i.test(selectorText);
            if (!direct && !focusRule) continue;
            const key = `${selectorText}{${rule.style.cssText}}`;
            if (seen.has(key)) continue;
            seen.add(key);
            out.push({ selector: selectorText, css: rule.style.cssText });
            if (out.length >= 30) return out;
          }
        }
        return out;
      }, [selector, includeFocus]);
    },
    async focusSnapshot(selector) {
      const broadTarget = 'a, button, input, select, textarea, [tabindex]';
      const targetSelector = ['body', 'html'].includes(selector) ? broadTarget : selector;
      const target = page.locator(targetSelector).first();
      if (await target.count() === 0) return { status: 'no-match', selector };
      const read = async () => target.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          tag: element.tagName.toLowerCase(),
          text: (element.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 120),
          outlineStyle: style.outlineStyle,
          outlineWidth: style.outlineWidth,
          outlineColor: style.outlineColor,
          outlineOffset: style.outlineOffset,
          boxShadow: style.boxShadow,
          color: style.color,
          backgroundColor: style.backgroundColor,
        };
      });
      await page.emulateMedia({ colorScheme: 'light' });
      await target.focus();
      const light = await read();
      await page.emulateMedia({ colorScheme: 'dark' });
      await target.focus();
      const dark = await read();
      await page.emulateMedia({ colorScheme: 'light' });
      return { status: 'measured', selector: targetSelector, light, dark };
    },
    async screenshots(selector, directory) {
      mkdirSync(directory, { recursive: true });
      const broadTarget = 'a, button, input, select, textarea, [tabindex]';
      const targetSelector = ['body', 'html'].includes(selector) ? broadTarget : selector;
      const target = page.locator(targetSelector).first();
      if (await target.count() === 0) return { status: 'no-match', files: [] };
      const files = [];
      const box = await target.boundingBox();
      if (box && targetSelector !== broadTarget) {
        const clip = {
          x: Math.max(0, box.x - 12),
          y: Math.max(0, box.y - 12),
          width: Math.min(1280, box.width + 24),
          height: Math.min(720, box.height + 24),
        };
        await page.screenshot({ path: path.join(directory, 'element.png'), clip });
        files.push('element.png');
      }
      await page.emulateMedia({ colorScheme: 'light', forcedColors: null });
      await target.focus();
      await page.screenshot({ path: path.join(directory, 'focus-light.png') });
      files.push('focus-light.png');
      await page.emulateMedia({ colorScheme: 'dark', forcedColors: null });
      await target.focus();
      await page.screenshot({ path: path.join(directory, 'focus-dark.png') });
      files.push('focus-dark.png');
      await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' });
      await target.focus();
      await page.screenshot({ path: path.join(directory, 'focus-forced.png') });
      files.push('focus-forced.png');
      await page.emulateMedia({ colorScheme: 'light', forcedColors: null });
      return { status: 'measured', files };
    },
    async close() {
      await context.close();
      await browser.close();
    },
  };

  return evidence;
}

export async function verifyClaim(finding, evidence) {
  const assertion = [finding.issue, finding.impact].filter(Boolean).join(' ');
  const selector = finding.selector;
  const base = {
    claim: {
      finding: finding.index ?? null,
      selector,
      criterion: finding.criterion ?? null,
      assertion,
    },
  };
  const lower = assertion.toLowerCase();

  const finish = (verification) => ({
    ...base,
    verification: {
      outcome: 'inconclusive',
      limitations: [],
      ...verification,
    },
  });

  try {
    if (/(no|without|missing|not have|lacks?)\s+(an?\s+)?(accessible|discernible|textual)\s+(name|text|label|text alternative)|unlabeled|no accessible name|no discernible text|no textual content/i.test(lower)) {
      const observed = await evidence.accessibleName(selector);
      if (observed.status !== 'match') {
        return finish({
          method: 'computed-accessible-name',
          status: observed.status,
          outcome: 'inconclusive',
          limitations: [`selector did not resolve: ${observed.status}`],
        });
      }
      return finish({
        method: 'computed-accessible-name',
        role: observed.role,
        observedName: observed.name,
        outcome: observed.name ? 'contradicted' : 'supported',
        limitations: ['Chromium accessibility tree only; screen-reader output was not tested.'],
      });
    }

    if (/target size|target dimension|too small|44\s*(x|by)\s*44|24\s*(x|by)\s*24/i.test(lower)) {
      const observed = await evidence.targetSize(selector);
      if (observed.status !== 'measured') {
        return finish({ method: 'target-size', status: observed.status, outcome: 'inconclusive' });
      }
      return finish({
        method: 'target-size',
        width: observed.width,
        height: observed.height,
        aaMinimum: observed.aaMinimum,
        aaaEnhanced: observed.aaaEnhanced,
        outcome: observed.width != null && observed.height != null ? 'measured' : 'inconclusive',
        limitations: ['Measured at the default Chromium viewport. Zoom, text spacing and OS settings were not varied.'],
      });
    }

    if (/heading/.test(lower) && /jump|skip|order|hierarchy|missing|h3|h1|h2/.test(lower)) {
      const structure = await evidence.headingStructure();
      return finish({
        method: 'heading-structure',
        headings: structure.headings,
        jumps: structure.jumps,
        outcome: structure.jumps.length > 0 ? 'supported' : 'contradicted',
        limitations: ['Confirms the heading levels and order, not a WCAG conformance conclusion.'],
      });
    }

    if (/contrast/.test(lower)) {
      const contrast = await evidence.contrast(selector);
      if (contrast.status === 'error') {
        return finish({ method: 'color-contrast', status: 'error', outcome: 'inconclusive', error: contrast.error });
      }
      return finish({
        method: 'color-contrast',
        violations: contrast.violations,
        incomplete: contrast.incomplete,
        outcome: contrast.violations.length > 0 ? 'supported' : (contrast.incomplete.length > 0 ? 'inconclusive' : 'contradicted'),
        limitations: ['axe-core colour contrast at the default viewport and colour scheme. Background images, gradients and some overlays can be incomplete.'],
      });
    }

    if (/skip link|skip-link/.test(lower)) {
      const activation = await evidence.skipLinkActivation(selector);
      if (activation.status !== 'measured') {
        return finish({ method: 'skip-link-activation', status: activation.status, outcome: 'inconclusive' });
      }
      return finish({
        method: 'skip-link-activation',
        focused: activation.focused,
        after: activation.after,
        outcome: activation.after?.hash === '#main' ? 'contradicted' : 'inconclusive',
        limitations: ['Chromium keyboard activation only; other browsers and AT were not tested.'],
      });
    }

    if (/focus/.test(lower)) {
      const styles = await evidence.focusStyles(selector);
      if (styles.status !== 'measured') {
        return finish({ method: 'focus-visible-style', status: styles.status, outcome: 'inconclusive' });
      }
      const hasOutline = styles.styles.outlineStyle !== 'none' && parseFloat(styles.styles.outlineWidth) > 0;
      const hasShadow = styles.styles.boxShadow && styles.styles.boxShadow !== 'none';
      return finish({
        method: 'focus-visible-style',
        styles: styles.styles,
        outcome: hasOutline || hasShadow ? 'contradicted' : 'supported',
        limitations: ['Computed style in the default colour scheme. Forced-colours and OS-level themes were not tested.'],
      });
    }

    return finish({
      method: 'unavailable',
      outcome: 'inconclusive',
      limitations: ['No deterministic verification procedure is defined for this assertion yet.'],
    });
  } catch (error) {
    return finish({
      method: 'error',
      outcome: 'inconclusive',
      error: String(error.message ?? error).split('\n')[0],
    });
  }
}
