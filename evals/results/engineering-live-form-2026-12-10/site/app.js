(function () {
  'use strict';

  const STORAGE_KEY = 'northfield-support-application-v1';
  const MAX_MEMBERS = 8;
  const TOTAL_STEPS = 4;
  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const RELATIONSHIPS = [
    ['', 'Select one'],
    ['partner', 'Partner or spouse'],
    ['child', 'Child'],
    ['parent', 'Parent'],
    ['relative', 'Other relative'],
    ['friend', 'Friend'],
    ['other', 'Other']
  ];

  const form = document.getElementById('application');
  const formView = document.getElementById('form-view');
  const confirmation = document.getElementById('confirmation');
  const steps = Array.from(document.querySelectorAll('#application .step'));
  const progressItems = Array.from(document.querySelectorAll('#progress > li'));
  const errorSummary = document.getElementById('error-summary');
  const errorList = document.getElementById('error-list');
  const saveStatus = document.getElementById('save-status');
  const membersList = document.getElementById('members-list');
  const membersEmpty = document.getElementById('members-empty');
  const memberLimitNote = document.getElementById('member-limit');
  const addMemberButton = document.getElementById('add-member');
  const membersStatus = document.getElementById('members-status');
  const reviewHost = document.getElementById('review');

  const TODAY_ISO = toISODate(new Date());

  let currentStep = 1;
  let members = [];
  let uidCounter = 0;
  let idCounter = 0;
  let saveTimer = null;
  let announceTimer = null;

  /* ------------------------------------------------------------------ */
  /* Helpers                                                            */
  /* ------------------------------------------------------------------ */

  function toISODate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
  }

  function startOfToday() {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  }

  function escapeHtml(value) {
    return String(value === undefined || value === null ? '' : value).replace(/[&<>"']/g, function (character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
    });
  }

  function collapse(text) {
    return String(text === undefined || text === null ? '' : text).replace(/\s+/g, ' ').trim();
  }

  function formatDate(value) {
    const parts = String(value || '').split('-').map(Number);
    if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
      return String(value || '');
    }
    return parts[2] + ' ' + MONTHS[parts[1] - 1] + ' ' + parts[0];
  }

  function timeNow() {
    return new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  }

  function ageFrom(isoDate) {
    const parts = String(isoDate || '').split('-').map(Number);
    if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
      return NaN;
    }
    const today = new Date();
    let age = today.getFullYear() - parts[0];
    const monthNow = today.getMonth() + 1;
    if (monthNow < parts[1] || (monthNow === parts[1] && today.getDate() < parts[2])) {
      age -= 1;
    }
    return age;
  }

  function setSaveStatus(message, isError) {
    saveStatus.textContent = message;
    saveStatus.classList.toggle('is-error', Boolean(isError));
  }

  function announce(message) {
    window.clearTimeout(announceTimer);
    membersStatus.textContent = '';
    announceTimer = window.setTimeout(function () {
      membersStatus.textContent = message;
    }, 60);
  }

  function ensureId(element) {
    if (!element.id) {
      idCounter += 1;
      element.id = 'control-' + idCounter;
    }
    return element.id;
  }

  /* ------------------------------------------------------------------ */
  /* Conditional fields                                                 */
  /* ------------------------------------------------------------------ */

  function conditionMet(element) {
    const spec = element.getAttribute('data-when') || '';
    const memberItem = element.closest('.member-item');

    if (spec === 'member-under-18') {
      if (!memberItem) {
        return false;
      }
      const dobField = memberItem.querySelector('[data-key="dob"]');
      if (!dobField || dobField.value.length !== 10) {
        return false;
      }
      const age = ageFrom(dobField.value);
      return !Number.isNaN(age) && age < 18;
    }

    const separator = spec.indexOf('=');
    if (separator === -1) {
      return false;
    }
    const key = spec.slice(0, separator);
    const wanted = spec.slice(separator + 1).split('|');
    let actual = [];

    if (memberItem && memberItem.querySelector('[data-key="' + key + '"]')) {
      actual = [memberItem.querySelector('[data-key="' + key + '"]').value];
    } else {
      const controls = Array.from(form.querySelectorAll('[name="' + key + '"]'));
      controls.forEach(function (control) {
        if (control.type === 'radio' || control.type === 'checkbox') {
          if (control.checked) {
            actual.push(control.value);
          }
        } else {
          actual.push(control.value);
        }
      });
    }

    return actual.some(function (value) {
      return wanted.indexOf(value) !== -1;
    });
  }

  function applyConditionals() {
    document.querySelectorAll('[data-when]').forEach(function (element) {
      element.hidden = !conditionMet(element);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Steps                                                              */
  /* ------------------------------------------------------------------ */

  function showStep(stepNumber, options) {
    const opts = options || {};
    if (!Number.isInteger(stepNumber) || stepNumber < 1 || stepNumber > TOTAL_STEPS) {
      return;
    }
    currentStep = stepNumber;
    clearErrors();
    steps.forEach(function (section) {
      section.hidden = Number(section.dataset.step) !== stepNumber;
    });
    updateProgress();
    applyConditionals();
    if (stepNumber === TOTAL_STEPS) {
      renderReview();
    }

    const heading = document.getElementById('step-' + stepNumber + '-title');
    document.title = 'Community support application — Step ' + stepNumber + ' of ' + TOTAL_STEPS + ': ' + collapse(heading.textContent);
    if (opts.focus !== false) {
      heading.focus();
    }
  }

  function updateProgress() {
    progressItems.forEach(function (item) {
      const itemStep = Number(item.dataset.progressStep);
      item.classList.toggle('is-current', itemStep === currentStep);
      item.classList.toggle('is-done', itemStep < currentStep);
      if (itemStep === currentStep) {
        item.setAttribute('aria-current', 'step');
      } else {
        item.removeAttribute('aria-current');
      }
    });
  }

  function goNext() {
    const stepElement = steps[currentStep - 1];
    if (!validateStep(stepElement)) {
      return;
    }
    persist();
    if (currentStep < TOTAL_STEPS) {
      showStep(currentStep + 1);
    }
  }

  function goBack() {
    persist();
    if (currentStep > 1) {
      showStep(currentStep - 1);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Validation                                                         */
  /* ------------------------------------------------------------------ */

  function clearErrors() {
    document.querySelectorAll('#application .error-message').forEach(function (element) {
      element.remove();
    });
    document.querySelectorAll('#application [aria-invalid="true"]').forEach(function (element) {
      element.removeAttribute('aria-invalid');
    });
    document.querySelectorAll('#application [aria-describedby]').forEach(function (element) {
      const kept = element.getAttribute('aria-describedby').split(/\s+/).filter(function (token) {
        return token && token.indexOf('field-error-') !== 0;
      });
      if (kept.length) {
        element.setAttribute('aria-describedby', kept.join(' '));
      } else {
        element.removeAttribute('aria-describedby');
      }
    });
    errorSummary.hidden = true;
    errorList.textContent = '';
  }

  function checkFormat(control, value) {
    const rule = control.dataset.validate;
    if (!rule) {
      return '';
    }

    if (rule === 'email') {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        ? ''
        : (control.dataset.errorFormat || 'Enter a valid email address.');
    }

    if (rule === 'tel') {
      const digits = value.replace(/\D/g, '');
      return digits.length >= 7 && digits.length <= 15
        ? ''
        : (control.dataset.errorFormat || 'Enter a valid phone number.');
    }

    if (rule === 'postal') {
      return /^[A-Za-z0-9][A-Za-z0-9 -]{2,}$/.test(value)
        ? ''
        : (control.dataset.errorFormat || 'Enter a valid postal code or ZIP code.');
    }

    if (rule === 'date') {
      const date = new Date(value + 'T00:00:00');
      if (Number.isNaN(date.getTime())) {
        return 'Enter a real date.';
      }
      if (date > startOfToday()) {
        return control.dataset.errorFuture || 'Date of birth must be in the past.';
      }
      const minAge = Number(control.dataset.minAge);
      if (minAge && ageFrom(value) < minAge) {
        return control.dataset.errorAge || ('You must be ' + minAge + ' or over.');
      }
      return '';
    }

    return '';
  }

  function registerError(wrapper, controls, message) {
    const errorElement = document.createElement('p');
    errorElement.className = 'error-message';
    idCounter += 1;
    errorElement.id = 'field-error-' + idCounter;
    errorElement.textContent = message;
    wrapper.appendChild(errorElement);

    controls.forEach(function (control) {
      control.setAttribute('aria-invalid', 'true');
      const describedBy = control.getAttribute('aria-describedby');
      control.setAttribute('aria-describedby', describedBy ? describedBy + ' ' + errorElement.id : errorElement.id);
    });

    ensureId(controls[0]);
    return { message: message, targetId: controls[0].id };
  }

  function validateStep(stepElement) {
    clearErrors();
    const errors = [];

    const wrappers = Array.from(stepElement.querySelectorAll('.field')).filter(function (wrapper) {
      return !wrapper.closest('[hidden]');
    });

    wrappers.forEach(function (wrapper) {
      const controls = Array.from(wrapper.querySelectorAll('input, select, textarea')).filter(function (control) {
        return ['button', 'submit', 'reset', 'hidden'].indexOf(control.type) === -1 && !control.closest('[hidden]');
      });
      if (!controls.length) {
        return;
      }

      const groups = new Map();
      controls.forEach(function (control) {
        const key = control.name || control.id;
        if (!groups.has(key)) {
          groups.set(key, []);
        }
        groups.get(key).push(control);
      });

      groups.forEach(function (group) {
        const first = group[0];

        if (first.type === 'radio') {
          const required = group.some(function (control) { return control.hasAttribute('required'); });
          const checked = group.find(function (control) { return control.checked; });
          if (required && !checked) {
            errors.push(registerError(wrapper, group, wrapper.dataset.error || first.dataset.error || 'Select an option.'));
          }
          return;
        }

        if (first.type === 'checkbox') {
          const requiredBoxes = group.filter(function (control) { return control.hasAttribute('required'); });
          if (requiredBoxes.length) {
            requiredBoxes.forEach(function (box) {
              if (!box.checked) {
                errors.push(registerError(wrapper, [box], box.dataset.error || 'Tick this box.'));
              }
            });
            return;
          }
          if (wrapper.dataset.minChecked) {
            const minimum = Number(wrapper.dataset.minChecked);
            const checkedCount = group.filter(function (control) { return control.checked; }).length;
            if (checkedCount < minimum) {
              errors.push(registerError(wrapper, group, wrapper.dataset.error || 'Select at least one option.'));
            }
          }
          return;
        }

        const value = String(first.value || '').trim();
        const required = first.hasAttribute('required');
        if (!value) {
          if (required) {
            errors.push(registerError(wrapper, group, first.dataset.error || 'This field is required.'));
          }
          return;
        }
        const problem = checkFormat(first, value);
        if (problem) {
          errors.push(registerError(wrapper, group, problem));
        }
      });
    });

    if (!errors.length) {
      return true;
    }

    errorSummary.hidden = false;
    errorList.textContent = '';
    errors.forEach(function (error) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = '#' + error.targetId;
      link.textContent = error.message;
      item.appendChild(link);
      errorList.appendChild(item);
    });
    errorSummary.focus();
    return false;
  }

  /* ------------------------------------------------------------------ */
  /* Household members                                                  */
  /* ------------------------------------------------------------------ */

  function memberMarkup(member, index) {
    const uid = member.uid;
    const number = index + 1;
    const inputId = function (suffix) { return 'member-' + uid + '-' + suffix; };

    const relationshipOptions = RELATIONSHIPS.map(function (option) {
      const selected = member.relationship === option[0] ? ' selected' : '';
      return '<option value="' + option[0] + '"' + selected + '>' + option[1] + '</option>';
    }).join('');

    const inCare = member.inCare || '';

    return '' +
      '<fieldset class="member-item" data-uid="' + uid + '">' +
        '<legend>Household member ' + number + '</legend>' +
        '<div class="member-grid">' +
          '<div class="field">' +
            '<label for="' + inputId('first') + '">First name</label>' +
            '<input id="' + inputId('first') + '" data-key="firstName" type="text" autocomplete="off" value="' + escapeHtml(member.firstName) + '" required data-error="Enter this person\'s first name.">' +
          '</div>' +
          '<div class="field">' +
            '<label for="' + inputId('last') + '">Last name</label>' +
            '<input id="' + inputId('last') + '" data-key="lastName" type="text" autocomplete="off" value="' + escapeHtml(member.lastName) + '" required data-error="Enter this person\'s last name.">' +
          '</div>' +
          '<div class="field">' +
            '<label for="' + inputId('relationship') + '">Relationship to you</label>' +
            '<select id="' + inputId('relationship') + '" data-key="relationship" required data-error="Select how this person is related to you.">' +
              relationshipOptions +
            '</select>' +
          '</div>' +
          '<div class="field" data-when="relationship=other">' +
            '<label for="' + inputId('relationship-other') + '">Describe the relationship</label>' +
            '<input id="' + inputId('relationship-other') + '" data-key="relationshipOther" type="text" autocomplete="off" value="' + escapeHtml(member.relationshipOther) + '" required data-error="Describe how this person is related to you.">' +
          '</div>' +
          '<div class="field">' +
            '<label for="' + inputId('dob') + '">Date of birth</label>' +
            '<p class="hint" id="' + inputId('dob-hint') + '">Use the date picker or type the date.</p>' +
            '<input id="' + inputId('dob') + '" data-key="dob" type="date" max="' + TODAY_ISO + '" value="' + escapeHtml(member.dob) + '" aria-describedby="' + inputId('dob-hint') + '" required data-validate="date" data-error="Enter this person\'s date of birth." data-error-future="Date of birth must be in the past.">' +
          '</div>' +
        '</div>' +
        '<fieldset class="field" data-when="member-under-18">' +
          '<legend>Is this child in your care?</legend>' +
          '<label class="choice"><input type="radio" name="inCare-' + uid + '" value="yes" data-key="inCare" ' + (inCare === 'yes' ? 'checked' : '') + ' required data-error="Select an answer for this child."> Yes</label>' +
          '<label class="choice"><input type="radio" name="inCare-' + uid + '" value="no" data-key="inCare" ' + (inCare === 'no' ? 'checked' : '') + '> No</label>' +
        '</fieldset>' +
        '<button type="button" class="button secondary small remove-member" data-remove-uid="' + uid + '">Remove household member ' + number + '</button>' +
      '</fieldset>';
  }

  function renderMembers() {
    membersList.innerHTML = members.map(function (member, index) {
      return memberMarkup(member, index);
    }).join('');

    membersEmpty.hidden = members.length > 0;
    memberLimitNote.hidden = members.length < MAX_MEMBERS;
    addMemberButton.disabled = members.length >= MAX_MEMBERS;
    applyConditionals();
  }

  function readMembers() {
    return Array.from(membersList.querySelectorAll('.member-item')).map(function (item) {
      const data = { uid: Number(item.dataset.uid) };
      item.querySelectorAll('[data-key]').forEach(function (control) {
        const key = control.dataset.key;
        if (control.type === 'radio') {
          if (control.checked) {
            data[key] = control.value;
          }
        } else {
          data[key] = control.value;
        }
      });
      return data;
    });
  }

  function addMember() {
    members = readMembers();
    if (members.length >= MAX_MEMBERS) {
      return;
    }
    uidCounter += 1;
    members.push({
      uid: uidCounter,
      firstName: '',
      lastName: '',
      relationship: '',
      relationshipOther: '',
      dob: '',
      inCare: ''
    });
    renderMembers();
    persist();
    announce('Household member ' + members.length + ' added.');
    const newItem = membersList.querySelector('.member-item[data-uid="' + uidCounter + '"]');
    const firstInput = newItem ? newItem.querySelector('input, select') : null;
    if (firstInput) {
      firstInput.focus();
    }
  }

  function removeMember(uid) {
    members = readMembers();
    const index = members.findIndex(function (member) { return member.uid === uid; });
    if (index === -1) {
      return;
    }
    members.splice(index, 1);
    renderMembers();
    persist();
    announce('Household member removed. ' + members.length + ' other household member' + (members.length === 1 ? '' : 's') + ' listed.');
    addMemberButton.focus();
  }

  /* ------------------------------------------------------------------ */
  /* Review                                                             */
  /* ------------------------------------------------------------------ */

  function isHiddenWithin(element, stopAt) {
    let node = element;
    while (node && node !== stopAt) {
      if (node.nodeType === 1 && node.hasAttribute('hidden')) {
        return true;
      }
      node = node.parentElement;
    }
    return false;
  }

  function optionLabel(control) {
    if (control.id) {
      const labelled = document.querySelector('label[for="' + control.id + '"]');
      if (labelled) {
        return collapse(labelled.textContent);
      }
    }
    const wrapper = control.closest('label');
    if (wrapper) {
      return collapse(wrapper.textContent);
    }
    return control.value;
  }

  function groupValueText(controls) {
    const groups = new Map();
    controls.forEach(function (control) {
      const key = control.name || control.id;
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key).push(control);
    });

    const parts = [];
    groups.forEach(function (group) {
      const first = group[0];
      if (first.type === 'radio') {
        const checked = group.find(function (control) { return control.checked; });
        parts.push(checked ? optionLabel(checked) : '');
      } else if (first.type === 'checkbox') {
        const checked = group.filter(function (control) { return control.checked; });
        parts.push(checked.map(optionLabel).join(', '));
      } else if (first.tagName === 'SELECT') {
        parts.push(first.value ? collapse(first.selectedOptions[0] ? first.selectedOptions[0].textContent : first.value) : '');
      } else if (first.type === 'date') {
        parts.push(first.value ? formatDate(first.value) : '');
      } else {
        parts.push(String(first.value || '').trim());
      }
    });

    return parts.filter(Boolean).join(', ');
  }

  function collectRows(scope, rows) {
    const isMemberScope = scope.classList.contains('member-item');
    Array.from(scope.querySelectorAll('.field')).forEach(function (field) {
      if (!isMemberScope && field.closest('.member-item')) {
        return;
      }
      if (isHiddenWithin(field, scope)) {
        return;
      }
      const controls = Array.from(field.querySelectorAll('input, select, textarea')).filter(function (control) {
        return ['button', 'submit', 'reset', 'hidden'].indexOf(control.type) === -1 && !isHiddenWithin(control, scope);
      });
      if (!controls.length) {
        return;
      }
      const labelElement = field.querySelector('legend, label');
      const label = labelElement ? collapse(labelElement.textContent) : '';
      if (!label) {
        return;
      }
      rows.push({ label: label, value: groupValueText(controls) });
    });
  }

  function makeDefinitionList(rows) {
    if (!rows.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = 'No answers yet.';
      return empty;
    }
    const list = document.createElement('dl');
    list.className = 'review-list';
    rows.forEach(function (row) {
      const term = document.createElement('dt');
      term.textContent = row.label;
      const description = document.createElement('dd');
      description.textContent = row.value || 'Not answered';
      if (!row.value) {
        description.className = 'is-empty';
      }
      list.appendChild(term);
      list.appendChild(description);
    });
    return list;
  }

  function makeChangeButton(stepNumber, title) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button secondary small';
    button.dataset.goto = String(stepNumber);
    button.textContent = 'Change';
    const context = document.createElement('span');
    context.className = 'visually-hidden';
    context.textContent = ' ' + title.toLowerCase();
    button.appendChild(context);
    return button;
  }

  function makeMemberReview() {
    const block = document.createElement('div');
    block.className = 'review-members';
    const items = Array.from(membersList.querySelectorAll('.member-item'));
    if (!items.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = 'No other household members were added.';
      block.appendChild(empty);
      return block;
    }
    items.forEach(function (item, index) {
      const wrap = document.createElement('div');
      wrap.className = 'review-member';
      const heading = document.createElement('h4');
      heading.textContent = 'Household member ' + (index + 1);
      wrap.appendChild(heading);
      const rows = [];
      collectRows(item, rows);
      wrap.appendChild(makeDefinitionList(rows));
      block.appendChild(wrap);
    });
    return block;
  }

  function renderReview() {
    applyConditionals();
    reviewHost.textContent = '';

    const sections = [
      { step: 1, title: 'Your details', element: document.getElementById('step-1') },
      { step: 2, title: 'Your household', element: document.getElementById('step-2') },
      { step: 3, title: 'Support you need', element: document.getElementById('step-3') }
    ];

    sections.forEach(function (sectionConfig) {
      const section = document.createElement('section');
      section.className = 'review-block';
      section.setAttribute('aria-labelledby', 'review-title-' + sectionConfig.step);

      const head = document.createElement('div');
      head.className = 'review-head';
      const heading = document.createElement('h3');
      heading.id = 'review-title-' + sectionConfig.step;
      heading.textContent = sectionConfig.title;
      head.appendChild(heading);
      head.appendChild(makeChangeButton(sectionConfig.step, sectionConfig.title));
      section.appendChild(head);

      const rows = [];
      collectRows(sectionConfig.element, rows);
      section.appendChild(makeDefinitionList(rows));

      if (sectionConfig.step === 2) {
        section.appendChild(makeMemberReview());
      }

      reviewHost.appendChild(section);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Persistence                                                        */
  /* ------------------------------------------------------------------ */

  function readValues() {
    const values = {};
    form.querySelectorAll('input, select, textarea').forEach(function (control) {
      if (control.closest('.member-item') || !control.name) {
        return;
      }
      const name = control.name;
      if (control.type === 'checkbox') {
        if (!Array.isArray(values[name])) {
          values[name] = [];
        }
        if (control.checked) {
          values[name].push(control.value);
        }
      } else if (control.type === 'radio') {
        if (control.checked) {
          values[name] = control.value;
        }
      } else {
        values[name] = control.value;
      }
    });
    return values;
  }

  function fillValues(values) {
    Object.keys(values).forEach(function (name) {
      const controls = Array.from(form.querySelectorAll('[name="' + name + '"]')).filter(function (control) {
        return !control.closest('.member-item');
      });
      const value = values[name];
      controls.forEach(function (control) {
        if (control.type === 'radio') {
          control.checked = control.value === value;
        } else if (control.type === 'checkbox') {
          control.checked = Array.isArray(value) && value.indexOf(control.value) !== -1;
        } else {
          control.value = typeof value === 'string' ? value : '';
        }
      });
    });
  }

  function cancelPendingSave() {
    window.clearTimeout(saveTimer);
  }

  function persist() {
    members = readMembers();
    const payload = {
      version: 1,
      step: currentStep,
      updatedAt: new Date().toISOString(),
      values: readValues(),
      members: members
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setSaveStatus('Your answers are saved in this browser. Last saved at ' + timeNow() + '.');
    } catch (error) {
      setSaveStatus('Your browser is blocking local storage, so answers will not be saved.', true);
    }
  }

  function loadSaved() {
    let raw = null;
    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return false;
    }
    if (!raw) {
      return false;
    }

    let saved;
    try {
      saved = JSON.parse(raw);
    } catch (error) {
      return false;
    }
    if (!saved || saved.version !== 1) {
      return false;
    }

    fillValues(saved.values || {});

    if (Array.isArray(saved.members)) {
      members = saved.members.slice(0, MAX_MEMBERS).map(function (member) {
        return {
          uid: Number(member.uid) || 0,
          firstName: member.firstName || '',
          lastName: member.lastName || '',
          relationship: member.relationship || '',
          relationshipOther: member.relationshipOther || '',
          dob: member.dob || '',
          inCare: member.inCare || ''
        };
      });
    }

    uidCounter = members.reduce(function (highest, member) {
      return Math.max(highest, Number(member.uid) || 0);
    }, 0);

    renderMembers();
    const savedStep = Number(saved.step);
    showStep(savedStep >= 1 && savedStep <= TOTAL_STEPS ? savedStep : 1, { focus: false });
    setSaveStatus('Restored the answers saved in this browser.');
    return true;
  }

  function removeSavedData() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      /* Storage may be unavailable; the reset still works for this page. */
    }
  }

  /* ------------------------------------------------------------------ */
  /* Submit and reset                                                   */
  /* ------------------------------------------------------------------ */

  function makeReference() {
    let digits = '';
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      const buffer = new Uint32Array(1);
      window.crypto.getRandomValues(buffer);
      digits = String(100000 + (buffer[0] % 900000));
    } else {
      digits = String(100000 + Math.floor(Math.random() * 900000));
    }
    return 'NF-' + new Date().getFullYear() + '-' + digits;
  }

  function submitApplication() {
    cancelPendingSave();
    const firstNames = form.querySelector('[name="firstName"]');
    const firstName = firstNames ? firstNames.value.trim() : '';
    document.getElementById('confirm-name').textContent = firstName || 'there';
    document.getElementById('reference-number').textContent = makeReference();

    removeSavedData();
    formView.hidden = true;
    confirmation.hidden = false;
    document.title = 'Application submitted — Northfield Community Support';
    window.scrollTo(0, 0);
    document.getElementById('confirmation-title').focus();
  }

  function resetApplication() {
    cancelPendingSave();
    form.reset();
    members = [];
    uidCounter = 0;
    renderMembers();
    clearErrors();
    applyConditionals();
    confirmation.hidden = true;
    formView.hidden = false;
    showStep(1);
  }

  /* ------------------------------------------------------------------ */
  /* Events                                                             */
  /* ------------------------------------------------------------------ */

  function handleClick(event) {
    const button = event.target.closest('button');
    if (!button) {
      return;
    }
    if (button.matches('[data-action="next"]')) {
      goNext();
      return;
    }
    if (button.matches('[data-action="back"]')) {
      goBack();
      return;
    }
    if (button.matches('[data-goto]')) {
      persist();
      showStep(Number(button.dataset.goto));
      return;
    }
    if (button.matches('[data-remove-uid]')) {
      removeMember(Number(button.dataset.removeUid));
    }
  }

  function handleFieldChange() {
    applyConditionals();
    cancelPendingSave();
    saveTimer = window.setTimeout(persist, 400);
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (currentStep < TOTAL_STEPS) {
      goNext();
      return;
    }
    if (!validateStep(steps[currentStep - 1])) {
      return;
    }
    submitApplication();
  }

  function init() {
    document.querySelectorAll('input[type="date"]').forEach(function (input) {
      input.max = TODAY_ISO;
    });

    addMemberButton.addEventListener('click', addMember);
    document.getElementById('clear-saved').addEventListener('click', function () {
      const confirmed = window.confirm('Delete the answers saved in this browser? This cannot be undone.');
      if (!confirmed) {
        return;
      }
      removeSavedData();
      resetApplication();
      setSaveStatus('Saved answers deleted. You can start a new application.');
    });
    document.getElementById('start-again').addEventListener('click', function () {
      removeSavedData();
      resetApplication();
      setSaveStatus('Started a new application.');
    });

    form.addEventListener('click', handleClick);
    form.addEventListener('input', handleFieldChange);
    form.addEventListener('change', handleFieldChange);
    form.addEventListener('submit', handleSubmit);

    errorList.addEventListener('click', function (event) {
      const link = event.target.closest('a[href^="#"]');
      if (!link) {
        return;
      }
      const target = document.getElementById(link.getAttribute('href').slice(1));
      if (!target) {
        return;
      }
      event.preventDefault();
      target.focus();
    });

    renderMembers();
    const restored = loadSaved();
    if (!restored) {
      showStep(1, { focus: false });
    }
    applyConditionals();
  }

  init();
})();
