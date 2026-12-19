/* ==========================================================================
   Community support application – demo behaviour
   No dependencies. State is kept in the DOM and persisted to localStorage.
   ========================================================================== */

'use strict';

(function () {
  var STORAGE_KEY = 'cedar-community-support-application-v1';
  var MAX_MEMBERS = 10;
  var STEP_TITLES = ['Your details', 'Household and address', 'Support needs', 'Review and submit'];
  var STEP_COUNT = STEP_TITLES.length;
  var PAGE_TITLE = 'Community support application – Cedar Community Services';

  var CONTACT_LABELS = { email: 'Email', phone: 'Phone call', text: 'Text message' };
  var RELATIONSHIP_LABELS = {
    partner: 'Partner or spouse',
    child: 'Child',
    parent: 'Parent',
    sibling: 'Brother or sister',
    otherRelative: 'Other relative',
    friend: 'Friend or roommate',
    other: 'Other'
  };
  var AGE_LABELS = { under18: 'Under 18', adult: '18 to 64', senior: '65 or older' };
  var AREA_LABELS = {
    mobility: 'Mobility or moving around',
    hearing: 'Hearing',
    vision: 'Vision',
    communication: 'Communication or speech',
    memory: 'Memory or learning',
    mentalHealth: 'Mental health',
    other: 'Other'
  };
  var URGENCY_LABELS = { soon: 'Within 2 weeks', month: 'Within 1 month', flexible: 'No set deadline' };

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  var form = document.getElementById('application-form');
  if (!form) {
    return;
  }

  var steps = $all('.step', form);
  var progressItems = $all('.progress li');
  var progressWrap = document.getElementById('progress-wrap');
  var errorSummary = document.getElementById('error-summary');
  var errorSummaryList = document.getElementById('error-summary-list');
  var statusRegion = document.getElementById('status');
  var draftNotice = document.getElementById('draft-notice');
  var draftNoticeText = document.getElementById('draft-notice-text');
  var storageWarning = document.getElementById('storage-warning');
  var membersEl = document.getElementById('members');
  var memberTemplate = document.getElementById('member-template');
  var addMemberBtn = document.getElementById('add-member');
  var membersLimit = document.getElementById('members-limit');
  var reviewSummary = document.getElementById('review-summary');
  var confirmation = document.getElementById('confirmation');
  var confirmationSummary = document.getElementById('confirmation-summary');
  var confirmationName = document.getElementById('confirmation-name');
  var confirmationRef = document.getElementById('confirmation-ref');
  var confirmInput = document.getElementById('confirm-check');
  var phoneInput = document.getElementById('applicant-phone');
  var phoneOptional = document.getElementById('phone-optional');
  var phoneHint = document.getElementById('applicant-phone-hint');

  var state = emptyState();
  var currentStep = 1;
  var submitted = false;
  var reference = '';
  var memberSeq = 1;
  var errorNodes = [];
  var shownErrorsStep = 0;
  var saveTimer = null;
  var statusTimer = null;
  var phoneRequiredNow = false;
  var dirty = false;
  var canStore = true;

  /* ---------------------------------------------------------------------
     State
     --------------------------------------------------------------------- */

  function emptyState() {
    return {
      applicant: { firstName: '', lastName: '', email: '', phone: '', contactMethod: '' },
      address: { line1: '', line2: '', city: '', postalCode: '' },
      members: [],
      support: {
        hasDisability: '',
        areas: [],
        otherDetails: '',
        details: '',
        urgent: '',
        urgency: '',
        urgentDetails: '',
        notes: ''
      },
      confirm: false,
      step: 1,
      submitted: false,
      reference: ''
    };
  }

  function normalizeState(raw) {
    var safe = emptyState();
    if (!raw || typeof raw !== 'object') {
      return safe;
    }

    function text(value, max) {
      return typeof value === 'string' ? value.slice(0, max || 500) : '';
    }

    function choice(value, allowed) {
      return typeof value === 'string' && allowed.indexOf(value) !== -1 ? value : '';
    }

    var applicant = raw.applicant || {};
    safe.applicant.firstName = text(applicant.firstName, 60);
    safe.applicant.lastName = text(applicant.lastName, 60);
    safe.applicant.email = text(applicant.email, 254);
    safe.applicant.phone = text(applicant.phone, 30);
    safe.applicant.contactMethod = choice(applicant.contactMethod, ['email', 'phone', 'text']);

    var address = raw.address || {};
    safe.address.line1 = text(address.line1, 120);
    safe.address.line2 = text(address.line2, 120);
    safe.address.city = text(address.city, 80);
    safe.address.postalCode = text(address.postalCode, 12);

    if (Array.isArray(raw.members)) {
      safe.members = raw.members.slice(0, MAX_MEMBERS).map(function (member, index) {
        var source = member || {};
        return {
          id: 'm' + (index + 1),
          firstName: text(source.firstName, 60),
          lastName: text(source.lastName, 60),
          relationship: choice(source.relationship, Object.keys(RELATIONSHIP_LABELS)),
          ageGroup: choice(source.ageGroup, Object.keys(AGE_LABELS)),
          school: text(source.school, 100)
        };
      });
    }

    var support = raw.support || {};
    safe.support.hasDisability = choice(support.hasDisability, ['yes', 'no']);
    safe.support.areas = Array.isArray(support.areas)
      ? support.areas.filter(function (area) {
          return typeof area === 'string' && Object.prototype.hasOwnProperty.call(AREA_LABELS, area);
        }).slice(0, 10)
      : [];
    safe.support.otherDetails = text(support.otherDetails, 200);
    safe.support.details = text(support.details, 1000);
    safe.support.urgent = choice(support.urgent, ['yes', 'no']);
    safe.support.urgency = choice(support.urgency, ['soon', 'month', 'flexible']);
    safe.support.urgentDetails = text(support.urgentDetails, 600);
    safe.support.notes = text(support.notes, 1000);

    safe.confirm = raw.confirm === true;
    safe.step = Number.isInteger(raw.step) ? Math.min(Math.max(raw.step, 1), STEP_COUNT) : 1;
    safe.submitted = raw.submitted === true;
    safe.reference = text(raw.reference, 40);

    return safe;
  }

  function hasAnyAnswer(source) {
    return Boolean(
      source.applicant.firstName ||
        source.applicant.lastName ||
        source.applicant.email ||
        source.applicant.phone ||
        source.applicant.contactMethod ||
        source.address.line1 ||
        source.address.line2 ||
        source.address.city ||
        source.address.postalCode ||
        source.members.length > 0 ||
        source.support.hasDisability ||
        source.support.areas.length > 0 ||
        source.support.otherDetails ||
        source.support.details ||
        source.support.urgent ||
        source.support.urgency ||
        source.support.urgentDetails ||
        source.support.notes
    );
  }

  /* ---------------------------------------------------------------------
     Form field helpers
     --------------------------------------------------------------------- */

  function fieldByName(name) {
    return form.querySelector('[name="' + name + '"]');
  }

  function valueOf(name) {
    var field = fieldByName(name);
    return field ? field.value.trim() : '';
  }

  function radioValue(name) {
    var checked = form.querySelector('input[name="' + name + '"]:checked');
    return checked ? checked.value : '';
  }

  function checkboxValues(name) {
    return $all('input[name="' + name + '"]:checked', form).map(function (input) {
      return input.value;
    });
  }

  function setValue(name, value) {
    var field = fieldByName(name);
    if (field && field.type !== 'radio' && field.type !== 'checkbox') {
      field.value = value || '';
    }
  }

  function setRadio(name, value) {
    $all('input[name="' + name + '"]', form).forEach(function (input) {
      input.checked = input.value === value;
    });
  }

  function setCheckboxGroup(name, values) {
    var list = Array.isArray(values) ? values : [];
    $all('input[name="' + name + '"]', form).forEach(function (input) {
      input.checked = list.indexOf(input.value) !== -1;
    });
  }

  function collectState() {
    state.applicant.firstName = valueOf('applicant.firstName');
    state.applicant.lastName = valueOf('applicant.lastName');
    state.applicant.email = valueOf('applicant.email');
    state.applicant.phone = valueOf('applicant.phone');
    state.applicant.contactMethod = radioValue('contactMethod');

    state.address.line1 = valueOf('address.line1');
    state.address.line2 = valueOf('address.line2');
    state.address.city = valueOf('address.city');
    state.address.postalCode = valueOf('address.postalCode');

    state.members = collectMembers();

    state.support.hasDisability = radioValue('support.hasDisability');
    state.support.areas = checkboxValues('support.areas');
    state.support.otherDetails = valueOf('support.otherDetails');
    state.support.details = valueOf('support.details');
    state.support.urgent = radioValue('support.urgent');
    state.support.urgency = valueOf('support.urgency');
    state.support.urgentDetails = valueOf('support.urgentDetails');
    state.support.notes = valueOf('support.notes');

    state.confirm = confirmInput ? confirmInput.checked : false;

    return state;
  }

  function collectMembers() {
    return $all('.member', membersEl).map(function (fieldset) {
      function memberField(name) {
        var field = fieldset.querySelector('[data-field="' + name + '"]');
        return field ? field.value : '';
      }
      return {
        id: fieldset.dataset.memberId,
        firstName: memberField('firstName').trim(),
        lastName: memberField('lastName').trim(),
        relationship: memberField('relationship'),
        ageGroup: memberField('ageGroup'),
        school: memberField('school').trim()
      };
    });
  }

  function applyState() {
    setValue('applicant.firstName', state.applicant.firstName);
    setValue('applicant.lastName', state.applicant.lastName);
    setValue('applicant.email', state.applicant.email);
    setValue('applicant.phone', state.applicant.phone);
    setRadio('contactMethod', state.applicant.contactMethod);

    setValue('address.line1', state.address.line1);
    setValue('address.line2', state.address.line2);
    setValue('address.city', state.address.city);
    setValue('address.postalCode', state.address.postalCode);

    renderMembers(state.members);

    setRadio('support.hasDisability', state.support.hasDisability);
    setCheckboxGroup('support.areas', state.support.areas);
    setValue('support.otherDetails', state.support.otherDetails);
    setValue('support.details', state.support.details);
    setRadio('support.urgent', state.support.urgent);
    setValue('support.urgency', state.support.urgency);
    setValue('support.urgentDetails', state.support.urgentDetails);
    setValue('support.notes', state.support.notes);

    if (confirmInput) {
      confirmInput.checked = Boolean(state.confirm);
    }

    refreshConditionals({ announce: false });
    updateMemberLabels();
    updateAddButtonState();
  }

  /* ---------------------------------------------------------------------
     Household members
     --------------------------------------------------------------------- */

  function memberFieldsets() {
    return $all('.member', membersEl);
  }

  function addMemberNode(data) {
    var id = 'm' + memberSeq++;
    var fieldset = memberTemplate.content.firstElementChild.cloneNode(true);
    fieldset.dataset.memberId = id;

    ['firstName', 'lastName', 'relationship', 'ageGroup', 'school'].forEach(function (name) {
      var input = fieldset.querySelector('[data-field="' + name + '"]');
      var label = fieldset.querySelector('[data-label="' + name + '"]');
      input.id = 'member-' + id + '-' + name;
      if (label) {
        label.htmlFor = input.id;
      }
    });

    var schoolHint = fieldset.querySelector('[data-hint="school"]');
    var schoolInput = fieldset.querySelector('[data-field="school"]');
    schoolHint.id = 'member-' + id + '-school-hint';
    schoolInput.setAttribute('aria-describedby', schoolHint.id);

    if (data) {
      fieldset.querySelector('[data-field="firstName"]').value = data.firstName || '';
      fieldset.querySelector('[data-field="lastName"]').value = data.lastName || '';
      fieldset.querySelector('[data-field="relationship"]').value = data.relationship || '';
      fieldset.querySelector('[data-field="ageGroup"]').value = data.ageGroup || '';
      fieldset.querySelector('[data-field="school"]').value = data.school || '';
    }

    membersEl.appendChild(fieldset);
    cacheBaseDescribedby(fieldset);
    refreshMemberConditional(fieldset, false);
    return fieldset;
  }

  function renderMembers(members) {
    membersEl.textContent = '';
    memberSeq = 1;
    (members || []).forEach(function (member) {
      addMemberNode(member);
    });
    updateMemberLabels();
    updateAddButtonState();
  }

  function updateMemberLabels() {
    memberFieldsets().forEach(function (fieldset, index) {
      var number = index + 1;
      var firstName = fieldset.querySelector('[data-field="firstName"]').value.trim();

      var numberEl = fieldset.querySelector('[data-member-number]');
      if (numberEl) {
        numberEl.textContent = String(number);
      }

      var nameEl = fieldset.querySelector('[data-member-name]');
      if (nameEl) {
        nameEl.textContent = firstName ? ': ' + firstName : '';
      }

      var removeSr = fieldset.querySelector('[data-remove-sr]');
      if (removeSr) {
        removeSr.textContent = firstName
          ? ' household member ' + number + ': ' + firstName
          : ' household member ' + number;
      }
    });
  }

  function updateAddButtonState() {
    var count = memberFieldsets().length;
    var atLimit = count >= MAX_MEMBERS;
    if (addMemberBtn) {
      addMemberBtn.disabled = atLimit;
    }
    if (membersLimit) {
      membersLimit.hidden = !atLimit;
    }
  }

  function addMember() {
    if (memberFieldsets().length >= MAX_MEMBERS) {
      return;
    }
    var count = memberFieldsets().length;
    var fieldset = addMemberNode(null);
    updateMemberLabels();
    updateAddButtonState();
    collectState();
    dirty = true;
    scheduleSave();
    fieldset.querySelector('[data-field="firstName"]').focus();
    announceStatus('Household member ' + (count + 1) + ' added. Fill in their details.');
    if (shownErrorsStep === currentStep) {
      renderErrors(validateStep(currentStep), { focusSummary: false, step: currentStep });
    }
  }

  function removeMember(button) {
    var fieldset = button.closest('.member');
    if (!fieldset) {
      return;
    }
    var all = memberFieldsets();
    var index = all.indexOf(fieldset);
    var number = index + 1;

    fieldset.remove();
    updateMemberLabels();
    updateAddButtonState();
    collectState();
    dirty = true;
    scheduleSave();

    var remaining = memberFieldsets();
    var focusTarget = index > 0
      ? remaining[index - 1].querySelector('[data-remove-member]')
      : addMemberBtn;
    if (focusTarget) {
      focusTarget.focus();
    }
    announceStatus('Household member ' + number + ' removed.');

    if (shownErrorsStep === currentStep) {
      renderErrors(validateStep(currentStep), { focusSummary: false, step: currentStep });
    }
  }

  /* ---------------------------------------------------------------------
     Conditional questions
     --------------------------------------------------------------------- */

  function toggleBlock(id, show, announce) {
    var block = document.getElementById(id);
    if (!block) {
      return;
    }
    // A block is shown when hidden === false, so nothing to do when hidden === !show.
    if (block.hidden === !show) {
      return;
    }
    block.hidden = !show;
    if (!announce) {
      return;
    }
    var message = show ? block.dataset.announceShown : block.dataset.announceHidden;
    if (message) {
      announceStatus(message);
    }
  }

  function refreshMemberConditional(fieldset, announce) {
    var ageGroup = fieldset.querySelector('[data-field="ageGroup"]').value;
    var schoolField = fieldset.querySelector('[data-school-field]');
    if (!schoolField) {
      return;
    }
    var show = ageGroup === 'under18';
    if (schoolField.hidden === !show) {
      return;
    }
    schoolField.hidden = !show;
    if (announce && show) {
      announceStatus('School question shown for this household member.');
    }
  }

  function refreshConditionals(options) {
    var announce = Boolean(options && options.announce);

    var contact = radioValue('contactMethod');
    var phoneRequired = contact === 'phone' || contact === 'text';
    if (phoneOptional) {
      phoneOptional.hidden = phoneRequired;
    }
    if (phoneInput) {
      phoneInput.required = phoneRequired;
    }
    if (phoneHint) {
      phoneHint.textContent = phoneRequired
        ? 'Required because you chose ' + (contact === 'phone' ? 'phone calls' : 'text messages') + '.'
        : 'Optional. Include a number if you would like us to call or text you.';
    }
    if (announce && phoneRequired !== phoneRequiredNow) {
      announceStatus(phoneRequired
        ? 'Phone number is now required because of your contact choice.'
        : 'Phone number is now optional.');
    }
    phoneRequiredNow = phoneRequired;

    var hasDisability = radioValue('support.hasDisability') === 'yes';
    toggleBlock('support-details-block', hasDisability, announce);
    toggleBlock('support-other-block', hasDisability && checkboxValues('support.areas').indexOf('other') !== -1, announce);
    toggleBlock('urgency-block', radioValue('support.urgent') === 'yes', announce);

    memberFieldsets().forEach(function (fieldset) {
      refreshMemberConditional(fieldset, announce);
    });
  }

  /* ---------------------------------------------------------------------
     Validation
     --------------------------------------------------------------------- */

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  function isValidPhone(value) {
    if (!/^[+0-9()\-\s]+$/.test(value)) {
      return false;
    }
    var digits = value.replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 15;
  }

  function isValidPostalCode(value) {
    return value.length >= 3 && value.length <= 10 && /^[A-Za-z0-9][A-Za-z0-9 \-]*$/.test(value);
  }

  function validateStep(step) {
    var errors = [];

    function addFieldError(key, element, message) {
      if (!element) {
        return;
      }
      errors.push({
        key: key,
        message: message,
        focusEl: element,
        container: element.closest('.field') || element.parentElement,
        groupEl: null
      });
    }

    function addGroupError(key, groupEl, firstEl, message) {
      if (!groupEl) {
        return;
      }
      errors.push({
        key: key,
        message: message,
        focusEl: firstEl || groupEl,
        container: groupEl,
        groupEl: groupEl
      });
    }

    if (step === 1) {
      if (!state.applicant.firstName) {
        addFieldError('applicant.firstName', document.getElementById('applicant-first-name'), 'Enter your first name');
      }
      if (!state.applicant.lastName) {
        addFieldError('applicant.lastName', document.getElementById('applicant-last-name'), 'Enter your last name');
      }
      if (!state.applicant.email) {
        addFieldError('applicant.email', document.getElementById('applicant-email'), 'Enter your email address');
      } else if (!isValidEmail(state.applicant.email)) {
        addFieldError('applicant.email', document.getElementById('applicant-email'), 'Enter an email address in the format name@example.com');
      }
      if (!state.applicant.contactMethod) {
        addGroupError(
          'contactMethod',
          document.getElementById('contact-method-group'),
          document.getElementById('contact-email'),
          'Select how you would like us to contact you'
        );
      }

      var phoneRequired = state.applicant.contactMethod === 'phone' || state.applicant.contactMethod === 'text';
      if (phoneRequired && !state.applicant.phone) {
        addFieldError(
          'applicant.phone',
          phoneInput,
          'Enter a phone number because you chose to be contacted by ' + (state.applicant.contactMethod === 'phone' ? 'phone' : 'text message')
        );
      } else if (state.applicant.phone && !isValidPhone(state.applicant.phone)) {
        addFieldError('applicant.phone', phoneInput, 'Enter a phone number using numbers, spaces, brackets, + or -, like 01632 960 001');
      }
    }

    if (step === 2) {
      if (!state.address.line1) {
        addFieldError('address.line1', document.getElementById('address-line1'), 'Enter the first line of your address');
      }
      if (!state.address.city) {
        addFieldError('address.city', document.getElementById('address-city'), 'Enter your town or city');
      }
      if (!state.address.postalCode) {
        addFieldError('address.postalCode', document.getElementById('address-postal-code'), 'Enter your postal code');
      } else if (!isValidPostalCode(state.address.postalCode)) {
        addFieldError('address.postalCode', document.getElementById('address-postal-code'), 'Enter a postal code with at least 3 letters or numbers');
      }

      var fieldsets = memberFieldsets();
      state.members.forEach(function (member, index) {
        var fieldset = fieldsets[index];
        if (!fieldset) {
          return;
        }
        var number = index + 1;
        var first = fieldset.querySelector('[data-field="firstName"]');
        var last = fieldset.querySelector('[data-field="lastName"]');
        var relationship = fieldset.querySelector('[data-field="relationship"]');
        var ageGroup = fieldset.querySelector('[data-field="ageGroup"]');

        if (!member.firstName) {
          addFieldError('member.' + member.id + '.firstName', first, 'Enter a first name for household member ' + number);
        }
        if (!member.lastName) {
          addFieldError('member.' + member.id + '.lastName', last, 'Enter a last name for household member ' + number);
        }
        if (!member.relationship) {
          addFieldError('member.' + member.id + '.relationship', relationship, 'Select how household member ' + number + ' is related to you');
        }
        if (!member.ageGroup) {
          addFieldError('member.' + member.id + '.ageGroup', ageGroup, 'Select an age group for household member ' + number);
        }
      });
    }

    if (step === 3) {
      if (!state.support.hasDisability) {
        addGroupError(
          'support.hasDisability',
          document.getElementById('support-disability-group'),
          document.getElementById('support-disability-yes'),
          'Select yes or no for a disability or health condition'
        );
      }

      if (state.support.hasDisability === 'yes') {
        if (state.support.areas.length === 0) {
          addGroupError(
            'support.areas',
            document.getElementById('support-areas-group'),
            document.getElementById('support-area-mobility'),
            'Select at least one area where you need support'
          );
        }
        if (state.support.areas.indexOf('other') !== -1 && !state.support.otherDetails) {
          addFieldError('support.otherDetails', document.getElementById('support-other-details'), 'Describe the other support need');
        }
      }

      if (!state.support.urgent) {
        addGroupError(
          'support.urgent',
          document.getElementById('support-urgent-group'),
          document.getElementById('support-urgent-yes'),
          'Select yes or no for an urgent need for support'
        );
      }

      if (state.support.urgent === 'yes') {
        if (!state.support.urgency) {
          addFieldError('support.urgency', document.getElementById('support-urgency'), 'Select how soon you need support');
        }
        if (!state.support.urgentDetails) {
          addFieldError('support.urgentDetails', document.getElementById('support-urgent-details'), 'Describe why you need support urgently');
        }
      }
    }

    if (step === 4) {
      if (!state.confirm) {
        addFieldError(
          'confirm',
          confirmInput,
          'Confirm that the information in your application is correct before you submit'
        );
      }
    }

    return errors;
  }

  /* ---------------------------------------------------------------------
     Error display
     --------------------------------------------------------------------- */

  function cacheBaseDescribedby(root) {
    $all('[aria-describedby]', root || form).forEach(function (element) {
      if (element.dataset.baseDescribedby === undefined) {
        element.dataset.baseDescribedby = element.getAttribute('aria-describedby') || '';
      }
    });
  }

  function addDescribedby(element, id) {
    if (element.dataset.baseDescribedby === undefined) {
      element.dataset.baseDescribedby = element.getAttribute('aria-describedby') || '';
    }
    var ids = (element.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
    if (ids.indexOf(id) === -1) {
      ids.push(id);
    }
    element.setAttribute('aria-describedby', ids.join(' '));
    element.dataset.errorDescribedby = 'true';
  }

  function clearErrors() {
    errorNodes.forEach(function (node) {
      node.remove();
    });
    errorNodes = [];

    $all('[aria-invalid="true"]', form).forEach(function (element) {
      element.removeAttribute('aria-invalid');
    });

    $all('[data-error-describedby="true"]', form).forEach(function (element) {
      var base = element.dataset.baseDescribedby || '';
      if (base) {
        element.setAttribute('aria-describedby', base);
      } else {
        element.removeAttribute('aria-describedby');
      }
      delete element.dataset.errorDescribedby;
    });
  }

  function slug(value) {
    return String(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  function renderErrors(errors, options) {
    var opts = options || {};
    clearErrors();

    if (!errors.length) {
      errorSummary.hidden = true;
      errorSummaryList.textContent = '';
      shownErrorsStep = 0;
      return;
    }

    shownErrorsStep = opts.step || currentStep;
    errorSummaryList.textContent = '';

    errors.forEach(function (error) {
      var errorId = 'err-' + slug(error.key);

      var message = document.createElement('p');
      message.className = 'field-error';
      message.id = errorId;
      message.textContent = 'Error: ' + error.message;

      if (error.groupEl) {
        var choices = error.groupEl.querySelector('.choices');
        if (choices) {
          error.groupEl.insertBefore(message, choices);
        } else {
          error.groupEl.appendChild(message);
        }
        addDescribedby(error.groupEl, errorId);
      } else if (error.container) {
        error.container.appendChild(message);
        error.focusEl.setAttribute('aria-invalid', 'true');
        addDescribedby(error.focusEl, errorId);
      }
      errorNodes.push(message);

      var item = document.createElement('li');
      var link = document.createElement('a');
      link.href = '#' + error.focusEl.id;
      link.textContent = error.message;
      item.appendChild(link);
      errorSummaryList.appendChild(item);
    });

    errorSummary.hidden = false;

    if (opts.focusSummary) {
      errorSummary.focus({ preventScroll: true });
      scrollToElement(errorSummary);
    }
  }

  /* ---------------------------------------------------------------------
     Steps, progress and review
     --------------------------------------------------------------------- */

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function scrollToElement(element) {
    if (!element) {
      return;
    }
    element.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }

  function updateProgress() {
    progressItems.forEach(function (item, index) {
      var number = index + 1;
      item.classList.toggle('is-current', number === currentStep);
      item.classList.toggle('is-done', number < currentStep);

      if (number === currentStep) {
        item.setAttribute('aria-current', 'step');
      } else {
        item.removeAttribute('aria-current');
      }

      var status = item.querySelector('.progress-status');
      if (status) {
        status.textContent = number < currentStep ? ' completed' : '';
      }
    });
  }

  function goToStep(target, options) {
    var opts = options || {};
    var number = Math.min(Math.max(Number(target) || 1, 1), STEP_COUNT);

    if (!opts.skipCollect) {
      collectState();
    }

    clearErrors();
    errorSummary.hidden = true;
    errorSummaryList.textContent = '';
    shownErrorsStep = 0;

    currentStep = number;
    state.step = number;

    steps.forEach(function (section) {
      section.hidden = Number(section.dataset.step) !== number;
    });

    updateProgress();

    if (number === STEP_COUNT) {
      renderReview();
    }

    document.title = 'Step ' + number + ' of ' + STEP_COUNT + ': ' + STEP_TITLES[number - 1] + ' – Community support application';

    if (!draftNotice.hidden) {
      updateDraftNoticeText();
    }

    if (opts.focus !== false) {
      var focusTarget = opts.focusId ? document.getElementById(opts.focusId) : null;
      if (focusTarget) {
        focusTarget.focus({ preventScroll: true });
        scrollToElement(focusTarget);
      } else {
        var heading = steps[number - 1].querySelector('h2');
        if (heading) {
          heading.focus({ preventScroll: true });
          scrollToElement(heading);
        }
      }
    }

    if (!submitted) {
      dirty = true;
    }
    saveDraft();
  }

  function fullName(first, last) {
    return [first, last].filter(Boolean).join(' ');
  }

  function formatAddress(address) {
    return [address.line1, address.line2, address.city, address.postalCode].filter(Boolean).join(', ');
  }

  function reviewSections() {
    var applicant = state.applicant;
    var address = state.address;
    var support = state.support;
    var sections = [];

    sections.push({
      id: 'details',
      step: 1,
      focusId: 'applicant-first-name',
      title: 'Your details',
      editLabel: 'your details',
      rows: [
        ['Name', fullName(applicant.firstName, applicant.lastName)],
        ['Email address', applicant.email],
        ['Phone number', applicant.phone || 'Not provided'],
        ['Preferred contact', CONTACT_LABELS[applicant.contactMethod] || 'Not provided']
      ]
    });

    sections.push({
      id: 'address',
      step: 2,
      focusId: 'address-line1',
      title: 'Home address',
      editLabel: 'your home address',
      rows: [['Address', formatAddress(address)]]
    });

    var memberRows;
    if (state.members.length === 0) {
      memberRows = [['Household members', 'No other household members added']];
    } else {
      memberRows = state.members.map(function (member, index) {
        var details = [];
        if (RELATIONSHIP_LABELS[member.relationship]) {
          details.push(RELATIONSHIP_LABELS[member.relationship]);
        }
        if (AGE_LABELS[member.ageGroup]) {
          details.push(AGE_LABELS[member.ageGroup]);
        }
        if (member.school) {
          details.push('School or childcare: ' + member.school);
        }
        return ['Household member ' + (index + 1), fullName(member.firstName, member.lastName) + (details.length ? ' — ' + details.join(', ') : '')];
      });
    }

    sections.push({
      id: 'members',
      step: 2,
      focusId: state.members.length > 0 ? 'member-' + state.members[0].id + '-firstName' : 'add-member',
      title: 'Household members',
      editLabel: 'your household members',
      rows: memberRows
    });

    var supportRows = [];
    supportRows.push(['Disability or health condition affecting daily life', support.hasDisability === 'yes' ? 'Yes' : 'No']);
    if (support.hasDisability === 'yes') {
      supportRows.push([
        'Areas where support is needed',
        support.areas.map(function (area) {
          return AREA_LABELS[area] || area;
        }).join(', ') || 'Not provided'
      ]);
      if (support.otherDetails) {
        supportRows.push(['Other support need', support.otherDetails]);
      }
      supportRows.push(['More about the support needed', support.details || 'Not provided']);
    }
    supportRows.push(['Urgent need for support', support.urgent === 'yes' ? 'Yes' : 'No']);
    if (support.urgent === 'yes') {
      supportRows.push(['How soon support is needed', URGENCY_LABELS[support.urgency] || 'Not provided']);
      supportRows.push(['Why the need is urgent', support.urgentDetails || 'Not provided']);
    }
    supportRows.push(['Anything else we should know', support.notes || 'Not provided']);

    sections.push({
      id: 'support',
      step: 3,
      focusId: 'support-disability-yes',
      title: 'Support needs',
      editLabel: 'your support needs',
      rows: supportRows
    });

    return sections;
  }

  function buildReviewSection(section, editable, idPrefix) {
    var wrapper = document.createElement('section');
    wrapper.className = 'review-section';

    var headingRow = document.createElement('div');
    headingRow.className = 'review-heading';

    var heading = document.createElement('h3');
    heading.id = idPrefix + '-' + section.id + '-heading';
    heading.textContent = section.title;
    headingRow.appendChild(heading);

    if (editable) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'link-button';
      button.dataset.editStep = String(section.step);
      button.dataset.editFocus = section.focusId;
      button.textContent = 'Change';
      var sr = document.createElement('span');
      sr.className = 'sr-only';
      sr.textContent = ' ' + section.editLabel;
      button.appendChild(sr);
      headingRow.appendChild(button);
    }

    wrapper.appendChild(headingRow);

    var list = document.createElement('dl');
    section.rows.forEach(function (row) {
      var rowEl = document.createElement('div');
      var term = document.createElement('dt');
      term.textContent = row[0];
      var description = document.createElement('dd');
      description.textContent = row[1];
      rowEl.appendChild(term);
      rowEl.appendChild(description);
      list.appendChild(rowEl);
    });
    wrapper.appendChild(list);

    wrapper.setAttribute('aria-labelledby', heading.id);
    return wrapper;
  }

  function renderReview() {
    reviewSummary.textContent = '';
    reviewSections().forEach(function (section) {
      reviewSummary.appendChild(buildReviewSection(section, true, 'review'));
    });
  }

  /* ---------------------------------------------------------------------
     Status announcements
     --------------------------------------------------------------------- */

  function announceStatus(message) {
    if (!statusRegion) {
      return;
    }
    window.clearTimeout(statusTimer);
    statusRegion.textContent = '';
    statusTimer = window.setTimeout(function () {
      statusRegion.textContent = message;
    }, 60);
  }

  /* ---------------------------------------------------------------------
     Saving, restoring and submitting
     --------------------------------------------------------------------- */

  function testStorage() {
    try {
      var key = STORAGE_KEY + '-test';
      window.localStorage.setItem(key, '1');
      window.localStorage.removeItem(key);
      return true;
    } catch (error) {
      return false;
    }
  }

  function saveDraft() {
    if (!canStore || submitted) {
      return;
    }
    try {
      if (!dirty || !hasAnyAnswer(state)) {
        window.localStorage.removeItem(STORAGE_KEY);
        return;
      }
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      canStore = false;
      if (storageWarning) {
        storageWarning.hidden = false;
      }
    }
  }

  function scheduleSave() {
    dirty = true;
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(saveDraft, 250);
  }

  function loadDraft() {
    if (!canStore) {
      return null;
    }
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function createReference() {
    var year = new Date().getFullYear();
    var number = Math.floor(Math.random() * 9000) + 1000;
    return 'CS-' + year + '-' + number;
  }

  function showConfirmation() {
    submitted = true;
    form.hidden = true;
    progressWrap.hidden = true;
    draftNotice.hidden = true;
    errorSummary.hidden = true;
    confirmation.hidden = false;

    if (confirmationName) {
      confirmationName.textContent = state.applicant.firstName || 'there';
    }
    if (confirmationRef) {
      confirmationRef.textContent = state.reference || reference;
    }

    if (confirmationSummary) {
      confirmationSummary.textContent = '';
      reviewSections().forEach(function (section) {
        confirmationSummary.appendChild(buildReviewSection(section, false, 'confirm'));
      });
    }

    document.title = 'Application submitted – Cedar Community Services';

    var heading = document.getElementById('confirmation-heading');
    if (heading) {
      heading.focus({ preventScroll: true });
      scrollToElement(heading);
    }
  }

  function handleSubmit() {
    collectState();

    var errors = validateStep(currentStep);
    if (errors.length) {
      renderErrors(errors, { focusSummary: true, step: currentStep });
      return;
    }

    clearErrors();
    errorSummary.hidden = true;
    errorSummaryList.textContent = '';
    shownErrorsStep = 0;

    if (currentStep < STEP_COUNT) {
      goToStep(currentStep + 1);
      return;
    }

    reference = createReference();
    state.reference = reference;
    state.submitted = true;

    if (canStore) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (error) {
        // The confirmation still works; progress just cannot be restored.
      }
    }

    showConfirmation();
  }

  function startNewApplication(message) {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      // Ignore: nothing stored to remove.
    }

    submitted = false;
    reference = '';
    dirty = false;
    state = emptyState();
    form.reset();
    clearErrors();
    errorSummary.hidden = true;
    errorSummaryList.textContent = '';
    shownErrorsStep = 0;
    confirmation.hidden = true;
    if (confirmationSummary) {
      confirmationSummary.textContent = '';
    }
    draftNotice.hidden = true;
    form.hidden = false;
    progressWrap.hidden = false;

    membersEl.textContent = '';
    memberSeq = 1;

    applyState();
    goToStep(1, { focus: true });
    announceStatus(message || 'Starting a new application.');
  }

  function updateDraftNoticeText() {
    if (!draftNoticeText) {
      return;
    }
    draftNoticeText.textContent =
      'We restored your saved answers from an earlier visit. You are on step ' +
      currentStep + ' of ' + STEP_COUNT + ': ' + STEP_TITLES[currentStep - 1] + '.';
  }

  function restore(draft) {
    state = normalizeState(draft);
    if (state.submitted && !state.reference) {
      state.submitted = false;
    }
    applyState();

    if (state.submitted && state.reference) {
      reference = state.reference;
      showConfirmation();
      return;
    }

    goToStep(state.step, { focus: false });

    if (hasAnyAnswer(state)) {
      draftNotice.hidden = false;
      updateDraftNoticeText();
      dirty = true;
    }
  }

  /* ---------------------------------------------------------------------
     Events
     --------------------------------------------------------------------- */

  function handleActivity(event) {
    var target = event.target;
    if (!target || !target.closest || !target.closest('#application-form')) {
      return;
    }

    collectState();
    refreshConditionals({ announce: true });

    if (target.matches('input[type="checkbox"], select, input[type="radio"]')) {
      updateMemberLabels();
    }

    if (shownErrorsStep === currentStep) {
      renderErrors(validateStep(currentStep), { focusSummary: false, step: currentStep });
    }

    scheduleSave();
  }

  function focusFromSummary(link) {
    var id = (link.getAttribute('href') || '').replace(/^#/, '');
    var element = document.getElementById(id);
    if (!element) {
      return;
    }
    element.focus();
    if (element instanceof HTMLInputElement && element.type !== 'checkbox' && element.type !== 'radio') {
      try {
        element.select();
      } catch (error) {
        // Some input types do not support select(); focusing is enough.
      }
    }
  }

  function handleClick(event) {
    var target = event.target;
    if (!target || !target.closest) {
      return;
    }

    var editButton = target.closest('[data-edit-step]');
    if (editButton) {
      goToStep(Number(editButton.dataset.editStep), { focusId: editButton.dataset.editFocus });
      return;
    }

    var summaryLink = target.closest('#error-summary-list a');
    if (summaryLink) {
      event.preventDefault();
      focusFromSummary(summaryLink);
      return;
    }

    var removeButton = target.closest('[data-remove-member]');
    if (removeButton) {
      removeMember(removeButton);
      return;
    }

    if (target.closest('#add-member')) {
      addMember();
      return;
    }

    if (target.closest('#discard-draft')) {
      startNewApplication('Saved answers deleted. Starting a new application.');
      return;
    }

    if (target.closest('#new-application')) {
      startNewApplication('New application started.');
      return;
    }

    var backButton = target.closest('[data-action="back"]');
    if (backButton && currentStep > 1) {
      goToStep(currentStep - 1);
    }
  }

  function init() {
    canStore = testStorage();
    if (!canStore && storageWarning) {
      storageWarning.hidden = false;
    }

    cacheBaseDescribedby();

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      handleSubmit();
    });
    form.addEventListener('input', handleActivity);
    form.addEventListener('change', handleActivity);
    document.addEventListener('click', handleClick);

    window.addEventListener('pagehide', saveDraft);
    window.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') {
        saveDraft();
      }
    });

    var draft = loadDraft();
    if (draft) {
      restore(draft);
    } else {
      state = emptyState();
      applyState();
      goToStep(1, { focus: false });
    }
  }

  init();
})();
