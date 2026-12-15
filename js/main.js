/* ==========================================================================
   Marlowby: main.js
   Shared behavior on every page: loading screen, mobile menu, header search,
   accessible form validation, the curved scroll reveal, looping
   delivery trucks, the Pause motion switch, scroll reveals and tilts. Plain JavaScript, no libraries.
   ========================================================================== */
(function () {
  'use strict';

  // Keep view choices with this history entry only, including on local file URLs.
  window.rememberView = function (changes, clearFragment) {
    const state = Object.assign({}, history.state, changes);
    try {
      if (clearFragment) history.replaceState(state, '', location.href.split('#')[0]);
      else history.replaceState(state, '');
    } catch { /* Embedded previews may prohibit history changes. */ }
  };

  /* ---------- 0. Loading screen (first page of a visit only) ---------- */
  var loader = document.getElementById('site-loader');
  var quickMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (loader && window.getComputedStyle(loader).display !== 'none') {
    var finishLoading = function () {
      if (loader.classList.contains('is-done')) { return; }
      loader.classList.add('is-done');
      try { window.sessionStorage.setItem('mb-loaded', '1'); } catch (err) { /* storage can be blocked */ }
      document.removeEventListener('keydown', finishLoading);
      window.setTimeout(function () {
        loader.remove();
        document.dispatchEvent(new CustomEvent('marlowby:loaded'));
      }, 520);
    };
    window.setTimeout(finishLoading, quickMotion ? 0 : 600);
    loader.addEventListener('click', finishLoading);
    document.addEventListener('keydown', finishLoading);
  } else if (loader) {
    loader.remove();
  }

  /* ---------- 1. Mobile menu ---------- */
  var menuBtn = document.querySelector('.menu-toggle');
  var nav = document.getElementById('primary-nav');

  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    menuBtn.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      const opening = menuBtn.getAttribute('aria-expanded') !== 'true';
      if (opening && searchPanel && !searchPanel.hidden) setSearch(false);
      setMenu(opening);
      if (opening) nav.querySelector('a')?.focus({preventScroll:true});
    });
    // Close after choosing a link (matters for in-page links like "How it works")
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { setMenu(false); }
    });
  }

  /* ---------- 2. Header search panel ---------- */
  var searchBtn = document.querySelector('.search-toggle');
  var searchPanel = document.getElementById('site-search');

  function setSearch(open) {
    searchBtn.setAttribute('aria-expanded', String(open));
    searchPanel.hidden = !open;
    if (open) { searchPanel.querySelector('input').focus(); }
  }

  if (searchBtn && searchPanel) {
    searchBtn.addEventListener('click', function () {
      if (nav && nav.classList.contains('is-open')) setMenu(false);
      setSearch(searchPanel.hidden);
    });
  }

  function closePanels(event) {
    if (nav?.classList.contains('is-open') && !nav.contains(event.target) && !menuBtn.contains(event.target)) setMenu(false);
    if (searchPanel && !searchPanel.hidden && !searchPanel.contains(event.target) && !searchBtn.contains(event.target)) setSearch(false);
  }
  document.addEventListener('pointerdown', closePanels);
  document.addEventListener('focusin', closePanels);

  // Escape closes whichever panel is open and returns focus to its button
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') { return; }
    if (nav && nav.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
    if (searchPanel && !searchPanel.hidden) { setSearch(false); searchBtn.focus(); }
  });

  /* ---------- 3. Form validation ----------
     Errors are written next to each field, linked with aria-describedby,
     and the field is marked aria-invalid so screen readers announce it. */
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var ZIP = /^\d{5}(-\d{4})?$/;

  function labelFor(el) {
    var label = document.querySelector('label[for="' + el.id + '"]');
    if (!label) { return 'this field'; }
    var hint = label.querySelector('.hint');
    var text = label.textContent;
    if (hint) { text = text.replace(hint.textContent, ''); }
    // Lowercase for the sentence "Enter first name", but keep acronyms like ZIP
    return text.trim().split(/\s+/).map(function (w) {
      return w.length > 1 && w === w.toUpperCase() ? w : w.toLowerCase();
    }).join(' ');
  }

  function errorFor(el) {
    var value = el.value.trim();
    if (el.type === 'checkbox') {
      return el.required && !el.checked ? (el.dataset.msg || 'Check this box to continue') : '';
    }
    if (el.required && !value) {
      return el.dataset.msg || 'Enter ' + labelFor(el);
    }
    if (value && el.type === 'email' && !EMAIL.test(value)) {
      return 'Enter an email address like name@example.com';
    }
    if (value && el.dataset.pattern === 'zip' && !ZIP.test(value)) {
      return 'Enter a 5-digit ZIP code, like 70116';
    }
    if (value && el.dataset.min && value.length < +el.dataset.min) {
      return 'Use at least ' + el.dataset.min + ' characters';
    }
    if (el.dataset.match) {
      var other = document.getElementById(el.dataset.match);
      if (value && other && other.value !== el.value) { return "Passwords don't match"; }
    }
    return '';
  }

  function validateField(el) {
    var message = errorFor(el);
    var slot = document.getElementById(el.id + '-error');
    if (slot) { slot.textContent = message; }
    if (message) { el.setAttribute('aria-invalid', 'true'); } else { el.removeAttribute('aria-invalid'); }
    return message;
  }

  function fieldsIn(scope) {
    return Array.prototype.slice.call(scope.querySelectorAll('input, select, textarea'))
      .filter(function (el) { return el.id && el.type !== 'radio' && el.type !== 'search'; });
  }

  // Re-check a field as the person fixes it, but only once it has shown an error
  document.addEventListener('input', function (e) {
    if (e.target.getAttribute && e.target.getAttribute('aria-invalid') === 'true') { validateField(e.target); }
  });
  document.addEventListener('change', function (e) {
    if (e.target.getAttribute && e.target.getAttribute('aria-invalid') === 'true') { validateField(e.target); }
  });

  // Simple forms (newsletter, nominate, contact)
  Array.prototype.forEach.call(document.querySelectorAll('form.js-validate'), function (form) {
    var status = form.querySelector('.form-status');
    form.addEventListener('submit', function (e) {
      e.preventDefault();               // demo site: nothing is sent anywhere
      var firstBad = null;
      fieldsIn(form).forEach(function (el) {
        if (validateField(el) && !firstBad) { firstBad = el; }
      });
      if (firstBad) {
        if (status) { status.textContent = ''; }
        firstBad.focus();
        return;
      }
      form.reset();
      if (status) { status.textContent = status.dataset.success; }
    });
  });

  /* ---------- 4. Curved scroll reveal ----------
     Sets --p (0 to 1) on each .curve section as it scrolls into view;
     styles.css turns that into a rising, widening dome of color. */
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var curves = document.querySelectorAll('.curve');
  var canMask = window.CSS && CSS.supports &&
    (CSS.supports('mask-image', 'linear-gradient(#000, #000)') || CSS.supports('-webkit-mask-image', 'linear-gradient(#000, #000)'));

  if (curves.length && canMask && !reduceMotion) {
    document.documentElement.classList.add('has-curves');
    var queued = false;
    var updateCurves = function () {
      queued = false;
      var vh = window.innerHeight;
      var atBottom = window.scrollY + vh >= document.documentElement.scrollHeight - 2;
      Array.prototype.forEach.call(curves, function (el) {
        var top = el.getBoundingClientRect().top;
        var p = atBottom ? 1 : Math.max(0, Math.min(1, (vh - top) / (vh * 0.65)));
        el.style.setProperty('--p', p.toFixed(3));
      });
    };
    var queueCurves = function () {
      if (!queued) { queued = true; window.requestAnimationFrame(updateCurves); }
    };
    window.addEventListener('scroll', queueCurves, { passive: true });
    window.addEventListener('resize', queueCurves);
    updateCurves();
  }

  /* ---------- 5. Delivery truck scenes ----------
     Each truck drives in once when it scrolls into view; a button replays it. */
  /* The road, wheels and scenery share one speed so the truck looks
     connected to the ground: wheels turn exactly one circumference for
     each stretch of road that passes under them. */
  var ROAD = 56 / 0.45;                     // px per second (road dash loop)
  function syncTruck(scene) {
    var svg = scene.querySelector('.ts-truck svg');
    if (!svg || !svg.clientWidth) { return; }
    var r = svg.clientWidth * 24 / 312, period = (2 * Math.PI * r) / ROAD;
    Array.prototype.forEach.call(scene.querySelectorAll('.ts-wheel'), function (w) {
      w.style.animationDuration = period.toFixed(2) + 's';
    });
    scene.style.setProperty('--treads', (0.45 * 18 / 56).toFixed(3) + 's');
  }
  function syncAllTrucks() { Array.prototype.forEach.call(document.querySelectorAll('.truck-scene'), syncTruck); }
  syncAllTrucks();
  window.addEventListener('resize', syncAllTrucks);

  function playTruck(scene) {
    if (!scene) { return; }
    syncTruck(scene);
    scene.classList.remove('is-playing');
    void scene.offsetWidth;                 // restart the CSS animation
    scene.classList.add('is-playing');
  }
  var trucks = document.querySelectorAll('.truck-scene:not([data-manual])');
  if ('IntersectionObserver' in window) {
    var truckWatch = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { playTruck(entry.target); truckWatch.unobserve(entry.target); }
      });
    }, { threshold: 0.5 });
    Array.prototype.forEach.call(trucks, function (t) { truckWatch.observe(t); });
  } else {
    Array.prototype.forEach.call(trucks, playTruck);
  }
  // Trucks loop; each scene has its own pause button
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-truck-toggle]');
    if (!btn) { return; }
    var scene = document.getElementById(btn.getAttribute('data-truck-toggle'));
    var paused = !scene.classList.contains('is-paused');
    scene.classList.toggle('is-paused', paused);
    btn.setAttribute('aria-pressed', String(paused));
    btn.textContent = paused ? 'Play' : 'Pause';
  });

  /* ---------- 6. Site-wide "Pause motion" switch (WCAG 2.2.2) ---------- */
  var root = document.documentElement;
  var still = false;
  try { still = window.localStorage.getItem('mb-still') === '1'; } catch (err) { /* storage may be blocked */ }
  function setStill(on) {
    still = on;
    root.classList.toggle('is-still', on);
    try { window.localStorage.setItem('mb-still', on ? '1' : '0'); } catch (err) { /* ignore */ }
    if (motionBtn) {
      motionBtn.setAttribute('aria-pressed', String(on));
      motionBtn.lastChild.textContent = on ? 'Play motion' : 'Pause motion';
      motionBtn.querySelector('use').setAttribute('href', on ? '#i-play' : '#i-pause');
    }
    document.dispatchEvent(new CustomEvent('marlowby:motion', { detail: { still: on } }));
  }
  var motionBtn = null;
  if (!reduceMotion) {
    motionBtn = document.createElement('button');
    motionBtn.type = 'button';
    motionBtn.className = 'motion-toggle';
    motionBtn.innerHTML = '<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-pause"></use></svg><span>Pause motion</span>';
    motionBtn.addEventListener('click', function () { setStill(!still); });
    var footer = document.querySelector('.footer-brand')
    if (footer && !document.querySelector('.bb-box')) footer.appendChild(motionBtn);
  }
  setStill(still);

  // Shared with subscribe.js
    /* ---------- 8. Demo accounts (this tab's session only) ----------
     Accounts and the session token live in sessionStorage, so they vanish
     when the browser session ends. Passwords are never stored: only a
     salted SHA-256 hash. Nothing is ever sent to a server. */
  var Account = {
    all: function () { try { return JSON.parse(sessionStorage.getItem('mb-accounts') || '{}'); } catch (e) { return {}; } },
    saveAll: function (list) { try { sessionStorage.setItem('mb-accounts', JSON.stringify(list)); } catch (e) { /* storage off */ } },
    session: function () { try { return JSON.parse(sessionStorage.getItem('mb-session') || 'null'); } catch (e) { return null; } },
    current: function () {
      var s = Account.session();
      if (!s) { return null; }
      var a = Account.all()[s.email];
      return a ? Object.assign({ token: s.token }, a) : null;
    },
    update: function (fields) {
      var s = Account.session(), list = Account.all();
      if (!s || !list[s.email]) { return; }
      Object.keys(fields).forEach(function (k) { list[s.email][k] = fields[k]; });
      Account.saveAll(list);
    }
  };
  function paintAccountLink() {
    var a = Account.current();
    Array.prototype.forEach.call(document.querySelectorAll('.account-link'), function (link) {
      link.classList.toggle('is-signed-in', !!a);
      link.setAttribute('aria-label', a ? 'Your account, signed in as ' + a.name : 'Log in or sign up');
      link.querySelector('.account-initial').textContent = a ? a.name.charAt(0).toUpperCase() : '';
    });
  }
  paintAccountLink();
  document.addEventListener('marlowby:account', paintAccountLink);

window.Marlowby = { account: Account, validateField: validateField, fieldsIn: fieldsIn, labelFor: labelFor, playTruck: playTruck,
    isStill: function () { return still; } };
})();
