/* ============================================================
   Community support application — demo behaviour
   No frameworks, no build step, no network access.

   Data model
   ----------
   The form itself is the state. Everything is read from and
   written to the live DOM, then serialised to localStorage:
     - draft:     answers so far (deleted on submit)
     - submitted: a copy of the answers shown on the confirmation
   Nothing is sent anywhere.
   ============================================================ */

(function () {
  'use strict';

  /* ---------- Constants ---------- */

  var DRAFT_KEY = 'ncs-household-application-draft-v1';
  var SUBMITTED_KEY = 'ncs-household-application-submitted-v1';
  var MAX_MEMBERS = 8;
  var STEP_COUNT = 4;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var STEP_NAMES = {
    1: 'Your details',
    2: 'Your household',
    3: 'Household members',
    4: 'Review and submit'
  };

  var CHANGE_LABELS = {
    1: 'your details',
    2: 'your household answers',
    3: 'household members',
    4: 'your answers'
  };

  var LABELS = {
    contactMethod: { email: 'Email', phone: 'Phone call', text: 'Text message' },
    housing: {
      renting: 'Renting',
      own: 'Own my home',
      family: 'Living with family or friends',
      temporary: 'Temporary or emergency housing',
      nofixed: 'No fixed address'
    },
    rentalAssistance: { yes: 'Yes', no: 'No' },
    benefits: {
      housing: 'Housing assistance',
      disability: 'Disability or health support',
      food: 'Food assistance',
      none: 'None of these'
    },
    accommodationContact: { yes: 'Yes', no: 'No' },
    accommodations: {
      print: 'Large print or screen-reader-friendly documents',
      interpreter: 'Sign language interpreter',
      wheelchair: 'Wheelchair access',
      time: 'Extra time for appointments',
      none: 'No accommodations needed'
    },
    relationship: {
      partner: 'Partner or spouse',
      child: 'Child',
      parent: 'Parent',
      relative: 'Other relative',
      friend: 'Friend or roommate',
      other: 'Other'
    },
    school: { yes: 'Yes', no: 'No', na: 'Not school age' }
  };

  /* ---------- Element references ---------- */

  var form = document.getElementById('application-form');
  var steps = Array.prototype.slice.call(document.querySelectorAll('.step'));
  var membersContainer = document.getElementById('members-container');
  var memberTemplate = document.getElementById('member-template');
  var progressNav = document.getElementById('progress-nav');
  var confirmationSection = document.getElementById('confirmation');
  var reviewContent = document.getElementById('review-content');
  var confirmationSummary = document.getElementById('confirmation-summary');
  var addMemberButton = document.getElementById('add-member');
  var memberLimitHint = document.getElementById('member-limit');
  var statusRegion = document.getElementById('status-region');
  var saveStatus = document.getElementById('save-status');
  var dialog = document.getElementById('confirm-dialog');

  /* ---------- Runtime state ---------- */

  var currentStep = 1;
  var view = 'form'; // 'form' | 'confirmation'
  var memberCounter = 0;
  var saveTimer = null;
  var announceTimer = null;
  var storageAvailable = true;
  var dialogAction = null;

  /* ---------- Small helpers ---------- */

  function byId(id) {
    return document.getElementById(id);
  }

  function stepEl(n) {
    return byId('step-' + n);
  }

  function clampStep(n) {
    var value = Number(n);
    if (!isFinite(value)) return 1;
    return Math.min(STEP_COUNT, Math.max(1, Math.round(value)));
  }

  function safeFocus(el) {
    if (!el || typeof el.focus !== 'function') return;
    if (el.disabled) return;
    try {
      el.focus();
    } catch (err) {
      /* Focus can fail if the element became hidden. Nothing useful to do. */
    }
  }

  function announce(message) {
    if (!statusRegion) return;
    window.clearTimeout(announceTimer);
    statusRegion.textContent = '';
    announceTimer = window.setTimeout(function () {
      statusRegion.textContent = message;
    }, 120);
  }

  function clearStatus() {
    window.clearTimeout(announceTimer);
    if (statusRegion) statusRegion.textContent = '';
  }

  function labelFor(name, value) {
    var map = LABELS[name];
    if (map && Object.prototype.hasOwnProperty.call(map, value)) return map[value];
    return value || '';
  }

  function labelList(name, values) {
    return values
      .map(function (value) {
        return labelFor(name, value);
      })
      .filter(Boolean);
  }

  function formatDate(iso) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!match) return iso || '';
    var date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    if (isNaN(date.getTime())) return iso || '';
    try {
      return new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(date);
    } catch (err) {
      return iso || '';
    }
  }

  function formatTime(iso) {
    var date = new Date(iso);
    if (isNaN(date.getTime())) return '';
    try {
      return new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit'
      }).format(date);
    } catch (err) {
      return '';
    }
  }

  /* ---------- Storage (best effort, never required) ---------- */

  function testStorage() {
    try {
      var key = '__ncs_test__';
      window.localStorage.setItem(key, '1');
      window.localStorage.removeItem(key);
      storageAvailable = true;
    } catch (err) {
      storageAvailable = false;
    }
  }

  function storageGet(key) {
    if (!storageAvailable) return null;
    try {
      return window.localStorage.getItem(key);
    } catch (err) {
      storageAvailable = false;
      return null;
    }
  }

  function storageSet(key, value) {
    if (!storageAvailable) return false;
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch (err) {
      storageAvailable = false;
      updateSaveStatus(null);
      return false;
    }
  }

  function storageRemove(key) {
    if (!storageAvailable) return;
    try {
      window.localStorage.removeItem(key);
    } catch (err) {
      storageAvailable = false;
    }
  }

  function readStored(key) {
    var raw = storageGet(key);
    if (!raw) return null;
    try {
      var data = JSON.parse(raw);
      if (!data || typeof data !== 'object') return null;
      return data;
    } catch (err) {
      return null;
    }
  }

  function updateSaveStatus(savedAt) {
    if (!saveStatus) return;
    if (!storageAvailable) {
      saveStatus.textContent =
        'Saving is unavailable in this browser, so your answers will be lost if you reload.';
      return;
    }
    var time = savedAt ? formatTime(savedAt) : '';
    saveStatus.textContent = time
      ? 'Saved in this browser at ' + time + '.'
      : 'Saving is available in this browser.';
  }

  /* ---------- Field serialisation ---------- */

  function collectFields(root) {
    var scope = root || form;
    var fields = {};
    var elements = scope.querySelectorAll('input, select, textarea');

    Array.prototype.forEach.call(elements, function (el) {
      var name = el.name;
      if (!name || el.disabled) return;

      if (el.type === 'checkbox' || el.type === 'radio') {
        if (!Array.isArray(fields[name])) fields[name] = [];
        if (el.checked) fields[name].push(el.value);
      } else {
        fields[name] = el.value;
      }
    });

    return fields;
  }

  function applyFields(fields, root) {
    if (!fields || typeof fields !== 'object') return;
    var scope = root || form;
    var count = 0;

    Object.keys(fields).forEach(function (name) {
      if (count > 300) return;
      if (!/^[A-Za-z0-9_-]{1,80}$/.test(name)) return;
      count += 1;
      var value = fields[name];
      var controls = scope.querySelectorAll('[name="' + name + '"]');
      Array.prototype.forEach.call(controls, function (el) {
        if (el.type === 'checkbox' || el.type === 'radio') {
          var list = Array.isArray(value) ? value : [value];
          el.checked = list.indexOf(el.value) !== -1;
        } else if (typeof value === 'string') {
          el.value = value;
        }
      });
    });
  }

  function currentMemberKeys() {
    return Array.prototype.map.call(
      membersContainer.querySelectorAll('.member'),
      function (member) {
        return member.dataset.memberKey;
      }
    );
  }

  function mockReference() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var out = '';
    var numbers = [];
    try {
      var buffer = new Uint32Array(6);
      window.crypto.getRandomValues(buffer);
      numbers = Array.prototype.slice.call(buffer);
    } catch (err) {
      for (var i = 0; i < 6; i += 1) numbers.push(Math.floor(Math.random() * 1e9));
    }
    numbers.forEach(function (number) {
      out += chars[number % chars.length];
    });
    return 'CS-' + new Date().getFullYear() + '-' + out;
  }

  /* ---------- Error handling ---------- */

  function hintIdsOf(el) {
    return (el.getAttribute('data-hint-ids') || '')
      .split(/\s+/)
      .filter(Boolean);
  }

  function setFieldError(control, errorEl, message) {
    if (!control || !errorEl) return;
    errorEl.textContent = 'Error: ' + message;
    errorEl.hidden = false;
    control.setAttribute('aria-invalid', 'true');

    var ids = hintIdsOf(control);
    if (errorEl.id && ids.indexOf(errorEl.id) === -1) ids.push(errorEl.id);
    if (ids.length) control.setAttribute('aria-describedby', ids.join(' '));
  }

  function clearFieldError(control, errorEl) {
    if (!control || !errorEl) return;
    errorEl.textContent = '';
    errorEl.hidden = true;
    control.removeAttribute('aria-invalid');

    var ids = hintIdsOf(control);
    if (ids.length) control.setAttribute('aria-describedby', ids.join(' '));
    else control.removeAttribute('aria-describedby');
  }

  function addError(errors, control, errorEl, message, focusTarget) {
    if (!control || !errorEl) return;
    if (!message) {
      clearFieldError(control, errorEl);
      return;
    }
    setFieldError(control, errorEl, message);
    errors.push({
      control: control,
      errorEl: errorEl,
      message: message,
      focusEl: focusTarget && focusTarget.id ? focusTarget : control
    });
  }

  function initDescribedBy(root) {
    var scope = root || document;
    Array.prototype.forEach.call(scope.querySelectorAll('[data-hint-ids]'), function (el) {
      var ids = hintIdsOf(el);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    });
  }

  function renderErrorSummary(step, errors, options) {
    if (!step) return;
    var summary = step.querySelector('.error-summary');
    if (!summary) return;
    var list = summary.querySelector('ul');
    var focus = !options || options.focus !== false;

    list.textContent = '';

    if (!errors.length) {
      summary.hidden = true;
      return;
    }

    errors.forEach(function (error) {
      var item = document.createElement('li');
      var link = document.createElement('a');
      var target = error.focusEl && error.focusEl.id ? error.focusEl : error.control;
      link.href = '#' + (target.id || '');
      link.textContent = error.message;
      link.addEventListener('click', function (event) {
        event.preventDefault();
        safeFocus(target);
      });
      item.appendChild(link);
      list.appendChild(item);
    });

    summary.hidden = false;
    if (focus) safeFocus(summary);
  }

  function clearErrorForControl(control) {
    if (!control || !control.closest) return;
    var holder = control.closest('.field');
    if (!holder) return;
    var errorEl = holder.querySelector('.field-error');
    if (!errorEl) return;

    if (holder.matches('fieldset')) {
      if (holder.getAttribute('aria-invalid') === 'true') clearFieldError(holder, errorEl);
    } else if (control.getAttribute('aria-invalid') === 'true') {
      clearFieldError(control, errorEl);
    }
  }

  function updateSummaryVisibility(step) {
    if (!step) return;
    var summary = step.querySelector('.error-summary');
    if (!summary || summary.hidden) return;
    if (!step.querySelector('[aria-invalid="true"]')) {
      summary.hidden = true;
      var list = summary.querySelector('ul');
      if (list) list.textContent = '';
    }
  }

  /* ---------- Conditional questions ---------- */

  function controlValues(name) {
    var values = [];
    Array.prototype.forEach.call(form.querySelectorAll('[name="' + name + '"]'), function (el) {
      if (el.tagName === 'SELECT') {
        if (el.value) values.push(el.value);
      } else if (el.type === 'checkbox' || el.type === 'radio') {
        if (el.checked) values.push(el.value);
      } else if (el.value) {
        values.push(el.value);
      }
    });
    return values;
  }

  function checkedValues(name) {
    return Array.prototype.filter
      .call(form.querySelectorAll('input[name="' + name + '"]'), function (el) {
        return el.checked;
      })
      .map(function (el) {
        return el.value;
      });
  }

  function setConditionalVisible(block, show) {
    var isVisible = !block.hidden;
    if (show === isVisible) {
      if (show) setBlockEnabled(block, true);
      return;
    }

    block.hidden = !show;
    setBlockEnabled(block, show);

    if (!show) {
      Array.prototype.forEach.call(block.querySelectorAll('.field-error'), function (errorEl) {
        errorEl.hidden = true;
        errorEl.textContent = '';
      });
      Array.prototype.forEach.call(block.querySelectorAll('[aria-invalid="true"]'), function (el) {
        el.removeAttribute('aria-invalid');
        var ids = hintIdsOf(el);
        if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
        else el.removeAttribute('aria-describedby');
      });
    }
  }

  function setBlockEnabled(block, enabled) {
    Array.prototype.forEach.call(
      block.querySelectorAll('input, select, textarea'),
      function (el) {
        el.disabled = !enabled;
        if (!enabled) {
          if (el.type === 'checkbox' || el.type === 'radio') el.checked = false;
          else el.value = '';
        }
      }
    );
  }

  function prepareConditionalBlocks(root) {
    var scope = root || document;
    Array.prototype.forEach.call(
      scope.querySelectorAll('[data-conditional-control]'),
      function (block) {
        block.hidden = true;
        setBlockEnabled(block, false);
      }
    );
  }

  function syncConditionals() {
    if (view !== 'form') return;
    Array.prototype.forEach.call(
      form.querySelectorAll('[data-conditional-control]'),
      function (block) {
        var name = block.dataset.conditionalControl;
        var wanted = (block.dataset.conditionalValues || '')
          .split(',')
          .map(function (value) {
            return value.trim();
          })
          .filter(Boolean);
        var values = controlValues(name);
        var show = values.some(function (value) {
          return wanted.indexOf(value) !== -1;
        });
        setConditionalVisible(block, show);
      }
    );
  }

  /* ---------- Household members ---------- */

  function memberCount() {
    return membersContainer.querySelectorAll('.member').length;
  }

  function householdCountText() {
    var others = memberCount();
    if (others === 0) return 'People in your household: 1 (you).';
    return (
      'People in your household: ' +
      (others + 1) +
      ' (you and ' +
      others +
      ' ' +
      (others === 1 ? 'other person' : 'other people') +
      ').'
    );
  }

  function updateHouseholdCount() {
    var countEl = byId('household-count');
    if (!countEl) return;
    countEl.textContent = householdCountText();
    updateAddMemberState();
  }

  function updateAddMemberState() {
    if (!addMemberButton) return;
    var atLimit = memberCount() >= MAX_MEMBERS;
    addMemberButton.disabled = atLimit;
    if (memberLimitHint) memberLimitHint.hidden = !atLimit;
  }

  function renumberMembers() {
    Array.prototype.forEach.call(
      membersContainer.querySelectorAll('.member'),
      function (member, index) {
        var number = String(index + 1);
        Array.prototype.forEach.call(member.querySelectorAll('.member-number'), function (el) {
          el.textContent = number;
        });
      }
    );
  }

  function createMember(options) {
    var settings = options || {};
    var key = settings.key || null;
    var focus = settings.focus !== false;
    var notify = settings.notify !== false;

    if (memberCount() >= MAX_MEMBERS) return null;

    if (key) {
      var number = parseInt(key.replace(/^m/, ''), 10);
      if (isFinite(number) && number > memberCounter) memberCounter = number;
    } else {
      memberCounter += 1;
      key = 'm' + memberCounter;
    }

    var fragment = memberTemplate.content.cloneNode(true);

    Array.prototype.forEach.call(fragment.querySelectorAll('*'), function (el) {
      Array.prototype.forEach.call(Array.prototype.slice.call(el.attributes), function (attr) {
        if (attr.value.indexOf('__KEY__') !== -1) {
          el.setAttribute(attr.name, attr.value.split('__KEY__').join(key));
        }
      });
    });

    var member = fragment.querySelector('.member');
    member.dataset.memberKey = key;
    membersContainer.appendChild(fragment);

    var inserted = membersContainer.querySelector('[data-member-key="' + key + '"]');
    initDescribedBy(inserted);
    prepareConditionalBlocks(inserted);

    renumberMembers();
    syncConditionals();
    updateHouseholdCount();
    initDescribedBy(inserted);

    if (focus) {
      safeFocus(inserted.querySelector('select'));
    }

    if (notify) {
      var message = 'Household member ' + memberCount() + ' added. ' + householdCountText();
      if (memberCount() >= MAX_MEMBERS) {
        message += ' You have reached the limit of ' + MAX_MEMBERS + ' household members.';
      }
      announce(message);
    }

    return inserted;
  }

  function removeMember(member) {
    if (!member) return;
    var countBefore = memberCount();
    var removedNumber = 0;
    Array.prototype.forEach.call(
      membersContainer.querySelectorAll('.member'),
      function (el, index) {
        if (el === member) removedNumber = index + 1;
      }
    );
    if (!countBefore) return;

    var wasOnThirdStep = currentStep === 3;
    var summaryWasOpen = wasOnThirdStep && !byId('step-3-errors').hidden;

    member.remove();
    renumberMembers();
    updateHouseholdCount();
    syncConditionals();

    if (summaryWasOpen) {
      renderErrorSummary(stepEl(3), validateStep3(), { focus: false });
    }

    if (!addMemberButton.disabled) {
      safeFocus(addMemberButton);
    } else {
      var lastRemove = membersContainer.querySelectorAll('.remove-member');
      if (lastRemove.length) safeFocus(lastRemove[lastRemove.length - 1]);
    }

    announce(
      'Household member ' + removedNumber + ' removed. ' + householdCountText()
    );
    saveDraft();
  }

  /* ---------- Validation ---------- */

  function isValidPhone(value) {
    if (!/^\+?[\d\s().-]+$/.test(value)) return false;
    var digits = value.replace(/[^\d]/g, '');
    return digits.length >= 7 && digits.length <= 15;
  }

  function dobMessage(value) {
    if (!value) return 'Enter a date of birth.';
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) return 'Enter a valid date of birth.';
    var year = Number(match[1]);
    var month = Number(match[2]);
    var day = Number(match[3]);
    var date = new Date(year, month - 1, day);
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return 'Enter a real date, like 12 March 2015.';
    }
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date > today) return 'Date of birth must be today or earlier.';
    var earliest = new Date(
      today.getFullYear() - 120,
      today.getMonth(),
      today.getDate()
    );
    if (date < earliest) return 'Enter a date of birth within the last 120 years.';
    return '';
  }

  function groupOf(firstInputId) {
    var input = byId(firstInputId);
    return input ? input.closest('fieldset') : null;
  }

  function validateStep1() {
    var errors = [];

    var firstName = byId('firstName');
    addError(
      errors,
      firstName,
      byId('firstName-error'),
      firstName && firstName.value.trim() ? '' : 'Enter your first name.',
      firstName
    );

    var lastName = byId('lastName');
    addError(
      errors,
      lastName,
      byId('lastName-error'),
      lastName && lastName.value.trim() ? '' : 'Enter your last name.',
      lastName
    );

    var email = byId('email');
    var emailValue = email ? email.value.trim() : '';
    var emailMessage = '';
    if (!emailValue) emailMessage = 'Enter your email address.';
    else if (!EMAIL_RE.test(emailValue)) {
      emailMessage = 'Enter an email address in the correct format, like name@example.com.';
    }
    addError(errors, email, byId('email-error'), emailMessage, email);

    var methods = checkedValues('contactMethod');
    var methodGroup = groupOf('contact-email');
    addError(
      errors,
      methodGroup,
      byId('contactMethod-error'),
      methods.length ? '' : 'Choose how you want us to contact you.',
      byId('contact-email')
    );

    var method = methods[0];
    if (method && method !== 'email') {
      var phone = byId('phone');
      var phoneValue = phone ? phone.value.trim() : '';
      var phoneMessage = '';
      if (!phoneValue) phoneMessage = 'Enter your phone number.';
      else if (!isValidPhone(phoneValue)) {
        phoneMessage =
          'Enter a phone number with at least 7 digits. You can include spaces, brackets, a dash or a plus sign.';
      }
      addError(errors, phone, byId('phone-error'), phoneMessage, phone);
    }

    return errors;
  }

  function validateStep2() {
    var errors = [];

    var housingValues = checkedValues('housing');
    var housing = housingValues[0];
    addError(
      errors,
      groupOf('housing-renting'),
      byId('housing-error'),
      housing ? '' : 'Choose your current housing situation.',
      byId('housing-renting')
    );

    if (housing === 'renting') {
      var rental = checkedValues('rentalAssistance');
      addError(
        errors,
        groupOf('rental-yes'),
        byId('rentalAssistance-error'),
        rental.length ? '' : 'Choose whether you receive rental assistance.',
        byId('rental-yes')
      );
    }

    if (housing === 'nofixed') {
      var reach = byId('reachDetails');
      addError(
        errors,
        reach,
        byId('reachDetails-error'),
        reach && reach.value.trim() ? '' : 'Tell us how we can reach you.',
        reach
      );
    }

    var benefits = checkedValues('benefits');
    addError(
      errors,
      groupOf('benefit-housing'),
      byId('benefits-error'),
      benefits.length ? '' : 'Choose at least one option, or select “None of these”.',
      byId('benefit-housing')
    );

    if (benefits.indexOf('disability') !== -1) {
      var contact = checkedValues('accommodationContact');
      addError(
        errors,
        groupOf('accommodationContact-yes'),
        byId('accommodationContact-error'),
        contact.length
          ? ''
          : 'Choose whether you would like us to contact you about accessibility accommodations.',
        byId('accommodationContact-yes')
      );
    }

    return errors;
  }

  function validateStep3() {
    var errors = [];

    Array.prototype.forEach.call(
      membersContainer.querySelectorAll('.member'),
      function (member) {
        var key = member.dataset.memberKey;

        var relationship = byId(key + '-relationship');
        addError(
          errors,
          relationship,
          byId(key + '-relationship-error'),
          relationship && relationship.value ? '' : 'Choose a relationship for this household member.',
          relationship
        );

        var firstName = byId(key + '-firstName');
        addError(
          errors,
          firstName,
          byId(key + '-firstName-error'),
          firstName && firstName.value.trim() ? '' : 'Enter this household member’s first name.',
          firstName
        );

        var lastName = byId(key + '-lastName');
        addError(
          errors,
          lastName,
          byId(key + '-lastName-error'),
          lastName && lastName.value.trim() ? '' : 'Enter this household member’s last name.',
          lastName
        );

        var dob = byId(key + '-dob');
        addError(
          errors,
          dob,
          byId(key + '-dob-error'),
          dob ? dobMessage(dob.value.trim()) : 'Enter a date of birth.',
          dob
        );

        if (relationship && relationship.value === 'child') {
          var school = checkedValues(key + '-school');
          addError(
            errors,
            groupOf(key + '-school-yes'),
            byId(key + '-school-error'),
            school.length ? '' : 'Choose whether this child attends school or childcare.',
            byId(key + '-school-yes')
          );
        }

        if (relationship && relationship.value === 'other') {
          var other = byId(key + '-relationshipOther');
          addError(
            errors,
            other,
            byId(key + '-relationshipOther-error'),
            other && other.value.trim() ? '' : 'Describe this person’s relationship to you.',
            other
          );
        }
      }
    );

    return errors;
  }

  function validateStep4() {
    var errors = [];
    var declaration = byId('declaration');
    addError(
      errors,
      declaration ? declaration.closest('fieldset') : null,
      byId('declaration-error'),
      declaration && declaration.checked
        ? ''
        : 'Confirm that the information you have given is true and complete.',
      declaration
    );
    return errors;
  }

  var validators = {
    1: validateStep1,
    2: validateStep2,
    3: validateStep3,
    4: validateStep4
  };

  /* ---------- Navigation ---------- */

  function updateProgress(step) {
    Array.prototype.forEach.call(
      document.querySelectorAll('.progress li'),
      function (item) {
        var number = Number(item.dataset.step);
        var status = item.querySelector('.progress-status');
        var indicator = item.querySelector('.progress-indicator');
        if (!status || !indicator) return;

        item.classList.toggle('completed', number < step);
        if (number === step) item.setAttribute('aria-current', 'step');
        else item.removeAttribute('aria-current');

        if (number < step) {
          status.textContent = 'Completed';
          status.classList.remove('visually-hidden');
          indicator.textContent = '✓';
        } else if (number === step) {
          status.textContent = 'Current step';
          status.classList.remove('visually-hidden');
          indicator.textContent = String(number);
        } else {
          status.textContent = 'Not started';
          status.classList.add('visually-hidden');
          indicator.textContent = String(number);
        }
      }
    );
  }

  function updateDocumentTitle() {
    if (view === 'confirmation') return;
    document.title =
      'Step ' + currentStep + ' of ' + STEP_COUNT + ': ' + STEP_NAMES[currentStep] +
      ' – Community support application';
  }

  function goToStep(number, options) {
    if (view === 'confirmation') return;
    var settings = options || {};
    var focus = settings.focus !== false;
    var persist = settings.save !== false;

    clearStatus();
    currentStep = clampStep(number);
    document.documentElement.scrollTop = 0;

    steps.forEach(function (section) {
      var sectionNumber = Number(section.id.replace('step-', ''));
      section.hidden = sectionNumber !== currentStep;
    });

    syncConditionals();
    updateProgress(currentStep);
    updateDocumentTitle();

    if (currentStep === 4) renderReview();

    var heading = byId('step-' + currentStep + '-heading');
    var summary = stepEl(currentStep).querySelector('.error-summary');
    var hasErrors = !!stepEl(currentStep).querySelector('[aria-invalid="true"]');

    if (focus) {
      if (summary && !summary.hidden && hasErrors) safeFocus(summary);
      else safeFocus(heading);
    }

    if (persist) saveDraft();
  }

  function attemptNext() {
    var errors = validators[currentStep]();
    renderErrorSummary(stepEl(currentStep), errors, { focus: true });
    if (errors.length) return false;
    if (currentStep < STEP_COUNT) {
      goToStep(currentStep + 1, { focus: true });
    }
    return true;
  }

  /* ---------- Review ---------- */

  function appendRow(dl, term, value) {
    var dt = document.createElement('dt');
    dt.textContent = term;
    var dd = document.createElement('dd');
    dd.textContent = value;
    dl.appendChild(dt);
    dl.appendChild(dd);
  }

  function buildReviewSections(options) {
    var settings = options || {};
    var idPrefix = settings.idPrefix || 'review';
    var includeChangeLinks = settings.includeChangeLinks !== false;
    var sectionLevel = settings.sectionLevel === 4 ? 4 : 3;
    var memberLevel = sectionLevel + 1;
    var fragment = document.createDocumentFragment();

    function addSection(title, stepNumber, rows, emptyText) {
      var section = document.createElement('section');
      section.className = 'review-section';
      var headingId = idPrefix + '-section-' + stepNumber;
      section.setAttribute('aria-labelledby', headingId);

      var head = document.createElement('div');
      head.className = 'review-heading';

      var heading = document.createElement('h' + sectionLevel);
      heading.id = headingId;
      heading.textContent = title;
      head.appendChild(heading);

      if (includeChangeLinks) {
        var change = document.createElement('a');
        change.className = 'review-change';
        change.href = '#step-' + stepNumber;
        change.dataset.changeStep = String(stepNumber);
        change.textContent = 'Change ' + CHANGE_LABELS[stepNumber];
        head.appendChild(change);
      }

      section.appendChild(head);

      if (rows.length) {
        var dl = document.createElement('dl');
        dl.className = 'review-dl';
        rows.forEach(function (row) {
          appendRow(dl, row[0], row[1]);
        });
        section.appendChild(dl);
      } else if (emptyText) {
        var empty = document.createElement('p');
        empty.className = 'review-empty';
        empty.textContent = emptyText;
        section.appendChild(empty);
      }

      fragment.appendChild(section);
    }

    /* Your details */
    var firstName = byId('firstName') ? byId('firstName').value.trim() : '';
    var lastName = byId('lastName') ? byId('lastName').value.trim() : '';
    var email = byId('email') ? byId('email').value.trim() : '';
    var phone = byId('phone') ? byId('phone').value.trim() : '';
    var method = checkedValues('contactMethod')[0] || '';

    var detailRows = [
      ['Name', (firstName + ' ' + lastName).trim() || 'Not provided'],
      ['Email address', email || 'Not provided'],
      ['Preferred contact', labelFor('contactMethod', method) || 'Not chosen']
    ];
    if (phone) detailRows.push(['Phone number', phone]);
    addSection('Your details', 1, detailRows);

    /* Your household */
    var housing = checkedValues('housing')[0] || '';
    var rental = checkedValues('rentalAssistance')[0] || '';
    var benefits = checkedValues('benefits');
    var accommodationContact = checkedValues('accommodationContact')[0] || '';
    var accommodations = checkedValues('accommodations');
    var reach =
      byId('reachDetails') && !byId('reachDetails').disabled
        ? byId('reachDetails').value.trim()
        : '';
    var accommodationNotes =
      byId('accommodationNotes') && !byId('accommodationNotes').disabled
        ? byId('accommodationNotes').value.trim()
        : '';
    var householdNotes = byId('householdNotes') ? byId('householdNotes').value.trim() : '';

    var householdRows = [
      ['Housing situation', labelFor('housing', housing) || 'Not answered']
    ];
    if (housing === 'renting') {
      householdRows.push([
        'Rental assistance',
        labelFor('rentalAssistance', rental) || 'Not answered'
      ]);
    }
    if (housing === 'nofixed') {
      householdRows.push(['How we can reach you', reach || 'Not answered']);
    }
    householdRows.push([
      'Support received',
      benefits.length ? labelList('benefits', benefits).join(', ') : 'Not answered'
    ]);
    if (benefits.indexOf('disability') !== -1) {
      householdRows.push([
        'Contact about accommodations',
        labelFor('accommodationContact', accommodationContact) || 'Not answered'
      ]);
    }
    householdRows.push([
      'Accessibility accommodations',
      accommodations.length ? labelList('accommodations', accommodations).join(', ') : 'None selected'
    ]);
    if (accommodationNotes) householdRows.push(['Accommodation notes', accommodationNotes]);
    if (householdNotes) householdRows.push(['Other household notes', householdNotes]);
    addSection('Your household', 2, householdRows);

    /* Household members */
    var memberSections = document.createDocumentFragment();
    var members = Array.prototype.slice.call(
      membersContainer.querySelectorAll('.member')
    );

    if (!members.length) {
      var section = document.createElement('section');
      section.className = 'review-section';
      var headingId = idPrefix + '-section-3';
      section.setAttribute('aria-labelledby', headingId);

      var head = document.createElement('div');
      head.className = 'review-heading';
      var heading = document.createElement('h' + sectionLevel);
      heading.id = headingId;
      heading.textContent = 'Household members';
      head.appendChild(heading);

      if (includeChangeLinks) {
        var change = document.createElement('a');
        change.className = 'review-change';
        change.href = '#step-3';
        change.dataset.changeStep = '3';
        change.textContent = 'Change ' + CHANGE_LABELS[3];
        head.appendChild(change);
      }

      section.appendChild(head);
      var empty = document.createElement('p');
      empty.className = 'review-empty';
      empty.textContent = 'You told us you live alone. No other household members were added.';
      section.appendChild(empty);
      memberSections.appendChild(section);
    } else {
      var wrapper = document.createElement('section');
      wrapper.className = 'review-section';
      var wrapperHeadingId = idPrefix + '-section-3';
      wrapper.setAttribute('aria-labelledby', wrapperHeadingId);

      var wrapperHead = document.createElement('div');
      wrapperHead.className = 'review-heading';
      var wrapperHeading = document.createElement('h' + sectionLevel);
      wrapperHeading.id = wrapperHeadingId;
      wrapperHeading.textContent = 'Household members';
      wrapperHead.appendChild(wrapperHeading);

      if (includeChangeLinks) {
        var changeLink = document.createElement('a');
        changeLink.className = 'review-change';
        changeLink.href = '#step-3';
        changeLink.dataset.changeStep = '3';
        changeLink.textContent = 'Change ' + CHANGE_LABELS[3];
        wrapperHead.appendChild(changeLink);
      }
      wrapper.appendChild(wrapperHead);

      members.forEach(function (member, index) {
        var key = member.dataset.memberKey;
        var memberBlock = document.createElement('div');
        memberBlock.className = 'review-member';

        var memberHeading = document.createElement('h' + memberLevel);
        memberHeading.textContent = 'Household member ' + (index + 1);
        memberBlock.appendChild(memberHeading);

        var relationship = byId(key + '-relationship');
        var memberFirst = byId(key + '-firstName');
        var memberLast = byId(key + '-lastName');
        var dob = byId(key + '-dob');
        var rows = [];
        rows.push([
          'Relationship',
          labelFor('relationship', relationship ? relationship.value : '') || 'Not answered'
        ]);
        rows.push([
          'Name',
          ((memberFirst ? memberFirst.value.trim() : '') + ' ' +
            (memberLast ? memberLast.value.trim() : '')).trim() || 'Not provided'
        ]);
        rows.push(['Date of birth', formatDate(dob ? dob.value : '') || 'Not provided']);

        if (relationship && relationship.value === 'child') {
          var school = checkedValues(key + '-school')[0] || '';
          rows.push(['School or childcare', labelFor('school', school) || 'Not answered']);
        }
        if (relationship && relationship.value === 'other') {
          var other = byId(key + '-relationshipOther');
          rows.push(['Relationship details', other ? other.value.trim() : '']);
        }

        var dl = document.createElement('dl');
        dl.className = 'review-dl';
        rows.forEach(function (row) {
          appendRow(dl, row[0], row[1]);
        });
        memberBlock.appendChild(dl);
        wrapper.appendChild(memberBlock);
      });

      memberSections.appendChild(wrapper);
    }

    fragment.appendChild(memberSections);
    return fragment;
  }

  function renderReview() {
    if (!reviewContent) return;
    reviewContent.textContent = '';
    reviewContent.appendChild(
      buildReviewSections({
        idPrefix: 'review',
        includeChangeLinks: true,
        sectionLevel: 3
      })
    );
  }

  /* ---------- Submission and confirmation ---------- */

  function submitApplication() {
    var errorsByStep = {};
    var firstFailing = 0;

    for (var number = 1; number <= STEP_COUNT; number += 1) {
      var errors = validators[number]();
      errorsByStep[number] = errors;
      if (errors.length && !firstFailing) firstFailing = number;
    }

    for (var stepNumber = 1; stepNumber <= STEP_COUNT; stepNumber += 1) {
      if (errorsByStep[stepNumber].length) {
        renderErrorSummary(stepEl(stepNumber), errorsByStep[stepNumber], {
          focus: false
        });
      }
    }

    if (firstFailing) {
      goToStep(firstFailing, { focus: false });
      renderErrorSummary(stepEl(firstFailing), errorsByStep[firstFailing], {
        focus: true
      });
      return;
    }

    var reference = mockReference();
    var record = {
      version: 1,
      reference: reference,
      fields: collectFields(),
      memberKeys: currentMemberKeys(),
      submittedAt: new Date().toISOString()
    };

    storageSet(SUBMITTED_KEY, JSON.stringify(record));
    storageRemove(DRAFT_KEY);
    showConfirmation(reference, { focus: true });
    updateSaveStatus(record.submittedAt);
  }

  function showConfirmation(reference, options) {
    var settings = options || {};
    view = 'confirmation';
    clearStatus();
    window.clearTimeout(saveTimer);

    var firstName = byId('firstName') ? byId('firstName').value.trim() : '';
    var nameEl = byId('confirmation-name');
    if (nameEl) nameEl.textContent = firstName || 'applicant';
    var referenceEl = byId('confirmation-reference');
    if (referenceEl) referenceEl.textContent = reference;

    if (confirmationSummary) {
      confirmationSummary.textContent = '';
      confirmationSummary.appendChild(
        buildReviewSections({
          idPrefix: 'confirm',
          includeChangeLinks: false,
          sectionLevel: 4
        })
      );
    }

    form.hidden = true;
    if (progressNav) progressNav.hidden = true;
    if (confirmationSection) confirmationSection.hidden = false;
    document.title = 'Application submitted – Community support application';

    if (settings.focus !== false) {
      window.scrollTo(0, 0);
      safeFocus(byId('confirmation-heading'));
    }
  }

  function resetErrorsAndReview() {
    steps.forEach(function (step) {
      var summary = step.querySelector('.error-summary');
      if (summary) {
        summary.hidden = true;
        var list = summary.querySelector('ul');
        if (list) list.textContent = '';
      }
      Array.prototype.forEach.call(step.querySelectorAll('.field-error'), function (errorEl) {
        errorEl.hidden = true;
        errorEl.textContent = '';
      });
      Array.prototype.forEach.call(step.querySelectorAll('[aria-invalid]'), function (el) {
        el.removeAttribute('aria-invalid');
      });
    });
    if (reviewContent) reviewContent.textContent = '';
    if (confirmationSummary) confirmationSummary.textContent = '';
  }

  function resetApplication(message) {
    window.clearTimeout(saveTimer);
    storageRemove(DRAFT_KEY);
    storageRemove(SUBMITTED_KEY);

    view = 'form';
    currentStep = 1;
    memberCounter = 0;

    form.reset();
    Array.prototype.forEach.call(
      membersContainer.querySelectorAll('.member'),
      function (member) {
        member.remove();
      }
    );

    resetErrorsAndReview();

    Array.prototype.forEach.call(
      document.querySelectorAll('[data-conditional-control]'),
      function (block) {
        block.hidden = true;
        setBlockEnabled(block, false);
      }
    );

    initDescribedBy(form);
    updateHouseholdCount();
    updateAddMemberState();

    if (confirmationSection) confirmationSection.hidden = true;
    form.hidden = false;
    if (progressNav) progressNav.hidden = false;

    syncConditionals();
    goToStep(1, { focus: true, save: false });
    updateSaveStatus(null);
    announce(message || 'New application started.');
  }

  /* ---------- Draft persistence ---------- */

  function saveDraft() {
    if (view !== 'form') return;
    var draft = {
      version: 1,
      step: currentStep,
      fields: collectFields(),
      memberKeys: currentMemberKeys(),
      savedAt: new Date().toISOString()
    };
    var serialised = JSON.stringify(draft);
    if (serialised.length > 200000) return;
    if (storageSet(DRAFT_KEY, serialised)) updateSaveStatus(draft.savedAt);
  }

  function scheduleSave() {
    if (view !== 'form') return;
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(saveDraft, 500);
  }

  function sanitiseRecord(record, requireReference) {
    if (!record || typeof record !== 'object') return null;
    var fields = record.fields && typeof record.fields === 'object' ? record.fields : {};
    var keys = Array.isArray(record.memberKeys)
      ? record.memberKeys.filter(function (key) {
          return typeof key === 'string' && /^m\d{1,4}$/.test(key);
        })
      : [];

    if (Array.isArray(record.memberKeys)) {
      var seen = {};
      keys = keys.filter(function (key) {
        if (seen[key]) return false;
        seen[key] = true;
        return true;
      });
    }

    keys = keys.slice(0, MAX_MEMBERS);

    var step = clampStep(record.step);
    var reference = typeof record.reference === 'string' ? record.reference : '';
    if (requireReference && !/^CS-\d{4}-[A-Z0-9]{6}$/.test(reference)) return null;

    return {
      version: 1,
      step: step,
      fields: fields,
      memberKeys: keys,
      reference: reference,
      savedAt: typeof record.savedAt === 'string' ? record.savedAt : '',
      submittedAt:
        typeof record.submittedAt === 'string' ? record.submittedAt : new Date().toISOString()
    };
  }

  function restoreRecord(record) {
    record.memberKeys.forEach(function (key) {
      createMember({ key: key, focus: false, notify: false });
    });
    applyFields(record.fields);
    syncConditionals();
    renumberMembers();
    updateHouseholdCount();
    updateAddMemberState();
    initDescribedBy(form);
  }

  /* ---------- Events ---------- */

  function handleExclusiveChoice(target) {
    if (target.type !== 'checkbox' || !target.name) return;
    var name = target.name;
    if (name !== 'benefits' && name !== 'accommodations') return;

    if (target.value === 'none' && target.checked) {
      Array.prototype.forEach.call(
        form.querySelectorAll('input[name="' + name + '"]'),
        function (el) {
          if (el !== target) el.checked = false;
        }
      );
      announce(
        'Other options cleared because you chose “' + labelFor(name, 'none') + '”.'
      );
    } else if (target.value !== 'none' && target.checked) {
      var none = form.querySelector('input[name="' + name + '"][value="none"]');
      if (none) none.checked = false;
    }
  }

  function handleFieldUpdate(event) {
    var target = event.target;
    if (!target || target === form) return;

    if (event.type === 'change') handleExclusiveChoice(target);

    clearErrorForControl(target);
    syncConditionals();
    updateSummaryVisibility(target.closest ? target.closest('.step') : null);
    scheduleSave();
  }

  form.addEventListener('input', handleFieldUpdate);
  form.addEventListener('change', handleFieldUpdate);

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (view === 'confirmation') return;
    if (currentStep < STEP_COUNT) {
      attemptNext();
      return;
    }
    submitApplication();
  });

  form.addEventListener('click', function (event) {
    var navButton = event.target.closest ? event.target.closest('[data-nav]') : null;
    if (!navButton) return;
    var direction = navButton.dataset.nav;
    if (direction === 'next') {
      attemptNext();
    } else if (direction === 'back') {
      goToStep(currentStep - 1, { focus: true });
    }
  });

  if (reviewContent) {
    reviewContent.addEventListener('click', function (event) {
      var link = event.target.closest ? event.target.closest('[data-change-step]') : null;
      if (!link) return;
      event.preventDefault();
      goToStep(Number(link.dataset.changeStep), { focus: true });
    });
  }

  if (addMemberButton) {
    addMemberButton.addEventListener('click', function () {
      createMember({ focus: true, notify: true });
      saveDraft();
    });
  }

  if (membersContainer) {
    membersContainer.addEventListener('click', function (event) {
      var removeButton = event.target.closest ? event.target.closest('.remove-member') : null;
      if (!removeButton) return;
      removeMember(removeButton.closest('.member'));
    });
  }

  /* ---------- Dialog and destructive actions ---------- */

  function openDialog(config) {
    dialogAction = config.action;
    byId('dialog-title').textContent = config.title;
    byId('dialog-desc').textContent = config.description;
    byId('dialog-confirm').textContent = config.confirmLabel;

    if (dialog && typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else if (window.confirm(config.title + '\n\n' + config.description)) {
      var action = config.action;
      dialogAction = null;
      action();
    }
  }

  if (dialog) {
    byId('dialog-cancel').addEventListener('click', function () {
      dialogAction = null;
      dialog.close();
    });
    byId('dialog-confirm').addEventListener('click', function () {
      var action = dialogAction;
      dialogAction = null;
      dialog.close();
      if (action) action();
    });
    dialog.addEventListener('close', function () {
      dialogAction = null;
    });
  }

  var clearButton = byId('clear-draft');
  if (clearButton) {
    clearButton.addEventListener('click', function () {
      openDialog({
        title: 'Clear saved answers?',
        description:
          'This deletes every answer saved in this browser, including a submitted application, and starts a new application. You cannot undo this.',
        confirmLabel: 'Clear answers',
        action: function () {
          resetApplication('Saved answers cleared. The application has been reset.');
        }
      });
    });
  }

  var restartButton = byId('restart-application');
  if (restartButton) {
    restartButton.addEventListener('click', function () {
      openDialog({
        title: 'Start a new application?',
        description:
          'This deletes the submitted application and its answers from this browser. You cannot undo this.',
        confirmLabel: 'Start over',
        action: function () {
          resetApplication('New application started.');
        }
      });
    });
  }

  var printButton = byId('print-confirmation');
  if (printButton) {
    printButton.addEventListener('click', function () {
      window.print();
    });
  }

  /* ---------- Start-up ---------- */

  function init() {
    testStorage();
    prepareConditionalBlocks(document);
    initDescribedBy(document);
    updateAddMemberState();
    updateHouseholdCount();
    updateProgress(1);

    var submitted = sanitiseRecord(readStored(SUBMITTED_KEY), true);
    if (submitted) {
      restoreRecord(submitted);
      showConfirmation(submitted.reference, { focus: false });
      updateSaveStatus(submitted.submittedAt);
      return;
    }

    var draft = sanitiseRecord(readStored(DRAFT_KEY), false);
    if (draft) {
      restoreRecord(draft);
      goToStep(draft.step, { focus: false });
      if (draft.savedAt) updateSaveStatus(draft.savedAt);
      announce('Saved answers restored. You are on step ' + draft.step + ' of 4.');
    } else {
      goToStep(1, { focus: false, save: false });
      updateSaveStatus(null);
    }
  }

  init();
})();
