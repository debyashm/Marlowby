/* Original Marlowby folding lids and draggable stickers */
(function () {
  'use strict';

  var html = document.documentElement;
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  function still() { return reduceQuery.matches || html.classList.contains('is-still'); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  var measurers = [];
  function remeasure() { measurers.forEach(function (fn) { fn(); }); }
  window.addEventListener('resize', remeasure);
  window.addEventListener('load', remeasure);
  document.addEventListener('marlowby:motion', remeasure);
  if (reduceQuery.addEventListener) { reduceQuery.addEventListener('change', remeasure); }

  /* ---------------------------------------------------------------------
     2. Flaps open. A kraft lid with a taped seam covers the element; when
     it scrolls into view a cut runs down the tape and the flaps swing out.
     --------------------------------------------------------------------- */
  var flapHosts = $$('[data-flaps]');
  if (flapHosts.length) {
    var openFlaps = function (host) {
      if (host.classList.contains('is-open')) { return; }
      host.classList.add('is-open');
      var original=host.querySelector('.flaps');
      window.setTimeout(function () {
        var lid = host.querySelector('.flaps');
        if (lid!==original) return; if (lid) { lid.remove(); }
        host.classList.add('is-unboxed');
      }, still() ? 0 : 2000);
    };
    var flapIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { flapIO.unobserve(e.target); openFlaps(e.target); }
      });
    }, { threshold: .22 }) : null;
    function wrap(host,i) {
      if (still() || !flapIO) { return; }
      var lid = document.createElement('div');
      lid.className = 'flaps';
      lid.setAttribute('aria-hidden', 'true');
      lid.innerHTML = '<i class="flap flap--l"><b class="flap__tape"></b><span class="flap__print">MARLOWBY</span></i>' +
        '<i class="flap flap--r"><b class="flap__tape"></b><span class="flap__print">' + host.dataset.flaps + '</span></i>' +
        '<b class="flaps__cut"></b>';
      host.classList.add('flaps-host');
      host.style.setProperty('--fd', ((i % 2) * 160) + 'ms');
      host.insertBefore(lid, host.firstChild);
      if(!host.dataset.focusLid){host.dataset.focusLid='1';host.addEventListener('focusin', function () { openFlaps(host); });}
      flapIO.observe(host);
    }
    flapHosts.forEach(wrap);
    var preview=document.querySelector('.post[data-flaps]');
    if(preview) document.addEventListener('marlowby:city',function(e){
      preview.querySelector('.flaps')?.remove();
      preview.classList.remove('is-open','is-unboxed','flaps-host');
      preview.dataset.flaps=e.detail;
      wrap(preview,0);
    });
    document.addEventListener('marlowby:motion', function () {
      if (still()) { flapHosts.forEach(openFlaps); }
    });
  }

  /* ---------------------------------------------------------------------
     5. Label peel. Drag the label's lifted corner (or press it) to peel
     it off. The fold line is the perpendicular bisector between the
     corner and the pointer; the peeled flap is the part beyond the fold,
     mirrored across it and shaded like a curl.
     --------------------------------------------------------------------- */
  var BAR = [3, 1, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1];
  function barcode() {
    var x = 0, out = '';
    BAR.forEach(function (w, i) { if (i % 2 === 0) { out += '<rect x="' + x + '" width="' + w + '" height="22"/>'; } x += w + 1; });
    return '<svg class="peel__bars" viewBox="0 0 ' + x + ' 22" preserveAspectRatio="none" aria-hidden="true" focusable="false">' + out + '</svg>';
  }
  function clipPoly(pts, M, n, keep) {   // keep the side where (X - M) . n has sign `keep`
    var out = [];
    for (var i = 0; i < pts.length; i += 1) {
      var a = pts[i], b = pts[(i + 1) % pts.length];
      var da = ((a[0] - M[0]) * n[0] + (a[1] - M[1]) * n[1]) * keep;
      var db = ((b[0] - M[0]) * n[0] + (b[1] - M[1]) * n[1]) * keep;
      if (da >= 0) { out.push(a); }
      if ((da >= 0) !== (db >= 0)) {
        var t = da / (da - db);
        out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }
    return out;
  }
  function poly(pts) {
    if (pts.length < 3) { return 'polygon(0 0,0 0,0 0)'; }
    return 'polygon(' + pts.map(function (p) { return p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px'; }).join(',') + ')';
  }
  var peeled = {};
  try { peeled = JSON.parse(sessionStorage.getItem('mb-peeled') || '{}'); } catch (e) { peeled = {}; }

  var BARS = barcode();
  var STAR = '<svg class="peel__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2l2.9 6.2 6.8.8-5 4.6 1.4 6.7L12 17l-6.1 3.3 1.4-6.7-5-4.6 6.8-.8z"/></svg>';
  var ARROWS = '<svg class="peel__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 21V7M3 11l4-4 4 4M17 21V7M13 11l4-4 4 4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function stickerFace(style, text) {
    if (style === 'city') {
      return '<span class="peel__inner"><small>City experience</small><strong>A little extra from ' + text + '</strong></span>';
    }
    if (style === 'note') {
      return '<span class="peel__inner"><small>PEEL TO REVEAL</small><strong>' + text + '</strong><span class="peel__brand">MARLOWBY &middot; BOX NO. 001</span></span>';
    }
    if (style === 'fragile') {
      return '<span class="peel__inner">' + ARROWS + '<strong>FRAGILE</strong><small>' + text + '</small></span>';
    }
    if (style === 'seal') {
      return '<span class="peel__inner">' + STAR + '<small>GIVING BACK</small><strong>' + text + '</strong><span class="peel__brand">PEEL TO READ MORE</span></span>';
    }
    return '<span class="peel__inner peel__inner--label"><span class="peel__top"><b>MARLOWBY</b><span>PRIORITY &middot; LOCAL</span></span>' +
      '<span class="peel__body"><span class="peel__to"><small>SHIP TO</small><strong>' + text + '</strong></span>' + BARS + '</span></span>';
  }

  /* Stickers sit over a piece of content (a note, a price list, a product
     window) and peel off to reveal it. The content stays in the page for
     screen readers the whole time; the sticker is decoration. */
  $$('[data-peel]').forEach(function (h, idx) {
    var key = 'peel-' + h.dataset.peel;
    if (still() || peeled[key]) { return; }
    var style = h.dataset.peelStyle || 'label';
    var host = h.parentNode;
    host.classList.add('peel-host');
    var label = document.createElement('div');
    label.className = 'peel peel--' + style;
    label.style.setProperty('--tilt', (idx % 2 ? 1.6 : -1.8) + 'deg');
    label.setAttribute('aria-hidden', 'true');
    label.innerHTML = '<span class="peel__face">' + stickerFace(style, h.dataset.peel) + '<span class="peel__shade"></span></span>' +
      '<span class="peel__flapwrap"><span class="peel__flap"><span class="peel__liner">Marlowby</span></span></span>';
    var hint = document.createElement('button');
    hint.type = 'button';
    hint.className = 'peel__hint';
    hint.textContent = 'Peel me';
    hint.setAttribute('aria-label', 'Peel me: remove the sticker over this content');
    host.insertBefore(label, h.nextSibling);
    host.insertBefore(hint, label.nextSibling);
    var face = label.querySelector('.peel__face'), shade = label.querySelector('.peel__shade');
    var flap = label.querySelector('.peel__flap');
    var W = 0, H = 0, P = [0, 0], REST = [0, 0], anim = 0, done = false, hovering = false;

    function place() {
      if(done || !h.offsetWidth) return;
      var r = h.getBoundingClientRect(), hr = host.getBoundingClientRect();
      var pad = 8, lx = r.left - hr.left - host.clientLeft - pad, ly = r.top - hr.top - host.clientTop - pad;
      W = r.width + pad * 2;
      H = r.height + pad * 2;
      // Measure before the opening dialog's scale is applied.
      if (style === 'city') {
        lx = h.offsetLeft - pad; ly = h.offsetTop - pad;
        W = h.offsetWidth + 2 * pad; H = h.offsetHeight + 2 * pad;
      }
      label.style.width = W + 'px';
      label.style.height = H + 'px';
      label.style.left = lx + 'px';
      label.style.top = ly + 'px';
      label.classList.toggle('is-small', H < 130);
      // Bottom-left, away from the lifted corner; small stickers wear it on their bottom edge
      hint.style.left = (lx + 14) + 'px';
      hint.style.top = (ly + H - (H < 130 ? hint.offsetHeight / 2 : hint.offsetHeight + 12)) + 'px';
      flap.style.width = W + 'px';
      flap.style.height = H + 'px';
      REST = [W - 24, H - 20];
      if (!done) { draw(REST); }
    }
    function draw(p) {
      P = p;
      var C = [W, H], dx = C[0] - p[0], dy = C[1] - p[1], dist = Math.hypot(dx, dy);
      if (dist < .5) { face.style.clipPath = 'none'; shade.style.opacity = 0; flap.style.opacity = 0; return; }
      var n = [dx / dist, dy / dist], M = [(C[0] + p[0]) / 2, (C[1] + p[1]) / 2];
      var rect = [[0, 0], [W, 0], [W, H], [0, H]];
      face.style.clipPath = poly(clipPoly(rect, M, n, -1));
      flap.style.clipPath = poly(clipPoly(rect, M, n, 1));
      flap.style.opacity = 1;
      var u = [-n[1], n[0]];          // fold direction: mirror the flap across it
      var a = u[0] * u[0] - u[1] * u[1], b = 2 * u[0] * u[1], d = -a;
      var e = M[0] - (a * M[0] + b * M[1]), f = M[1] - (b * M[0] + d * M[1]);
      flap.style.transform = 'matrix(' + [a, b, b, d, e, f].map(function (v) { return v.toFixed(4); }).join(',') + ')';
      // Curl shading: brightest just past the fold, darker toward the tip
      var ang = Math.atan2(n[0], -n[1]), Lg = Math.abs(W * Math.sin(ang)) + Math.abs(H * Math.cos(ang));
      var sf = (M[0] - W / 2) * n[0] + (M[1] - H / 2) * n[1] + Lg / 2, half = dist / 2, deg = (ang * 57.2958).toFixed(1);
      flap.style.backgroundImage = 'linear-gradient(' + deg + 'deg,rgba(14,42,71,.28) ' + sf.toFixed(1) + 'px,rgba(255,255,255,.85) ' +
        (sf + Math.min(10, half * .2)).toFixed(1) + 'px,rgba(255,255,255,.25) ' + (sf + half * .55).toFixed(1) + 'px,rgba(14,42,71,.14) ' +
        (sf + half).toFixed(1) + 'px)';
      shade.style.opacity = 1;
      shade.style.backgroundImage = 'linear-gradient(' + deg + 'deg,transparent ' + (sf - Math.min(26, half * .7)).toFixed(1) +
        'px,rgba(14,42,71,.22) ' + sf.toFixed(1) + 'px)';
    }
    function tweenTo(to, ms, easeFn, then) {
      var from = P.slice(), t0 = performance.now(), id = ++anim;
      (function step(now) {
        if (id !== anim) { return; }
        var k = clamp((now - t0) / ms, 0, 1), e2 = easeFn(k);
        draw([from[0] + (to[0] - from[0]) * e2, from[1] + (to[1] - from[1]) * e2]);
        if (k < 1) { window.requestAnimationFrame(step); } else if (then) { then(); }
      })(t0);
    }
    var easeOut = function (k) { return 1 - Math.pow(1 - k, 3); };
    var easeIn = function (k) { return k * k * (2.2 * k - 1.2); };
    var springy = function (k) { return 1 - Math.cos(k * Math.PI * 2.5) * Math.exp(-k * 6); };
    function finish() {
      if (done) { return; }
      done = true;
      if(ro)ro.disconnect();
      hint.remove();
      h.setAttribute('tabindex', '-1');
      if (document.activeElement === hint || hintFocused) { h.focus(); }
      tweenTo([-W * .9, -H * .6], 650, easeIn, function () {
        label.classList.add('is-gone');
        peeled[key] = 1;
        try { sessionStorage.setItem('mb-peeled', JSON.stringify(peeled)); } catch (e) { /* private mode */ }
        window.setTimeout(function () { label.remove(); host.classList.remove('peel-host'); }, 500);
      });
    }

    var drag = null;
    label.addEventListener('pointerdown', function (e) {
      if (done) { return; }
      anim++;
      drag = { x: e.clientX, y: e.clientY, p: P.slice(), moved: 0 };
      label.setPointerCapture(e.pointerId);
      label.classList.add('is-dragging');
      hint.classList.add('is-hidden');
    });
    label.addEventListener('pointermove', function (e) {
      if (!drag) {
        if (!done && !hovering && e.pointerType === 'mouse') { hovering = true; tweenTo([W - 40, H - 30], 260, easeOut); }
        return;
      }
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
      draw([clamp(drag.p[0] + dx, -W, W - 1), clamp(drag.p[1] + dy, -H, H - 1)]);
    });
    function release() {
      if (!drag) { return; }
      var moved = drag.moved;
      drag = null;
      label.classList.remove('is-dragging');
      hint.classList.remove('is-hidden');
      var pulled = Math.hypot(W - P[0], H - P[1]) / Math.hypot(W, H);
      if (moved < 6 || pulled > .42) { finish(); } else { tweenTo(REST, 700, springy); }
    }
    label.addEventListener('pointerup', release);
    label.addEventListener('pointercancel', release);
    label.addEventListener('pointerleave', function () { hovering = false; if (!drag && !done) { tweenTo(REST, 500, springy); } });
    var hintFocused = false;
    hint.addEventListener('focus', function () { hintFocused = true; });
    hint.addEventListener('blur', function () { hintFocused = false; });
    hint.addEventListener('click', function () { finish(); });
    if(window.ResizeObserver) {
      var ro=new ResizeObserver(place);ro.observe(host);ro.observe(h);
    }
    measurers.push(place);
    place();
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(place); }
  });

})();
