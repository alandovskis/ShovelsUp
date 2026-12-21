// IMP-REQ-009-07: wires the Confirm/Reject buttons on the review-queue
// page to the JSON routes, and shows the stale-conflict banner on a 409
// (or the save-error banner on any other failure) without a full page reload.
// Reject can't be undone, so its button first opens the design system's
// confirm question in place of the form. Escape and the safe answer close it.
//
// Known limitation (inherited, not introduced here): `middleware::admin_auth`
// returns 403 with no `WWW-Authenticate` challenge, so browsers never show
// a native Basic Auth login prompt for this page — it was originally built
// for programmatic clients (curl/k6), not interactive browser sessions.
// These fetch() calls rely on the browser already holding credentials for
// this origin (e.g. injected by a reverse proxy or browser extension);
// there is no in-app login flow. See docs/runbooks/review_queue.md.
const PROJECT_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

document.addEventListener('DOMContentLoaded', () => {
  const section = document.querySelector('.review-queue');
  if (!section) {
    return;
  }
  const staleBanner = document.getElementById('stale-conflict-banner');
  const saveErrorBanner = document.getElementById('save-error-banner');
  const labels = { confirm: section.dataset.confirmLabel, reject: section.dataset.rejectLabel };

  document.querySelectorAll('.candidate-actions').forEach((form) => {
    const item = form.closest('.review-candidate');
    const candidateId = form.dataset.candidateId;
    const version = parseInt(form.dataset.version, 10);
    const input = form.querySelector('.candidate-project-id');
    const error = form.querySelector('.form-field__error');
    const askButton = form.querySelector('[data-ask="reject"]');
    const question = item.querySelector('.confirm');
    const keepButton = question.querySelector('[data-answer="no"]');

    const setProjectIdError = (message) => {
      error.textContent = message;
      if (message) {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', error.id);
      } else {
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
      }
    };

    const closeQuestion = () => {
      question.hidden = true;
      form.hidden = false;
      askButton.focus();
    };

    input.addEventListener('input', () => setProjectIdError(''));
    // The buttons are not submit buttons; Enter in the field means Confirm.
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      form.querySelector('[data-action="confirm"]').click();
    });

    askButton.addEventListener('click', () => {
      form.hidden = true;
      question.hidden = false;
      keepButton.focus();
    });
    keepButton.addEventListener('click', closeQuestion);
    question.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !keepButton.disabled) {
        event.stopPropagation();
        closeQuestion();
      }
    });

    const send = async (button) => {
      const action = button.dataset.action;
      const body = { version };
      if (action === 'confirm') {
        body.project_id = input.value.trim();
        if (!PROJECT_ID.test(body.project_id)) {
          setProjectIdError(section.dataset.projectIdError);
          input.focus();
          return;
        }
      }

      staleBanner.hidden = true;
      saveErrorBanner.hidden = true;
      const buttons = item.querySelectorAll('button');
      buttons.forEach((b) => { b.disabled = true; });
      button.textContent = `${labels[action]}…`;

      let status = 0;
      try {
        const response = await fetch(`/admin/review_candidates/${candidateId}/${action}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        status = response.ok ? 200 : response.status;
      } catch (err) {
        // The request never got an answer: reported as a save error below.
      }

      if (status === 200) {
        // This candidate has left the current tab (open -> confirmed/rejected),
        // so take it off the list rather than reload the page. Focus was inside
        // it, so it moves to the heading.
        const list = item.parentElement;
        item.remove();
        if (!list.children.length) {
          list.remove();
          document.getElementById('review-queue-empty').hidden = false;
        }
        document.getElementById('review-queue-heading').focus();
        return;
      }

      buttons.forEach((b) => { b.disabled = false; });
      button.textContent = labels[action];
      if (action === 'reject') {
        closeQuestion();
      } else {
        button.focus();
      }
      (status === 409 ? staleBanner : saveErrorBanner).hidden = false;
    };

    item.querySelectorAll('button[data-action]').forEach((button) => {
      button.addEventListener('click', () => send(button));
    });
  });
});
