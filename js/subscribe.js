/* ==========================================================================
   Marlowby: subscribe.js
   Three-step sign-up: plan, details, review. Keeps the order summary in
   sync, validates each step and shows an accessible error summary.
   Without JavaScript the form still shows every field on one page.
   ========================================================================== */
(function () {
  'use strict';

  var form = document.getElementById('signup-form');
  if (!form || !window.Marlowby) { return; }

  var M = window.Marlowby;
  var panels = form.querySelectorAll('.step-panel');
  var progress = document.querySelectorAll('[data-progress]');
  var summaryBox = document.getElementById('error-summary');
  var giftBox = document.getElementById('gift');
  var giftFields = document.getElementById('gift-fields');
  var recipient = document.getElementById('recipient');
  var current = 1;

  /* ---------- Pre-fill from links like subscribe.html?plan=annual&gift=yes ---------- */
  var params = new URLSearchParams(window.location.search);
  var wanted = params.get('plan');
  if (wanted) {
    var radio = form.querySelector('input[name="plan"][value="' + CSS.escape(wanted) + '"]');
    if (radio) { radio.checked = true; }
  }
  if (params.get('gift') === 'yes') { giftBox.checked = true; }

  /* ---------- Order summary ---------- */
  function selectedPlan() {
    return form.querySelector('input[name="plan"]:checked');
  }

  function quote(plan) {
    const d = plan.dataset;
    const count = d.total / d.per;
    const gift = giftBox.checked;
    const total = Number(gift && d.giftTotal || d.total);
    return {
      count, total, per: total / count,
      name: gift ? count + (count === 1 ? ' box' : ' boxes') : d.name,
      billing: gift ? '$' + total + ' once, no renewal' : d.billed
    };
  }

  function preview() {
    setText('#gift-to', 'For ' + (recipient.value.trim() || 'your recipient'));
    setText('#gift-message', document.getElementById('note').value.trim() || 'Your optional note will appear here.');
    setText('#gift-from', 'From ' + (document.getElementById('first-name').value.trim() || 'you'));
  }
  form.addEventListener('input', preview);

  function updateSummary() {
    var plan = selectedPlan();
    if (!plan) { return; }
    const d = quote(plan);
    syncRibbon();
    const title = d.name;
    document.querySelectorAll('.order-plan').forEach(function(label){
      if(label.textContent!==title){
        label.textContent=title;
        if(!M.isStill()&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
          label.closest('.order-sticker').animate([{opacity:0,translate:'12px -18px'},{opacity:1,translate:'0 0'}],{duration:320,easing:'ease-out'})
        }
      }
    });
    setText('[data-sum="plan"]', title + (giftBox.checked ? ' (gift)' : ''));
    setText('[data-sum="per"]', '$' + d.per);
    setText('[data-sum="billed"]', d.billing);
    const months = giftBox.checked ? d.count : 12;
    const saved = (Number(document.getElementById('plan-monthly').dataset.per) - Number(d.per)) * months;
    setText('[data-sum="savings"]', saved > 0 ? 'Save $' + saved + ' over ' + months + ' boxes compared with monthly billing.' : '');
    form.querySelectorAll('input[name="plan"]').forEach(option => {
      const row = option.closest('label');
      const price = quote(option);
      row.querySelector('.opt-title').textContent = price.name;
      row.querySelector('.opt-price').firstChild.nodeValue = '$' + price.per;
      row.querySelector('.opt-sub').textContent = price.billing;
    });
    preview();
    setText('[data-sum="note"]', 'Example first payment of $' + d.total + ' when the New Orleans box ships.');
  }

  function setText(selector, text) {
    var el = document.querySelector(selector);
    if (el) { el.textContent = text; }
  }

  function syncRibbon() {
    var enabled = giftBox.checked;
    document.body.classList.toggle('is-gift', enabled);
    document.querySelectorAll('.gift-holder').forEach(function(slot){
      if (!enabled) { slot.replaceChildren(); return; }
      if (!slot.firstElementChild) {
        var ribbon = document.getElementById('gift-wrap').content.querySelector('.gift-runs');
        slot.appendChild(ribbon.cloneNode(true));
      }
    });
  }
  giftBox.addEventListener('input', syncRibbon);
  window.addEventListener('pageshow', updateGift);
  form.addEventListener('reset',function(){requestAnimationFrame(updateGift)});
  function updateGift() {
    giftFields.hidden = !giftBox.checked;
    recipient.required = giftBox.checked;
    if (!giftBox.checked) { M.validateField(recipient); }
    updateSummary();
  }

  form.addEventListener('change', function (e) {
    if (e.target.name === 'plan') { updateSummary(); }
    if (e.target === giftBox) { updateGift(); }
  });

  /* ---------- Steps ---------- */
  function showStep(n, moveFocus) {
    current = n;
    document.body.classList.toggle('is-review', n===3);
    Array.prototype.forEach.call(panels, function (p) {
      p.hidden = Number(p.dataset.step) !== n;
    });
    Array.prototype.forEach.call(progress, function (li) {
      var step = Number(li.dataset.progress);
      if (step === n) { li.setAttribute('aria-current', 'step'); } else { li.removeAttribute('aria-current'); }
      li.classList.toggle('is-done', step < n);
    });
    if (n === 3) { buildReview(); }
    if (moveFocus) { panels[n - 1].querySelector('legend').focus(); }
  }

  function validateStep(n) {
    var errors = [];
    M.fieldsIn(panels[n - 1]).forEach(function (el) {
      var msg = M.validateField(el);
      if (msg) { errors.push({ el: el, msg: msg }); }
    });
    showErrorSummary(errors);
    return errors.length === 0;
  }

  function showErrorSummary(errors) {
    var list = summaryBox.querySelector('ul');
    list.textContent = '';
    if (!errors.length) { summaryBox.hidden = true; return; }
    errors.forEach(function (err) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + err.el.id;
      a.textContent = err.msg;
      a.addEventListener('click', function (e) { e.preventDefault(); err.el.focus(); });
      li.appendChild(a);
      list.appendChild(li);
    });
    summaryBox.hidden = false;
    summaryBox.focus();
  }

  function buildReview() {
    var plan = selectedPlan();
    var v = function (id) { return document.getElementById(id).value.trim(); };
    var rows = [
      ['Plan', quote(plan).name + ', ' + quote(plan).billing],
      ['Name', v('first-name') + ' ' + v('last-name')],
      ['Email', v('email')],
      ['Ship to', [v('address'), v('address2'), v('city'), v('state') + ' ' + v('zip')].filter(Boolean).join(', ')]
    ];
    if (giftBox.checked) {
      rows.splice(1, 0, ['Gift for', v('recipient')], ['Gift note', v('note') || 'No note']);
    }
    rows.push(['First box', 'New Orleans · Free U.S. shipping'], ['Due today', '$0.00']);
    var list = document.getElementById('review-list');
    list.textContent = '';
    rows.forEach(function (row) {
      var li = document.createElement('li');
      var k = document.createElement('span');
      var val = document.createElement('span');
      k.textContent = row[0];
      val.textContent = row[1];     // textContent: user input is never parsed as HTML
      li.appendChild(k);
      li.appendChild(val);
      list.appendChild(li);
    });
  }

  form.addEventListener('click', function (e) {
    var next = e.target.closest('[data-next]');
    var back = e.target.closest('[data-back]');
    if (next && validateStep(current)) { showStep(Number(next.dataset.next), true); }
    if (back) { summaryBox.hidden = true; showStep(Number(back.dataset.back), true); }
  });

  /* ---------- Submit ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validateStep(current)) { return; }
    if (current < 3) { showStep(current + 1, true); return; }   // Enter key on steps 1 and 2

    var submitBtn = form.querySelector('.drone-btn');
    if (submitBtn && submitBtn.getAttribute('aria-disabled') === 'true') { return; }
    var send = submitBtn && window.DroneButton ? window.DroneButton.play(submitBtn) : Promise.resolve();
    send.then(showConfirmation);
  });

  function showConfirmation() {
    var plan = selectedPlan();
    var first = document.getElementById('first-name').value.trim();
    var gift = giftBox.checked;
    var ref = 'MB-' + randomCode(6);
    // Signed-in demo members keep their reserved plan on their account
    if (!gift && M.account && M.account.current()) { M.account.update({ plan: plan.dataset.name + ' plan', ref: ref }); }

    document.getElementById('confirm-ref').textContent = ref;
    var last = document.getElementById('last-name').value.trim();
    document.getElementById('m-name').textContent = first + ' ' + last;
    document.getElementById('m-plan').textContent = gift ? 'Gift · ' + quote(plan).name : plan.dataset.name + ' plan';
    document.getElementById('confirm-text').textContent = 'Thanks, ' + first + '! Your demo ' +
      (gift ? 'gift for ' + recipient.value.trim() : 'reservation') + ' starts with New Orleans. ' +
      quote(plan).billing + '. Due today $0.';
    form.hidden = true;
    document.querySelector('.progress').hidden = true;
    summaryBox.hidden = true;
    document.getElementById('confirm').hidden = false;
    document.getElementById('confirm-title').focus();
    M.playTruck(document.getElementById('confirm-truck'));
    // Celebrate: confetti from the top of the confirmation card
    if (window.Celebrate) {
      var r = document.getElementById('confirm').getBoundingClientRect();
      window.Celebrate.confetti({ x: r.left + r.width / 2, y: Math.max(80, r.top + 60), count: 160 });
    }
  }

  function randomCode(len) {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var bytes = new Uint8Array(len);
    window.crypto.getRandomValues(bytes);
    return Array.prototype.map.call(bytes, function (b) { return chars[b % chars.length]; }).join('');
  }

  // Prefill from a signed-in demo account
  var member = M.account && M.account.current();
  if (member) {
    var fn = document.getElementById('first-name'), em = document.getElementById('email');
    if (fn && !fn.value) { fn.value = member.name; }
    if (em && !em.value) { em.value = member.email; }
  }

  updateGift();
  showStep(1, false);
})();
