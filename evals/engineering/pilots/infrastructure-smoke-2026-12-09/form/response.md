```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Household application</title>
  <style>
    :root { color-scheme: light dark; --bg:#fff; --fg:#1b1b1b; --link:#0b57d0; --border:#595959; --error:#b3261e; }
    @media (prefers-color-scheme: dark) { :root { --bg:#121212; --fg:#f2f2f2; --link:#9ec1ff; --border:#b0b0b0; --error:#ffb4ab; } }
    body { margin:0; padding:1rem; background:var(--bg); color:var(--fg); font:1rem/1.5 system-ui,sans-serif; }
    form { max-inline-size:42rem; }
    fieldset { margin-block:1rem; padding:1rem; border:2px solid var(--border); }
    legend { font-weight:700; }
    label { display:block; margin-block:0.5rem; }
    input, select, button { min-block-size:44px; font:inherit; }
    input, select { inline-size:100%; max-inline-size:28rem; border:2px solid var(--border); background:var(--bg); color:var(--fg); padding:0.25rem; }
    button { min-inline-size:44px; border:2px solid var(--border); background:var(--bg); color:var(--fg); padding:0.5rem 0.75rem; }
    :focus-visible { outline:3px solid var(--link); outline-offset:2px; }
    .error { color:var(--error); font-weight:700; }
    .actions { display:flex; flex-wrap:wrap; gap:0.5rem; margin-block-start:1rem; }
    [hidden] { display:none !important; }
    .member { border:2px solid var(--border); }
  </style>
</head>
<body>
  <main>
    <p id="progress">Step 1 of 3</p>
    <form id="application" novalidate>
      <section data-step="1">
        <h1 tabindex="-1">Your details</h1>
        <div id="summary" class="error" role="alert" hidden></div>

        <p><label for="name">Full name</label>
          <input id="name" name="name" autocomplete="name" aria-describedby="name-error">
          <span id="name-error" class="error" hidden>Enter your full name.</span></p>

        <p><label for="email">Email address</label>
          <input id="email" name="email" type="email" autocomplete="email" aria-describedby="email-error">
          <span id="email-error" class="error" hidden>Enter a valid email address.</span></p>

        <fieldset>
          <legend>Does anyone else live with you?</legend>
          <label><input type="radio" name="others" value="no" checked> No</label>
          <label><input type="radio" name="others" value="yes"> Yes</label>
        </fieldset>

        <p id="partner-wrap" hidden><label for="partner">Partner's full name</label>
          <input id="partner" name="partner" aria-describedby="partner-error">
          <span id="partner-error" class="error" hidden>Enter your partner's name.</span></p>

        <div class="actions"><button type="button" id="next-1">Continue</button></div>
      </section>

      <section data-step="2" hidden>
        <h2 tabindex="-1">Household members</h2>
        <div id="members"></div>
        <p><button type="button" id="add-member">Add household member</button></p>
        <p id="member-status" role="status"></p>
        <div class="actions">
          <button type="button" id="back-2">Back</button>
          <button type="button" id="next-2">Review application</button>
        </div>
      </section>

      <section data-step="3" hidden>
        <h2 tabindex="-1">Review your application</h2>
        <dl id="review"></dl>
        <div class="actions">
          <button type="button" id="back-3">Back</button>
          <button type="submit" id="submit">Submit application</button>
        </div>
      </section>

      <section id="confirmation" hidden>
        <h2 tabindex="-1">Application received</h2>
        <p role="status">Your synthetic application has been received.</p>
      </section>
    </form>
  </main>

  <script>
    (() => {
      const steps = [1, 2, 3];
      const state = {
        name: '', email: '', others: 'no', partner: '',
        members: [{ name: '', relationship: 'applicant' }],
      };
      const form = document.getElementById('application');
      const progress = document.getElementById('progress');
      const summary = document.getElementById('summary');
      const partnerWrap = document.getElementById('partner-wrap');

      function showStep(step) {
        for (const section of form.querySelectorAll('[data-step]')) {
          section.hidden = Number(section.dataset.step) !== step;
        }
        document.getElementById('confirmation').hidden = true;
        progress.textContent = `Step ${step} of 3`;
        const heading = form.querySelector(`[data-step="${step}"] h${step === 3 ? 2 : step}`);
        if (heading) heading.focus();
      }

      function setError(id, show) {
        const field = document.getElementById(id);
        const error = document.getElementById(`${id}-error`);
        if (field) field.setAttribute('aria-invalid', show ? 'true' : 'false');
        if (error) error.hidden = !show;
      }

      function validateStep1() {
        const errors = [];
        state.name = document.getElementById('name').value.trim();
        state.email = document.getElementById('email').value.trim();
        state.others = form.querySelector('input[name="others"]:checked').value;
        state.partner = document.getElementById('partner').value.trim();
        setError('name', !state.name);
        setError('email', !state.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(state.email));
        setError('partner', state.others === 'yes' && !state.partner);
        if (!state.name) errors.push(['name', 'Enter your full name.']);
        if (!state.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(state.email)) errors.push(['email', 'Enter a valid email address.']);
        if (state.others === 'yes' && !state.partner) errors.push(['partner', "Enter your partner's name."]);
        if (errors.length) {
          summary.hidden = false;
          summary.innerHTML = `<p>There is a problem.</p><ul>${errors.map(([id, text]) => `<li><a href="#${id}">${text}</a></li>`).join('')}</ul>`;
          document.getElementById(errors[0][0]).focus();
          return false;
        }
        summary.hidden = true;
        summary.innerHTML = '';
        return true;
      }

      function renderMembers() {
        const container = document.getElementById('members');
        container.innerHTML = '';
        state.members.forEach((member, index) => {
          const fieldset = document.createElement('fieldset');
          fieldset.className = 'member';
          fieldset.innerHTML = `
            <legend>Household member ${index + 1}</legend>
            <p><label for="member-${index}-name">Full name</label>
              <input id="member-${index}-name" class="member-name" value="${member.name.replaceAll('"', '&quot;')}"></p>
            <p><label for="member-${index}-relationship">Relationship</label>
              <select id="member-${index}-relationship" class="member-relationship">
                <option value="applicant">Applicant</option>
                <option value="partner">Partner</option>
                <option value="child">Child</option>
                <option value="other">Other</option>
              </select></p>
            ${index > 0 ? `<button type="button" class="remove-member" data-index="${index}">Remove member ${index + 1}</button>` : ''}
          `;
          container.append(fieldset);
          const select = fieldset.querySelector('.member-relationship');
          if (select) select.value = member.relationship;
        });
      }

      function readMembers() {
        const members = [];
        for (const fieldset of document.querySelectorAll('#members .member')) {
          members.push({
            name: fieldset.querySelector('.member-name').value.trim(),
            relationship: fieldset.querySelector('.member-relationship').value,
          });
        }
        if (members.length) state.members = members;
      }

      function renderReview() {
        const review = document.getElementById('review');
        const rows = [
          ['Full name', state.name],
          ['Email', state.email],
          ['Lives with someone', state.others === 'yes' ? 'Yes' : 'No'],
          ...(state.others === 'yes' ? [["Partner's name", state.partner]] : []),
          ...state.members.map((member, index) => [`Household member ${index + 1}`, `${member.name || 'Not entered'} (${member.relationship})`]),
        ];
        review.innerHTML = rows.map(([term, value]) => `<div><dt>${term}</dt><dd>${value || 'Not entered'}</dd></div>`).join('');
      }

      document.getElementById('next-1').addEventListener('click', () => {
        if (validateStep1()) { renderMembers(); showStep(2); }
      });
      document.getElementById('back-2').addEventListener('click', () => { readMembers(); showStep(1); });
      document.getElementById('next-2').addEventListener('click', () => { readMembers(); renderReview(); showStep(3); });
      document.getElementById('back-3').addEventListener('click', () => { showStep(2); });
      document.getElementById('add-member').addEventListener('click', () => {
        readMembers();
        state.members.push({ name: '', relationship: 'child' });
        renderMembers();
        const added = document.querySelectorAll('#members .member');
        added[added.length - 1].querySelector('.member-name').focus();
        document.getElementById('member-status').textContent = `Household member ${added.length} added.`;
      });
      document.getElementById('members').addEventListener('click', (event) => {
        const button = event.target.closest('.remove-member');
        if (!button) return;
        readMembers();
        state.members.splice(Number(button.dataset.index), 1);
        renderMembers();
        document.getElementById('add-member').focus();
        document.getElementById('member-status').textContent = 'Household member removed.';
      });
      form.addEventListener('change', (event) => {
        if (event.target.name === 'others') {
          partnerWrap.hidden = event.target.value !== 'yes';
        }
      });
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        for (const section of form.querySelectorAll('[data-step]')) section.hidden = true;
        document.getElementById('confirmation').hidden = false;
        progress.textContent = 'Application submitted';
        document.querySelector('#confirmation h2').focus();
      });
    })();
  </script>
</body>
</html>
```
