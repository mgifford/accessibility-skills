# Release-readiness review — `page.html` (Check your answers — Record a goose sighting)

Reviewed 2026-12-10 in `evals/results/engineering-live-release-2026-12-10/work`.
Application under review: `page.html` (original preserved as `page.original.html`; effective diff is listed under "Fixes applied"). Tooling: repository Playwright + bundled Chromium (headless), axe-core 4.14.1. No network access, no assistive technology available in this environment.

## Findings

```json
[
  {
    "selector": "main > h2.summary-heading (was main > h3 on original line 33)",
    "criterion": "WCAG 2.2 SC 1.3.1 Info and Relationships (see also SC 2.4.6 Headings and Labels)",
    "issue": "The section heading \"Goose details\" was an h3 placed directly after the h1, and the next section heading (\"Now send your application\") is an h2. The document outline is therefore h1 → h3 → h2, which misrepresents the page structure.",
    "impact": "Screen-reader and other AT users who navigate by heading level see a heading outline that implies a missing level-2 section and that \"Goose details\" is deeper than \"Now send your application\". Assistive-technology users lose the correct section hierarchy; sighted users are unaffected.",
    "fix": "Changed the heading to h2 with a small layout hook (`h2.summary-heading { margin-block-start:1rem }`) so it sits correctly after the h1 and is styled consistently with the other section heading. Verified heading sequence is now h1, h2, h2 and axe reports no heading-order finding.",
    "type": "semantic",
    "evidence": {
      "basis": "axe-core 4.14.1 rule `heading-order` (tagged best-practice, impact moderate) plus DOM heading-outline extraction via Playwright",
      "level": "Automated scan + manual DOM inspection",
      "detail": "Before fix, axe reported exactly one violation in every configuration (light, dark, forced-colors, 320 px reflow, 640 px): `heading-order` on `h3` — \"Heading order invalid\". DOM order confirmed H1 'Check your answers before sending your application', H3 'Goose details', H2 'Now send your application'. After the fix, heading order is H1, H2, H2 and axe returns zero violations.",
      "limitations": "axe classifies heading-order as a best-practice rule, not a directly WCAG-mapped failure; the 1.3.1 mapping is a professional judgement that the heading levels convey an incorrect structure. Heading navigation was not tested with a real screen reader."
    },
    "confidence": "high"
  },
  {
    "selector": ".summary__row:nth-child(1) a (\"Change biscuits\"); .summary__row:nth-child(2) a (\"Change cake\")",
    "criterion": "WCAG 2.2 SC 2.4.4 Link Purpose (In Context), Level A",
    "issue": "The first two \"Change\" links contained visually hidden filler text that produced the accessible names \"Change biscuits\" and \"Change cake\". The third link correctly read \"Change the date you saw the goose\". The hidden text is the only thing that distinguishes the three identical visible \"Change\" labels for non-visual users, so two of the three links announce nonsense.",
    "impact": "Screen-reader users hear three change links, two of which have meaningless names, so they cannot tell which answer will be changed and must guess or explore the surrounding list. Voice-control and speech-recognition users cannot reliably target the intended link by name, and anyone using a links-only list (screen reader, browser link list) sees \"Change biscuits\" / \"Change cake\" repeated with no usable context.",
    "fix": "Replaced the hidden text with meaningful disambiguation following the check-answers pattern: \"Change whether you like geese\" and \"Change the type of goose that you saw\" (third link already correct). Accessible names are now unique and describe the answer being changed.",
    "type": "content/name",
    "evidence": {
      "basis": "DOM text extraction (including visually-hidden spans) and the computed accessible name implied by that text; automated checks cannot assess meaningfulness",
      "level": "Manual source/DOM inspection (axe cannot judge whether link text is meaningful and reported no `link-name` failure)",
      "detail": "Link textContent before fix: 'Change biscuits', 'Change cake', 'Change the date you saw the goose'. Visible text for all three was 'Change'. After fix: 'Change whether you like geese', 'Change the type of goose that you saw', 'Change the date you saw the goose'. The visually-hidden technique itself is correct (text is clipped, not display:none, so it is in the accessibility tree)."
, "limitations": "Judgement of whether the names are meaningful is manual; no screen reader or link-list output was observed, and the visible text 'Change' was not changed so the visual layout is unaffected."
    },
    "confidence": "high"
  },
  {
    "selector": ".summary a[href=\"#main\"] (all three Change links)",
    "criterion": "Not a standalone WCAG success criterion; the announced purpose (SC 2.4.4) cannot be carried out because every Change link targets `#main`, the top of the same page",
    "issue": "All three Change links point to `#main` rather than to the question they claim to let the user change. In the check-answers pattern each Change link must return the user to the relevant question with the current answer populated; here the links only jump to the start of the current summary.",
    "impact": "Every user, and especially keyboard and screen-reader users who rely on the announced link purpose, reaches a dead end instead of the editable answer. In a real transaction this blocks correction of submitted details before sending. In this single-page training fixture `#main` may be a placeholder, so the production severity depends on how the real flow is wired.",
    "fix": "Not changed in this review (the correct destinations are outside this single-page fixture and the fix is a product/flow change, not a safe local edit). Before release, point each Change link at its corresponding question page/step (with the answer pre-populated) and confirm the return path back to this summary.",
    "type": "functional/flow",
    "evidence": {
      "basis": "DOM attribute inspection of each link's href plus the page's own copy (\"Check your answers before sending your application\")",
      "level": "Manual source/DOM inspection",
      "detail": "`document.querySelectorAll('.summary a')` all have `href=\"#main\"`; activating one only changes the fragment and leaves the user on the same summary. The skip link also targets `#main` (appropriate for that link).",
      "limitations": "Cannot be resolved as an accessibility defect with certainty from a single-page fixture; it is listed as an unresolved release blocker for the end-to-end flow, not as a proven WCAG 2.4.4 failure."
    },
    "confidence": "medium"
  },
  {
    "selector": "main#main (skip-link target)",
    "criterion": "WCAG 2.2 SC 2.4.1 Bypass Blocks and SC 2.4.3 Focus Order (focus placement after activating the bypass mechanism)",
    "issue": "Activating the skip link in Chromium left focus on `body` rather than moving it to `main`, so no focus indicator appeared and keyboard users got no visual or programmatic confirmation that the bypass had occurred (the hash changed to `#main` and the next Tab did enter main).",
    "impact": "Low-to-moderate: keyboard and screen-reader users of some browser/AT combinations may not realise the skip link worked, and there is a moment with no visible focus. On this page there are no repeated navigation blocks, so the substantive bypass need is minimal, and Chromium's sequential-focus start point did make the next Tab land on the first change link.",
    "fix": "Added `tabindex=\"-1\"` to `main#main`. Verified that after Enter on the skip link, `document.activeElement` is now `MAIN#main`, the standard yellow/dark focus indicator is drawn, and the next Tab moves to the first Change link.",
    "type": "keyboard/focus",
    "evidence": {
      "basis": "Playwright keyboard sequence with `document.activeElement` and computed outline/box-shadow read-back",
      "level": "Automated-observed in headless Chromium only",
      "detail": "Before fix: Tab to skip link (visible at top: 8 px), Enter → `activeElement` = BODY, `location.hash` = '#main', no focus ring. After fix: Enter → `activeElement` = MAIN#main, outline `solid 3px rgb(255,221,0)` with `0 0 0 6px rgb(11,12,12)` edge; next Tab → 'Change whether you like geese'."
, "limitations": "Chromium-only observation on a page with no repeated navigation blocks; other browsers/AT may already move focus or may require different handling, and no real keyboard user or screen reader was tested."
    },
    "confidence": "medium-low"
  },
  {
    "selector": "form .button[type=\"submit\"] and the sentence preceding it",
    "criterion": "Advisory / content clarity (SC 3.1.5 Reading Level is AAA; SC 2.4.6 Headings and Labels is the closest AA consideration) — not asserted as an AA failure",
    "issue": "The page heading and h2 talk about an \"application\", but the sentence before the button says \"By submitting this notification...\". The submit button is labelled only \"Continue\", although its action is to send the application. The same transaction is called two different things and the final action is not named by the button.",
    "impact": "Low: sighted users may hesitate about what \"Continue\" sends; screen-reader users in a buttons-only list hear only \"Continue\" with no object; speech-input users must guess the control name. It is a content-consistency issue rather than a proven WCAG A/AA failure.",
    "fix": "Not changed (copy decision belongs to the content owner). Recommended: use one term throughout (\"application\") and label the button with its effect, e.g. \"Accept and send your application\", so the button name matches the page's stated action.",
    "type": "content",
    "evidence": {
      "basis": "Manual source review of visible copy and the accessible button name",
      "level": "Manual review (no automated rule exists)",
      "detail": "h1 'Check your answers before sending your application'; h2 'Now send your application'; paragraph 'By submitting this notification you are confirming that the details are correct.'; button accessible name 'Continue'."
, "limitations": "No user research or content-owner sign-off; whether 'Continue' is acceptable depends on the product's content style guide, and no automated rule can decide it."
    },
    "confidence": "low"
  }
]
```

## Fixes applied (safe, local, verified)

Diff against the original (`page.original.html`):

1. `main > h3` → `main > h2.summary-heading` plus a `margin-block-start:1rem` rule so the first section heading keeps its visual position. Heading outline now h1 → h2 → h2.
2. Hidden link text `biscuits` → `whether you like geese`; `cake` → `the type of goose that you saw`. Accessible names are now unique and meaningful; visible layout is unchanged (text is visually hidden).
3. `main#main` gained `tabindex="-1"` so the skip link moves real and visible focus to the main region. No tab-order change (tabindex −1 removes it from sequential order).

Re-scan after the fixes: **axe-core returns 0 violations** (WCAG 2.0/2.1/2.2 A + AA rule sets plus best-practice) at 1280×800 light, 1280×800 dark, forced-colors emulation, and 320×640 reflow. No layout or contrast regression: row heights, mobile single-column layout, dark palette and focus ring are unchanged apart from the larger section heading, which now matches the other h2.

## Evidence and checks actually run

- **Automated scan (before and after):** axe-core 4.14.1 injected into the page, tags `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa, best-practice`. Before: one violation, `heading-order` (best-practice, moderate) on `h3`, in all five configurations; `link-name`, `color-contrast`, `region`, `target-size` etc. all passed. After: zero violations.
- **Colour contrast (computed styles, light and dark):** body/heading/dt/dd/paragraph text 16.58:1 on light `#fff` and 17.52:1 on dark `#0b0c0c`; link `#0b5cad` on white 6.67:1 and `#8ab4f8` on `#0b0c0c` 9.29:1; button white on `#0b5cad` 6.67:1 and dark-on-light-blue 9.29:1. All exceed 4.5:1 for normal text. Focus ring is 3 px `#ffdd00` with a 6 px `#0b0c0c` (light) / `#fff` (dark) edge — adjacent contrast is high and the ring was visible on every focused control.
- **Keyboard:** tab order is skip link → three Change links → details summary → Continue button, all with a visible focus indicator; no keyboard trap; details/summary opens with Enter and closes with Space; the form can be submitted with the button (Enter also submits). Target sizes: button 106×47 CSS px; Change links 56×18 px but each is ≥49 px apart, so the 24 px spacing exception for SC 2.5.8 is met; summary row and button meet 44 px height guidance.
- **Reflow / zoom:** at 320 CSS px (SC 1.4.10) and at a 640 px viewport (approximation of 200 % zoom) there is no horizontal scrolling (`scrollWidth == innerWidth`) and the summary switches to single column as designed. Text-spacing override (line-height 1.5, letter-spacing 0.12 em, word-spacing 0.16 em, 2 em paragraph spacing) caused no clipping and no horizontal scroll (SC 1.4.12 spot check).
- **Dark mode and forced-colors:** `prefers-color-scheme: dark` palette applied and all text/links/buttons pass contrast; Chromium `forced-colors: active` emulation showed system colours and the `Highlight` focus outline; button contrast was reported as "incomplete" by axe under forced colours (axe cannot verify system palettes) and was checked manually only in emulation.
- **Structure/semantics:** one `main` landmark, `lang="en"`, descriptive title, definition list (`dl` with `div` rows and `dt`/`dd`) used for the answer summary, native `details`/`summary` and `button` — no custom ARIA widgets, no ARIA misuse found; no images, media, tables, inputs or dynamic content on the page, so SC 1.1.1, 1.2.x, 1.3.2, 1.4.5, 3.3.1/3.3.3 and 4.1.2 have nothing to test here.

Evidence artifacts: `inspect-results.json` (pre-fix scans and keyboard traces), `fixed-light.png`, `fixed-dark.png`, `original-light.png`, and the `inspect*.mjs` / `verify.mjs` scripts.

## Checks NOT run (evidence limits)

- No screen reader testing (NVDA, JAWS, VoiceOver, TalkBack) or other AT (switch access, magnifier, speech input, read-aloud).
- No real browser matrix: only bundled headless Chromium. Firefox, Safari, Edge and mobile browsers were not tested; forced-colors used Chromium emulation, not a real Windows High Contrast theme.
- No real 200 %/400 % browser zoom, OS text scaling, or small-phone rendering — only viewport resizing as a proxy.
- No real keyboard-only or AT pass by a human; the keyboard results above are scripted Chromium observations.
- No audio/video, no forms with inputs, no validation/error states, no session/timeout, no print stylesheet, no multi-page navigation, and no server/backend behaviour existed to test. The end-to-end transaction (changing answers, sending, confirmation, error recovery) therefore could not be evaluated at all.
- Automated tools cannot judge whether link text, headings, page title or content are *meaningful*; that was done by source review, not by AT users.
- No conformance claim is made or possible from these checks: WCAG conformance requires manual and AT evaluation of the complete flow, which was not available here.

## Release recommendation

**Not ready for release.** The page is much closer after the local fixes — axe reports zero violations and keyboard, contrast, reflow, dark-mode, forced-colors and text-spacing checks passed in Chromium — but a production release of a check-answers/submit flow cannot be signed off on that basis:

1. **Unresolved blocker (functional):** all three "Change" links target `#main`; the user cannot actually change an answer and return to the summary. Wire these to the real question steps (and back) before release. This is the only item I would call a hard blocker.
2. **Unresolved (content):** the transaction is called both "application" and "notification", and the final button is labelled only "Continue". Decide the terminology and use an action-naming label such as "Accept and send your application".
3. **Unresolved (process):** no screen-reader or other AT testing, no cross-browser/OS testing, no real-zoom or real-Windows-High-Contrast verification, and no end-to-end flow testing (inputs, validation, error messages, confirmation, timeout). WCAG 2.2 AA conformance must not be claimed until those are done and any resulting findings are fixed.

**Outstanding manual/AT checks before release:** (a) keyboard-only full flow, including the change-and-return path and focus after submit; (b) at least NVDA + Firefox and VoiceOver + Safari on the summary/change-links/heading structure and the skip link, plus one mobile screen reader; (c) real 200 % browser zoom, 400 % reflow and Windows High Contrast/forced-colors on Windows; (d) speech input (e.g. Dragon/Voice Control) targeting the three Change links and the send button by name; (e) error/validation and timeout behaviour once real form fields and the backend exist; (f) a content review of the labels and of the whole transaction's wording.
