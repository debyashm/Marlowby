/* ==========================================================================
   Marlowby: account.js
   A demo login and sign-up. Accounts and the session token live in this
   tab's sessionStorage only, so when the session ends (the tab closes)
   the account is gone. Passwords are stored only as a salted SHA-256 hash.
   Nothing is sent to a server.
   ========================================================================== */
(function () {
  'use strict';

  var M = window.Marlowby, A = M.account;
  var $ = function (id) { return document.getElementById(id); };
  var forms = $('account-forms'), dash = $('account-dash');

  /* ---------- Helpers ---------- */
  function randomHex(bytes) {
    var a = new Uint8Array(bytes);
    window.crypto.getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  function hash(password, salt) {
    var text = salt + ':' + password;
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      });
    }
    // Fallback for pages opened without a secure context: a simple FNV-1a digest
    var h = 2166136261;
    for (var i = 0; i < text.length; i += 1) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return Promise.resolve('fnv' + h.toString(16));
  }
  function startSession(email) {
    try { sessionStorage.setItem('mb-session', JSON.stringify({ token: 'mb_' + randomHex(16), email: email })); } catch (e) { /* storage off */ }
    document.dispatchEvent(new CustomEvent('marlowby:account'));
  }
  function endSession() {
    try { sessionStorage.removeItem('mb-session'); } catch (e) { /* storage off */ }
    document.dispatchEvent(new CustomEvent('marlowby:account'));
  }
  function checkForm(form) {
    var firstBad = null;
    M.fieldsIn(form).forEach(function (el) { if (M.validateField(el) && !firstBad) { firstBad = el; } });
    return firstBad;
  }
  function setStatus(id, text) { $(id).textContent = text; }

  /* ---------- Tabs (arrow keys move between them) ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.account-tab'));
  var ink = document.querySelector('.account-tabs__ink');
  function moveInk(tab) {
    ink.style.width = tab.offsetWidth + 'px';
    ink.style.transform = 'translateX(' + tab.offsetLeft + 'px)';
  }
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $(t.getAttribute('aria-controls')).hidden = !on;
    });
    moveInk(tab);
    if (focus) { tab.focus(); }
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') { next = tabs[(i + 1) % tabs.length]; }
      if (e.key === 'ArrowLeft') { next = tabs[(i - 1 + tabs.length) % tabs.length]; }
      if (e.key === 'Home') { next = tabs[0]; }
      if (e.key === 'End') { next = tabs[tabs.length - 1]; }
      if (next) { e.preventDefault(); selectTab(next, true); }
    });
  });
  window.addEventListener('resize', function () { moveInk(tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0]); });
  if (location.hash === '#login') { selectTab(tabs[1]); } else { selectTab(tabs[0]); }

  /* ---------- Show / hide password ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.pw-toggle'), function (btn) {
    btn.addEventListener('click', function () {
      var input = $(btn.getAttribute('aria-controls')), show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.setAttribute('aria-pressed', String(show));
      btn.querySelector('span').textContent = show ? 'Hide' : 'Show';
    });
  });

  /* ---------- Password strength meter ---------- */
  var meterBars = document.querySelectorAll('.pw-meter i'), meterText = $('pw-meter-text');
  var LEVELS = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  $('su-pass').addEventListener('input', function () {
    var v = this.value, score = 0;
    if (v.length >= 8) { score++; }
    if (v.length >= 12) { score++; }
    if (/[A-Z]/.test(v) && /[a-z]/.test(v)) { score++; }
    if (/\d/.test(v) && /[^A-Za-z0-9]/.test(v)) { score++; }
    if (v && !score) { score = 1; }
    Array.prototype.forEach.call(meterBars, function (bar, i) { bar.classList.toggle('is-on', i < score); });
    document.querySelector('.pw-meter').dataset.score = score;
    meterText.textContent = v ? 'Password strength: ' + LEVELS[score] : '';
  });

  /* ---------- Sign up ---------- */
  $('signup-form').addEventListener('submit', function (e) {
    e.preventDefault();
    setStatus('signup-status', '');
    var bad = checkForm(this);
    if (bad) { bad.focus(); return; }
    var name = $('su-name').value.trim(), email = $('su-email').value.trim().toLowerCase();
    var list = A.all();
    if (list[email]) {
      setStatus('signup-status', 'An account with that email already exists in this session. Log in instead.');
      $('su-email').focus();
      return;
    }
    var salt = randomHex(8);
    hash($('su-pass').value, salt).then(function (h) {
      list[email] = { name: name, email: email, salt: salt, hash: h, since: new Date().toISOString(), plan: '' };
      A.saveAll(list);
      startSession(email);
      e.target.reset();
      showDash(true, 'Account created. Welcome to Marlowby!');
    });
  });

  /* ---------- Log in ---------- */
  $('login-form').addEventListener('submit', function (e) {
    e.preventDefault();
    setStatus('login-status', '');
    var bad = checkForm(this);
    if (bad) { bad.focus(); return; }
    var email = $('li-email').value.trim().toLowerCase(), acct = A.all()[email];
    var fail = function () {
      setStatus('login-status', "That email and password don't match an account in this session. Demo accounts disappear when the session ends, so you may need to create a new one.");
      $('li-pass').value = '';
      $('li-email').focus();
    };
    if (!acct) { fail(); return; }
    hash($('li-pass').value, acct.salt).then(function (h) {
      if (h !== acct.hash) { fail(); return; }
      startSession(email);
      e.target.reset();
      showDash(true, 'Logged in.');
    });
  });

  /* ---------- Dashboard ---------- */
  function fill(a) {
    var since = new Date(a.since);
    var values = {
      name: a.name, email: a.email, token: a.token.slice(0, 11) + '…' + a.token.slice(-4),
      plan: a.plan || 'No plan yet',
      since: since.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };
    Array.prototype.forEach.call(document.querySelectorAll('[data-acct]'), function (el) {
      el.textContent = values[el.dataset.acct];
    });
    document.querySelector('.acct-plan-link').hidden = !!a.plan;
  }
  function showDash(focus, message) {
    var a = A.current();
    forms.hidden = !!a;
    dash.hidden = !a;
    if (!a) { return; }
    fill(a);
    setStatus('dash-status', message || '');
    dash.classList.remove('is-in');
    void dash.offsetWidth;
    dash.classList.add('is-in');
    if (focus) {
      $('dash-title').focus();
      if (window.Celebrate && message && message.indexOf('created') > -1) {
        var r = dash.getBoundingClientRect();
        window.Celebrate.confetti({ x: r.left + r.width / 2, y: r.top + 60, count: 110, cannons: false });
      }
    }
  }
  $('logout-btn').addEventListener('click', function () {
    endSession();
    showDash(false);
    selectTab(tabs[1]);
    setStatus('login-status', '');
    $('li-email').focus();
  });
  $('delete-btn').addEventListener('click', function () {
    var a = A.current();
    if (!a) { return; }
    var list = A.all();
    delete list[a.email];
    A.saveAll(list);
    endSession();
    showDash(false);
    selectTab(tabs[0]);
    $('su-name').focus();
  });

  showDash(false);
})();
