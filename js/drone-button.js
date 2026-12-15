/* ==========================================================================
   Marlowby: drone-button.js
   A submit button where a delivery drone picks up the order and flies it
   away while the label steps through progress messages. Inspired by
   Nikolay Talanov's "Drone Delivery Submit CSS Animation" on CodePen.

   Usage: DroneButton.play(button) returns a Promise that resolves when
   the animation ends. The motion itself lives in styles.css; this file
   only steps the classes and labels.
   Markup: <button class="drone-btn" data-steps="Step one|Step two|Done">
   ========================================================================== */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var STEP_TIMES = [0, 900, 1800, 2700];   // ms; the last step is the finished state
  var TOTAL = 3300;

  function liveRegion(btn) {
    var id = btn.id ? btn.id + '-status' : '';
    var el = id && document.getElementById(id);
    if (!el) {
      el = document.createElement('span');
      el.className = 'sr-only';
      el.setAttribute('role', 'status');
      if (id) { el.id = id; }
      btn.insertAdjacentElement('afterend', el);
    }
    return el;
  }

  function play(btn) {
    if (btn.getAttribute('aria-disabled') === 'true') { return Promise.resolve(false); }
    var label = btn.querySelector('.drone-btn__label');
    var steps = (btn.dataset.steps || 'Sending…|Done').split('|');
    var status = liveRegion(btn);
    btn.dataset.original = btn.dataset.original || label.textContent;
    btn.setAttribute('aria-disabled', 'true');

    if (reduced.matches) {
      label.textContent = steps[steps.length - 1];
      btn.classList.add('is-done');
      status.textContent = steps[steps.length - 1];
      return new Promise(function (resolve) { window.setTimeout(function () { resolve(true); }, 500); });
    }

    btn.classList.add('is-running');
    return new Promise(function (resolve) {
      steps.forEach(function (text, i) {
        var at = STEP_TIMES[Math.min(i, STEP_TIMES.length - 1)];
        if (i === steps.length - 1) { at = STEP_TIMES[STEP_TIMES.length - 1]; }
        window.setTimeout(function () {
          label.classList.remove('is-swap');
          void label.offsetWidth;              // restart the label fade
          label.classList.add('is-swap');
          label.textContent = text;
          if (i === steps.length - 1) {
            btn.classList.add('is-done');
            status.textContent = text;
          }
        }, at);
      });
      window.setTimeout(function () { resolve(true); }, TOTAL);
    });
  }

  function reset(btn) {
    btn.classList.remove('is-running', 'is-done');
    btn.removeAttribute('aria-disabled');
    var label = btn.querySelector('.drone-btn__label');
    if (btn.dataset.original) { label.textContent = btn.dataset.original; }
  }

  window.DroneButton = { play: play, reset: reset };
})();
