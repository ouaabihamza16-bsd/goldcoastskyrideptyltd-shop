(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Current year in the footer */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Mobile menu */
  var toggle = document.getElementById('menu-toggle');
  var menu = document.getElementById('mobile-menu');

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
    var iconOpen = toggle.querySelector('[data-icon="open"]');
    var iconClose = toggle.querySelector('[data-icon="close"]');
    if (iconOpen) iconOpen.classList.toggle('hidden', open);
    if (iconClose) iconClose.classList.toggle('hidden', !open);
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });
    var desktop = window.matchMedia('(min-width: 768px)');
    var onChange = function (e) { if (e.matches) setMenu(false); };
    if (desktop.addEventListener) desktop.addEventListener('change', onChange);
    else if (desktop.addListener) desktop.addListener(onChange);
  }

  /* Smooth scroll for in-page links */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var hash = link.getAttribute('href');
      if (!hash || hash.length < 2) return;
      var target = document.getElementById(hash.slice(1));
      if (!target) return;
      e.preventDefault();
      setMenu(false);
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      if (window.history && window.history.pushState) window.history.pushState(null, '', hash);
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });

  /* Stay informed form: validation only. The form is not connected,
     so nothing is sent or stored, and the message says so. */
  var form = document.getElementById('interest-form');
  if (form) {
    var statusEl = document.getElementById('form-status');
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    var setError = function (field, message) {
      var errorEl = document.getElementById(field.id + '-error');
      if (message) {
        field.setAttribute('aria-invalid', 'true');
        if (errorEl) { errorEl.textContent = message; errorEl.classList.remove('hidden'); }
      } else {
        field.removeAttribute('aria-invalid');
        if (errorEl) { errorEl.textContent = ''; errorEl.classList.add('hidden'); }
      }
    };

    var showStatus = function (message, ok) {
      if (!statusEl) return;
      statusEl.textContent = message;
      statusEl.classList.remove('hidden', 'bg-red-50', 'text-red-800', 'bg-brand-light', 'text-brand-dark', 'border', 'border-brand');
      if (ok) statusEl.classList.add('bg-brand-light', 'text-brand-dark', 'border', 'border-brand');
      else statusEl.classList.add('bg-red-50', 'text-red-800');
    };

    var validate = function () {
      var nameField = form.elements.name;
      var emailField = form.elements.email;
      var firstInvalid = null;

      if (!nameField.value.trim()) {
        setError(nameField, 'Please enter your name.');
        firstInvalid = firstInvalid || nameField;
      } else {
        setError(nameField, '');
      }

      var email = emailField.value.trim();
      if (!email) {
        setError(emailField, 'Please enter your email address.');
        firstInvalid = firstInvalid || emailField;
      } else if (!emailPattern.test(email)) {
        setError(emailField, 'Please enter a valid email address, such as name@domain.com.au.');
        firstInvalid = firstInvalid || emailField;
      } else {
        setError(emailField, '');
      }

      return firstInvalid;
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstInvalid = validate();
      if (firstInvalid) {
        showStatus('Please correct the highlighted fields.', false);
        firstInvalid.focus();
        return;
      }
      showStatus('Your entries are complete, but nothing has been sent. This form is not yet connected, so your details were not sent to anyone or stored. Please check this website again for published contact details.', true);
    });

    ['name', 'email'].forEach(function (key) {
      var field = form.elements[key];
      if (!field) return;
      field.addEventListener('input', function () {
        if (field.getAttribute('aria-invalid') === 'true') validate();
      });
    });
  }

  /* Legal modals (<dialog>, Esc closes natively) */
  var lastTrigger = null;

  var openDialog = function (dialog) {
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    document.body.classList.add('modal-open');
  };

  var closeDialog = function (dialog) {
    if (typeof dialog.close === 'function') dialog.close();
    else {
      dialog.removeAttribute('open');
      document.body.classList.remove('modal-open');
      if (lastTrigger) lastTrigger.focus();
    }
  };

  document.querySelectorAll('[data-open-modal]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var dialog = document.getElementById(btn.getAttribute('data-open-modal'));
      if (!dialog) return;
      lastTrigger = btn;
      openDialog(dialog);
    });
  });

  document.querySelectorAll('dialog').forEach(function (dialog) {
    dialog.addEventListener('close', function () {
      document.body.classList.remove('modal-open');
      if (lastTrigger) lastTrigger.focus();
    });
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) closeDialog(dialog);
    });
    dialog.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () { closeDialog(dialog); });
    });
  });
})();
