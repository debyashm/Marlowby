/* ==========================================================================
   Marlowby: celebrate.js
   A lightweight confetti burst in brand colors, drawn on a temporary
   canvas. Celebrate.confetti({ x, y, count }) fires from a point on the
   screen; it removes itself when the pieces have fallen. Skipped for
   visitors who ask for reduced motion or pause motion.
   ========================================================================== */
(function () {
  'use strict';

  var COLORS = ['#1673C8', '#FFC93C', '#3DBE6A', '#8ED0FF', '#F28F6B', '#FFFFFF', '#0E2A47'];
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  function confetti(opts) {
    opts = opts || {};
    if (reduced.matches || document.documentElement.classList.contains('is-still')) { return; }
    var canvas = document.createElement('canvas');
    canvas.className = 'confetti';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = window.innerWidth, H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    var ox = opts.x == null ? W / 2 : opts.x, oy = opts.y == null ? H / 2 : opts.y;
    var pieces = [];
    function launch(x, y, n, spread, power) {
      for (var i = 0; i < n; i += 1) {
        var a = -Math.PI / 2 + (Math.random() - .5) * spread;
        var v = power * (0.55 + Math.random() * 0.6);
        pieces.push({
          x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
          w: 6 + Math.random() * 7, h: 4 + Math.random() * 6, r: Math.random() * Math.PI, vr: (Math.random() - .5) * .3,
          wobble: Math.random() * 10, color: COLORS[(Math.random() * COLORS.length) | 0],
          shape: Math.random() < .2 ? 'box' : (Math.random() < .5 ? 'rect' : 'dot')
        });
      }
    }
    launch(ox, oy, opts.count || 140, 2.2, 15);
    if (opts.cannons !== false) {            // a little burst from each lower corner too
      launch(0, H, 40, 0.9, 19);
      launch(W, H, 40, 0.9, 19);
      pieces.slice(-80).forEach(function (p, i) { p.vx = Math.abs(p.vx) * (i < 40 ? 1 : -1) + (i < 40 ? 4 : -4); });
    }

    var start = performance.now(), last = start;
    function frame(now) {
      var dt = Math.min(2, (now - last) / 16.7);
      last = now;
      ctx.clearRect(0, 0, W, H);
      var alive = 0;
      pieces.forEach(function (p) {
        p.vy += 0.32 * dt;
        p.vx *= Math.pow(0.985, dt);
        p.vy *= Math.pow(0.985, dt);
        p.wobble += 0.12 * dt;
        p.x += (p.vx + Math.sin(p.wobble) * 0.8) * dt;
        p.y += p.vy * dt;
        p.r += p.vr * dt;
        if (p.y < H + 30) { alive += 1; }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, 1 - (now - start) / 4200);
        if (p.shape === 'dot') {
          ctx.beginPath(); ctx.arc(0, 0, p.h / 2, 0, Math.PI * 2); ctx.fill();
        } else if (p.shape === 'box') {         // tiny kraft parcels with tape
          ctx.fillStyle = '#D9A46A'; ctx.fillRect(-5, -4, 10, 8);
          ctx.fillStyle = '#1673C8'; ctx.fillRect(-1.2, -4, 2.4, 8);
        } else {
          ctx.scale(1, Math.cos(p.wobble));    // paper twirling in the air
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      });
      if (alive && now - start < 4500) { window.requestAnimationFrame(frame); } else { canvas.remove(); }
    }
    window.requestAnimationFrame(frame);
  }

  window.Celebrate = { confetti: confetti };
})();
