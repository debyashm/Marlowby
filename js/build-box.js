/* ==========================================================================
   Marlowby: build-box.js
   "Build Your Box": a miniature fulfillment center. A branded box pops
   open in a living field, delivery drones fetch the featured city's
   products, and the visitor drops each one in (button or shake), where
   it stays visible. Then drones close and tape the box, two more lift it
   on tethers onto a conveyor belt, and the belt ships it out.

   Structure
     1. Clock + tween     one requestAnimationFrame loop drives everything,
                          so "Pause motion" and reduced motion work everywhere
     2. Drone             a reusable sprite: fly, hover, tilt, carry cargo
     3. Box               open / close flaps, tape, thud, ship
     4. Experience        city data -> drones, progress, card, finale, CTA
   Product data comes from js/data.js; drawings from js/product-art.js.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.getElementById('bb');
  if (!root || !window.MARLOWBY || !window.ProductArt) { return; }

  var $ = function (id) { return document.getElementById(id); };
  var stage = $('bb-stage'), fleet = $('bb-fleet'), card = $('bb-card'), list = $('bb-list');
  var CITIES = window.MARLOWBY.cities;
  var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- 1. Clock and tweens ---------- */
  var Clock = {
    paused: false, offscreen: false, tasks: [], last: 0, running: false,
    add: function (fn) {
      Clock.tasks.push(fn);
      Clock.wake();
    },
    wake: function () {
      if (!Clock.running && !Clock.offscreen && !Clock.paused) { Clock.running = true; Clock.last = performance.now(); requestAnimationFrame(Clock.tick); }
    },
    remove: function (fn) { var i = Clock.tasks.indexOf(fn); if (i > -1) { Clock.tasks.splice(i, 1); } },
    tick: function (now) {
      var dt = Math.min(now - Clock.last, 48);
      Clock.last = now;
      if (!Clock.paused && !Clock.offscreen) { Clock.tasks.slice().forEach(function (fn) { fn(dt); }); }
      if (Clock.tasks.length && !Clock.offscreen && !Clock.paused) { requestAnimationFrame(Clock.tick); } else { Clock.running = false; }
    }
  };

  var ease = {
    inOut: function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
    out: function (t) { return 1 - Math.pow(1 - t, 3); },
    back: function (t) { var c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
    inQuad: function (t) { return t * t; }
  };

  /** Animate from 0 to 1 over ms milliseconds. Resolves when done. */
  function tween(ms, fn, easing) {
    return new Promise(function (resolve) {
      if (ms <= 0) { fn(1); resolve(); return; }
      var t = 0;
      var task = function (dt) {
        t += dt;
        var p = S.reduced ? 1 : Math.min(1, t / ms);
        fn(easing ? easing(p) : p);
        if (p >= 1) { Clock.remove(task); resolve(); }
      };
      Clock.add(task);
    });
  }
  function wait(ms) { return tween(ms, function () {}); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rand(a, b) { return a + Math.random() * (b - a); }

  /* ---------- 2. Drone sprite ---------- */
  var DRONE_SVG =
    '<svg class="drone" viewBox="0 0 140 84" aria-hidden="true" focusable="false">' +
    '<rect class="prop" x="6" y="4" width="44" height="9" rx="4.5" fill="#FFC93C" stroke="#0E2A47" stroke-width="2"/>' +
    '<rect class="prop" x="90" y="4" width="44" height="9" rx="4.5" fill="#FFC93C" stroke="#0E2A47" stroke-width="2"/>' +
    '<rect x="25.5" y="10" width="5" height="16" rx="2.5" fill="#0E2A47"/>' +
    '<rect x="109.5" y="10" width="5" height="16" rx="2.5" fill="#0E2A47"/>' +
    '<rect x="18" y="22" width="20" height="12" rx="6" fill="#0E2A47"/>' +
    '<rect x="102" y="22" width="20" height="12" rx="6" fill="#0E2A47"/>' +
    '<path d="M36 29l14 10M104 29l-14 10" stroke="#0E2A47" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M46 34h48a14 14 0 0 1 14 14v2a12 12 0 0 1-12 12H44a12 12 0 0 1-12-12v-2a14 14 0 0 1 14-14z" fill="#fff" stroke="#0E2A47" stroke-width="3"/>' +
    '<path d="M47 36.5h46a12 12 0 0 1 11.5 9h-69A12 12 0 0 1 47 36.5z" fill="#1673C8"/>' +
    '<circle cx="70" cy="51" r="6" fill="#0E2A47"/>' +
    '<circle cx="70" cy="51" r="2.8" fill="#FFC93C"/>' +
    '<rect x="50" y="50" width="9" height="3" rx="1.5" fill="#8ED0FF"/>' +
    '<rect x="81" y="50" width="9" height="3" rx="1.5" fill="#8ED0FF"/>' +
    '<path d="M58 61q-10 8-6 20M82 61q10 8 6 20" stroke="#0E2A47" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    '</svg>';

  function Drone(product, helper) {
    this.p = product;
    this.x = 0; this.y = 0; this.s = 1; this.vx = 0; this.tilt = 0; this.swing = 0;
    this.mode = 'launch'; this.token = 0; this.slot = null;
    var el = document.createElement(helper ? 'div' : 'button');
    el.className = 'bb-drone' + (helper ? ' bb-drone--helper' : '');
    el.style.setProperty('--delay', rand(-2.8, 0).toFixed(2) + 's');
    el.innerHTML = '<span class="bb-float">' + DRONE_SVG + '<span class="bb-cargo">' +
      (product ? ProductArt.svg(product) : '') + '</span></span>';
    if (helper) {
      el.setAttribute('aria-hidden', 'true');
    } else {
      el.type = 'button';
      el.disabled = true;
      var name = document.createElement('span');
      name.className = 'sr-only';
      name.textContent = 'Drone carrying ' + product.name + ' from ' + product.maker;   // text, never HTML
      el.appendChild(name);
      el.setAttribute('aria-describedby', 'bb-drone-help');
      el.dataset.id = product.id;
    }
    this.el = el;
    this.cargo = el.querySelector('.bb-cargo');
    this.shade = document.createElement('span');
    this.shade.className = 'bb-dshadow';
    this.shade.setAttribute('aria-hidden', 'true');
  }

  Drone.prototype.mount = function () {
    fleet.appendChild(this.el);
    stage.appendChild(this.shade);
    this.w = this.el.offsetWidth;
    this.h = this.el.offsetHeight;
  };

  // Called every frame: tilt into the direction of travel, swing the cargo, move the floor shadow
  Drone.prototype.render = function (dt) {
    this.vx *= Math.pow(.86, dt / 16);
    var k = Math.min(1, dt / 90);
    this.tilt += (clamp(this.vx * 2.6, -16, 16) - this.tilt) * k;
    this.swing += (clamp(-this.vx * 3.5, -24, 24) - this.swing) * Math.min(1, dt / 140);
    this.el.style.transform = 'translate3d(' + (this.x - this.w / 2).toFixed(1) + 'px,' +
      (this.y - this.h * .3).toFixed(1) + 'px,0) rotate(' + this.tilt.toFixed(2) + 'deg) scale(' + this.s.toFixed(3) + ')';
    this.cargo.style.transform = 'rotate(' + this.swing.toFixed(2) + 'deg)';
    var alt = Math.max(0, S.floorY - this.y);
    var sc = clamp(1.15 - alt / S.H, .35, 1.1) * this.s;
    this.shade.style.transform = 'translate3d(' + this.x.toFixed(1) + 'px,' + S.floorY.toFixed(1) + 'px,0) scale(' + sc.toFixed(3) + ')';
    this.shade.style.opacity = this.gone ? 0 : clamp(.95 - alt / (S.H * .85), .12, .85).toFixed(2);
  };

  /** Fly along a gentle curve; a newer flight cancels this one. */
  Drone.prototype.flyTo = function (tx, ty, ts, ms, arc) {
    var self = this, sx = this.x, sy = this.y, ss = this.s, px = sx;
    var cx = (sx + tx) / 2, cy = Math.min(sy, ty) - (arc || 0);
    var token = ++this.token;
    return tween(ms, function (p) {
      if (token !== self.token) { return; }
      var e = ease.inOut(p), u = 1 - e;
      var x = u * u * sx + 2 * u * e * cx + e * e * tx;
      self.vx = x - px; px = x;
      self.x = x;
      self.y = u * u * sy + 2 * u * e * cy + e * e * ty;
      self.s = ss + (ts - ss) * e;
    });
  };

  Drone.prototype.place = function (x, y, s) { this.token++; this.x = x; this.y = y; this.s = s; };

  Drone.prototype.remove = function () {
    this.gone = true;
    this.el.remove();
    this.shade.remove();
    var i = S.drones.indexOf(this);
    if (i > -1) { S.drones.splice(i, 1); }
  };

  /* ---------- 3. The box ---------- */
  var pop = $('bb-pop'), boxwrap = $('bb-boxwrap'), tape = $('bb-tape');
  var conveyor = $('bb-conveyor'), contents = $('bb-contents');
  var flaps = {};
  Array.prototype.forEach.call(root.querySelectorAll('[data-flap]'), function (f) { flaps[f.dataset.flap] = f; });
  var OPEN = { front: -72, back: -46, left: -60, right: -60 };
  var angle = {};
  var box = { x: 0, y: 0, r: 0 };              // the whole box's offset while drones carry it

  function setFlap(name, a) { angle[name] = a; flaps[name].style.transform = 'rotateX(' + a.toFixed(1) + 'deg)'; }
  function setPop(scale, sy, dy, alpha, rot) {
    pop.style.transform = 'translateY(' + (dy || 0).toFixed(2) + 'px) rotate(' + (rot || 0).toFixed(2) + 'deg) scale(' +
      scale.toFixed(3) + ',' + (scale * (sy || 1)).toFixed(3) + ')';
    boxwrap.style.opacity = alpha;
  }
  function moveBox(x, y, r) {
    box.x = x; box.y = y; box.r = r || 0;
    boxwrap.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + box.r.toFixed(2) + 'deg)';
  }
  function moveFlap(name, to, ms, easing) {
    var from = angle[name];
    return tween(ms, function (p) { setFlap(name, from + (to - from) * p); }, easing);
  }
  function resetBox() {
    Object.keys(flaps).forEach(function (n) { setFlap(n, 90); });
    tape.style.transform = 'scaleX(0)';
    moveBox(0, 0, 0);
    conveyor.classList.remove('is-running');
    contents.textContent = '';
    S.items = [];
    S.tether = null;
    $('bb-shipped').classList.remove('is-on');
    root.querySelector('.bb-shadow').style.opacity = '';
    root.querySelector('.bb-pad').style.opacity = '';
    setPop(1, 1, 0, 1, 0);
  }
  // Impact: a quick squash and a wobble that dies away
  function thud() {
    return tween(dur(600), function (p) {
      var squash = Math.sin(Math.min(1, p * 3) * Math.PI) * (1 - p);
      setPop(1 + squash * .05, 1 - squash * .12, squash * 3, 1, Math.sin(p * Math.PI * 7) * 3.4 * (1 - p));
    });
  }

  /* Products stay visible in the box: each one is a small card inside the
     3D box, turned to face the viewer, so it peeks over the rim. */
  function boxDims() {
    var w = root.querySelector('.bb-face--front').offsetWidth;
    return { w: w, d: w * .74, h: w * .6 };
  }
  function itemSlot(i, n) {
    var B = boxDims(), back = Math.ceil(n / 2), row = i < back ? 0 : 1;
    var idx = row ? i - back : i, count = row ? n - back : back;
    var iw = B.w * .3, ih = iw * 1.1, peek = row ? .34 : .5;
    return { x: (idx - (count - 1) / 2) * B.w * .29 + (row ? B.w * .04 : 0), y: -B.h / 2 + ih * (.5 - peek) - i * B.h * .015,
      z: row ? B.d * .14 : -B.d * .18, w: iw, h: ih, peek: peek, tilt: rand(-7, 7) };
  }
  function placeItem(el, sl, dy) {
    el.style.transform = 'translate3d(' + sl.x.toFixed(1) + 'px,' + (sl.y + dy).toFixed(1) + 'px,' + sl.z.toFixed(1) +
      'px) rotateY(34deg) rotateX(26deg) rotateZ(' + sl.tilt.toFixed(1) + 'deg)';
  }
  function addItem(p) {
    var sl = itemSlot(S.items.length, S.total);
    var el = document.createElement('div');
    el.className = 'bb-item';
    el.innerHTML = ProductArt.svg(p);
    el.style.width = sl.w.toFixed(1) + 'px';
    el.style.left = (-sl.w / 2).toFixed(1) + 'px';
    el.style.top = (-sl.h / 2).toFixed(1) + 'px';
    contents.appendChild(el);
    S.items.push({ el: el, sl: sl });
    return tween(dur(260), function (k) { placeItem(el, sl, -44 * (1 - ease.back(k))); });
  }
  function settleItems() {
    return Promise.all(S.items.map(function (it) {
      return tween(dur(420), function (k) { placeItem(it.el, it.sl, (it.sl.peek * it.sl.h + 8) * ease.inOut(k)); });
    }));
  }
  function burst(x, y) {
    if (S.reduced) { return; }
    var b = document.createElement('span');
    b.className = 'bb-burst';
    b.setAttribute('aria-hidden', 'true');
    stage.appendChild(b);
    tween(450, function (p) {
      b.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + (.3 + p * 1.1).toFixed(2) + ',' + (.15 + p * .45).toFixed(2) + ')';
      b.style.opacity = (1 - p).toFixed(2);
    }, ease.out).then(function () { b.remove(); });
  }

  /* ---------- 4. Experience state ---------- */
  var S = {
    city: null, drones: [], packed: 0, total: 0, state: 'idle', focused: null, run: 0,
    started: false, reduced: motionQuery.matches, dragEnd: 0, items: [], tether: null, px: 0, py: 0, pxc: 0, pyc: 0,
    W: 0, H: 0, floorY: 0, mouth: { x: 0, y: 0 }, bw: 200
  };
  // Stage durations below use the same pausable clock as manual packing.
  function dur(ms) {
    if (S.reduced) return 0;
    return S.state === 'opening' ? ms * .68 : ms;
  }

  function announce(text) {
    var live = $('bb-status');
    live.textContent = '';
    window.setTimeout(function () { live.textContent = text; }, 60);
  }

  function measure() {
    var r = stage.getBoundingClientRect();
    S.W = r.width; S.H = r.height;
    var m = $('bb-mouth').getBoundingClientRect();
    S.mouth = { x: m.left - r.left, y: m.top - r.top };
    var front = root.querySelector('.bb-face--front').getBoundingClientRect();
    var right = root.querySelector('.bb-face--right').getBoundingClientRect();
    S.boxBottom = Math.max(front.bottom, right.bottom) - r.top;
    S.floorY = S.boxBottom + 4;
    S.bw = front.width;
  }

  // Hover positions: an arc around the box on wide screens, two rows on phones
  function slotFor(i, n) {
    var W = S.W, H = S.H;
    if (W < 640) {
      var perRow = Math.ceil(n / 2), row = i < perRow ? 0 : 1, idx = row ? i - perRow : i;
      var count = row ? n - perRow : perRow;
      return { x: W * (idx + 1) / (count + 1), y: H * (row ? .38 : .15), s: row ? 1 : .92 };
    }
    var a = Math.PI * (1.06 + .88 * (n === 1 ? .5 : i / (n - 1)));
    var rx = Math.min(W * .37, 430), ry = H * .42;
    var y = S.mouth.y - H * .02 + ry * Math.sin(a);
    return { x: S.mouth.x + rx * Math.cos(a), y: y, s: .84 + .2 * (y / H) };
  }
  function focusSpot() {
    if (window.innerWidth >= 1000) { return { x: (S.W - 370) * .42, y: S.H * .3, s: 1.55 }; }
    return { x: S.W / 2, y: S.H * .3, s: 1.3 };
  }

  // One render task keeps every drone drawn while the experience runs
  var layers = Array.prototype.map.call(root.querySelectorAll('.bb-layer'), function (el) {
    return { el: el, depth: parseFloat(el.dataset.depth) || 0 };
  });
  var tetherL = $('bb-tether-l'), tetherR = $('bb-tether-r');

  function hook(d) {               // where a tether hangs from a drone
    var cy = d.y + d.h * .2;
    return { x: d.x, y: cy + (d.w * .571 - d.h * .5) * d.s };
  }
  function droneYForHook(d, hy) { return hy - d.h * .2 - (d.w * .571 - d.h * .5) * d.s; }

  function renderAll(dt) {
    S.drones.forEach(function (d) { d.render(dt); });
    // Layered scenery drifts against the pointer for depth
    if (!S.reduced) {
      var k = Math.min(1, dt / 220);
      S.pxc += (S.px - S.pxc) * k;
      S.pyc += (S.py - S.pyc) * k;
      layers.forEach(function (l) {
        l.el.style.transform = 'translate3d(' + (-S.pxc * l.depth * 30).toFixed(2) + 'px,' + (-S.pyc * l.depth * 10).toFixed(2) + 'px,0)';
      });
    }
    // Tethers between the lifting drones and the box
    [[tetherL, 0], [tetherR, 1]].forEach(function (pair) {
      var line = pair[0], t = S.tether;
      if (!t) { line.style.opacity = 0; return; }
      var d = t.drones[pair[1]], a = pair[1] ? t.a.r : t.a.l, h = hook(d);
      var ax = a.x + box.x, ay = a.y + box.y;
      line.style.opacity = 1;
      line.setAttribute('x1', h.x.toFixed(1));
      line.setAttribute('y1', h.y.toFixed(1));
      line.setAttribute('x2', (h.x + (ax - h.x) * t.k).toFixed(1));
      line.setAttribute('y2', (h.y + (ay - h.y) * t.k).toFixed(1));
    });
  }
  stage.addEventListener('pointermove', function (e) {
    var r = stage.getBoundingClientRect();
    S.px = (e.clientX - r.left) / r.width - .5;
    S.py = (e.clientY - r.top) / r.height - .5;
  });
  stage.addEventListener('pointerleave', function () { S.px = 0; S.py = 0; });

  /* ---------- Progress, checklist and card ---------- */
  function buildChrome(city) {
    $('bb-progress-title').textContent = 'Packing your ' + city.name + ' box';
    $('bb-box-city').textContent = 'Box No. ' + city.no + ' · ' + city.name;
    var bar = $('bb-progress');
    bar.textContent = '';
    list.textContent = '';
    city.products.forEach(function (p) {
      bar.appendChild(document.createElement('span'));
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.id = p.id;
      b.innerHTML = '<span class="mini">' + ProductArt.svg(p) + '</span>';
      var name = document.createElement('span');
      name.textContent = p.name;
      var state = document.createElement('span');
      state.className = 'state';
      state.textContent = 'In the air';
      b.appendChild(name);
      b.appendChild(state);
      li.appendChild(b);
      list.appendChild(li);
    });
    updateProgress();
  }

  function updateProgress() {
    var n = S.packed, total = S.total;
    $('bb-progress-count').textContent = n + ' of ' + total + ' packed';
    var bar = $('bb-progress'), meter = $('bb-progress-native');
    meter.max = total;
    meter.value = n;
    meter.textContent = n + ' of ' + total + ' packed';
    Array.prototype.forEach.call(bar.children, function (seg, i) { seg.classList.toggle('is-done', i < n); });
  }

  function markPacked(p) {
    var b = list.querySelector('[data-id="' + p.id + '"]');
    if (b) { b.disabled = true; b.querySelector('.state').textContent = 'Packed'; }
  }

  function fillCard(p) {
    var set = function (key, text) { card.querySelector('[data-card="' + key + '"]').textContent = text; };
    card.querySelector('[data-card="art"]').innerHTML = ProductArt.svg(p);
    set('cat', p.cat);
    set('name', p.name);
    set('desc', p.desc);
    set('src', p.src);
    set('city', S.city.name + ', ' + S.city.state);
    var maker = card.querySelector('[data-card="maker"]');
    maker.textContent = p.maker;
    if (p.profile) {
      var a = document.createElement('a');
      a.href = 'makers.html#story-' + p.id;
      a.textContent = 'Maker profile';
      maker.appendChild(document.createTextNode(' · '));
      maker.appendChild(a);
    }
  }

  function setControls() {
    var live = S.state === 'ready';
    $('bb-packall').disabled = !live;
    S.drones.forEach(function (d) { if (!d.helper) { d.el.disabled = !(live && (d.mode === 'hover' || d.mode === 'focus')); } });
    Array.prototype.forEach.call(list.querySelectorAll('button'), function (b) {
      if (b.querySelector('.state').textContent !== 'Packed') { b.disabled = !live; }
    });
  }

  function droneFor(el) {
    for (var i = 0; i < S.drones.length; i += 1) { if (S.drones[i].el === el) { return S.drones[i]; } }
    return null;
  }
  function droneById(id) {
    for (var i = 0; i < S.drones.length; i += 1) { if (!S.drones[i].helper && S.drones[i].p.id === id) { return S.drones[i]; } }
    return null;
  }

  // After a drone leaves, keep keyboard focus somewhere useful
  function rescueFocus() {
    var next = S.drones.filter(function (d) { return !d.helper && d.mode === 'hover'; })[0];
    if (next && !next.el.disabled) { next.el.focus({ preventScroll: true }); } else { $('bb-progress-title').focus({ preventScroll: true }); }
  }

  /* ---------- Opening sequence ---------- */
  function start() {
    var run = S.run, city = S.city, n = city.products.length;
    S.started = true;
    S.state = 'opening';
    setControls();
    resetBox();
    setPop(.45, 1, 30, 0);

    return tween(dur(620), function (p) { setPop(.45 + .55 * p, 1, 30 * (1 - p), Math.min(1, p * 2)); }, ease.back)
      .then(function () {
        if (run !== S.run) { return; }
        measure();
        return Promise.all(['left', 'right', 'back', 'front'].map(function (name, i) {
          return wait(dur(i * 120)).then(function () { return moveFlap(name, OPEN[name], dur(520), ease.back); });
        }));
      })
      .then(function () {
        if (run !== S.run) { return; }
        measure();
        announce('The ' + city.name + ' box is open. Drones are fetching ' + n + ' products.');
        return Promise.all(city.products.map(function (p, i) {
          var d = new Drone(p, false);
          S.drones.push(d);
          d.mount();
          d.slot = slotFor(i, n);
          d.place(S.mouth.x, S.mouth.y + 10, .3);
          d.cargo.style.visibility = 'hidden';
          d.el.style.opacity = 0;
          return wait(dur(i * 150)).then(function () {
            if (run !== S.run) { return; }
            d.el.style.opacity = 1;
            return d.flyTo(S.mouth.x + rand(-30, 30), S.mouth.y - S.H * .28, .9, dur(520), 0);
          }).then(function () {
            if (run !== S.run) { return; }
            var left = i % 2 === 0;
            return d.flyTo(left ? -140 : S.W + 140, rand(S.H * .05, S.H * .3), .9, dur(600), 70);
          }).then(function () {
            return wait(dur(rand(200, 450)));
          }).then(function () {
            if (run !== S.run) { return; }
            var fromLeft = i % 2 === 1;
            d.cargo.style.visibility = 'visible';
            d.place(fromLeft ? -150 : S.W + 150, rand(S.H * .08, S.H * .4), d.slot.s);
            return d.flyTo(d.slot.x, d.slot.y, d.slot.s, dur(1000), 50);
          }).then(function () { d.mode = 'hover'; });
        }));
      })
      .then(function () {
        if (run !== S.run) { return; }
        S.state = 'ready';
        setControls();
        announce('Your drones are back with ' + n + ' products from ' + city.name + '. Select a drone to meet its product.');
      });
  }

  /* ---------- Selecting a drone ---------- */
  function select(d) {
    if (S.state !== 'ready' || !d || (d.mode !== 'hover' && d.mode !== 'focus')) { return; }
    if (S.focused === d) { $('bb-card-title').focus({ preventScroll: true }); return; }
    if (S.focused) { unfocus(false); }
    S.focused = d;
    d.mode = 'focus';
    stage.classList.add('has-focus');
    d.el.classList.add('is-focus');
    fillCard(d.p);
    card.hidden = false;
    $('bb-card-title').focus({ preventScroll: true });
    if (window.innerWidth < 1000) { card.scrollIntoView({ block: 'nearest', behavior: S.reduced ? 'auto' : 'smooth' }); }
    var f = focusSpot();
    d.flyTo(f.x, f.y, f.s, dur(680), 40);
  }

  function unfocus(returnFocus) {
    var d = S.focused;
    if (!d) { return; }
    S.focused = null;
    card.hidden = true;
    stage.classList.remove('has-focus');
    d.el.classList.remove('is-focus');
    d.mode = 'hover';
    d.flyTo(d.slot.x, d.slot.y, d.slot.s, dur(720), 30);
    if (returnFocus) { d.el.focus({ preventScroll: true }); }
  }

  /* ---------- Dropping a product into the box ---------- */
  function drop(d, opts) {
    opts = opts || {};
    if (!d || d.helper || (d.mode !== 'hover' && d.mode !== 'focus')) { return Promise.resolve(); }
    var run = S.run;
    var hadFocus = card.contains(document.activeElement) || document.activeElement === d.el;
    if (S.focused === d) {
      S.focused = null;
      card.hidden = true;
      stage.classList.remove('has-focus');
      d.el.classList.remove('is-focus');
    }
    d.mode = 'dropping';
    d.el.disabled = true;
    if (hadFocus) { rescueFocus(); }

    var over = opts.fromShake ? Promise.resolve()
      : d.flyTo(S.mouth.x + (opts.jitter || 0), S.mouth.y - d.h * .8 - 16, 1, dur(opts.fast ? 430 : 580), 30);

    return over.then(function () {
      if (run !== S.run) { return; }
      var sr = stage.getBoundingClientRect(), r = d.cargo.getBoundingClientRect();
      var item = document.createElement('div');
      item.className = 'bb-falling';
      item.setAttribute('aria-hidden', 'true');
      item.innerHTML = ProductArt.svg(d.p);
      item.style.width = r.width + 'px';
      stage.appendChild(item);
      d.cargo.style.visibility = 'hidden';
      d.flyTo(d.x, d.y - 34, d.s, dur(360), 0);   // lighter without its load, it bobs up

      var sx = r.left - sr.left, sy = r.top - sr.top;
      var tx = S.mouth.x - r.width / 2, ty = S.mouth.y - r.height * .7;
      var spin = rand(-16, 16);
      return tween(dur(470), function (p) {
        var y = sy + (ty - sy) * p * p, x = sx + (tx - sx) * p;
        item.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + (spin * p).toFixed(1) + 'deg) scale(' + (1 - .18 * p).toFixed(3) + ')';
      }).then(function () {
        item.remove();
        if (run !== S.run) { return; }
        addItem(d.p);
        thud();
        burst(S.mouth.x, S.mouth.y);
        S.packed += 1;
        updateProgress();
        markPacked(d.p);
        announce(d.p.name + ' packed. ' + S.packed + ' of ' + S.total + '.');
        flyAway(d);
        if (S.packed === S.total) { finish(run); }
      });
    });
  }

  function flyAway(d) {
    d.mode = 'gone';
    var right = d.x > S.W / 2;
    d.flyTo(d.x + (right ? 1 : -1) * S.W * .45, -180, d.s * .85, dur(950), 0).then(function () { d.remove(); });
  }

  function packAll() {
    if (S.state !== 'ready') { return; }
    if (S.focused) { unfocus(false); }
    S.state = 'packing';
    if (!isVisible()) stage.scrollIntoView({block:'center',behavior:'instant'});
    setControls();
    announce('Packing everything.');
    var queue = S.drones.filter(function (d) { return d.mode === 'hover'; });
    // Spread a full box over two seconds, with a shorter wait for partial boxes.
    var spacing = Math.min(650, 2000 / Math.max(1, queue.length - 1));
    var run = S.run;
    queue.forEach(function (d, i) {
      wait(dur(i * spacing)).then(function () {
        if (run === S.run) return drop(d, { fast: true, jitter: rand(-24, 24) });
      });
    });
  }

  /* ---------- Finale: close, tape, conveyor, call to action ---------- */
  function helper(fromLeft) {
    var h = new Drone(null, true);
    h.helper = true;
    S.drones.push(h);
    h.mount();
    h.place(fromLeft ? -150 : S.W + 150, rand(S.H * .05, S.H * .25), .8);
    return h;
  }

  function closeWith(h, name, x, y) {
    return h.flyTo(x, y - 40, .8, dur(460), 50)
      .then(function () {
        h.flyTo(x, y, .8, dur(260));
        return moveFlap(name, 90, dur(300), ease.inOut);
      })
      .then(function () { return h.flyTo(x, y - 50, .8, dur(175)); });
  }

  function finish(run) {
    S.state = 'finishing';
    setControls();
    announce('Every product is packed. The drones are closing your box.');
    var cx = S.mouth.x, top = S.mouth.y, bw = S.bw;
    var helpers = [];

    return wait(dur(260)).then(function () {
      if (run !== S.run) { return; }
      return settleItems();
    }).then(function () {
      if (run !== S.run) { return; }
      var hl = helper(true), hr = helper(false);
      helpers.push(hl, hr);
      return Promise.all([
        closeWith(hl, 'left', cx - bw * .5, top - bw * .32),
        closeWith(hr, 'right', cx + bw * .5, top - bw * .22)
      ]);
    }).then(function () {
      if (run !== S.run) { return; }
      var hb = helper(false), hf = helper(true);
      helpers.push(hb, hf);
      return Promise.all([
        closeWith(hb, 'back', cx + bw * .08, top - bw * .62),
        wait(dur(110)).then(function () { return closeWith(hf, 'front', cx - bw * .08, top - bw * .2); })
      ]);
    }).then(function () {
      if (run !== S.run) { return; }
      return wait(dur(180));
    }).then(function () {
      if (run !== S.run) { return; }
      // Tape drone runs the length of the seam
      var ht = helper(true);
      helpers.push(ht);
      var x0 = cx - bw * .62, x1 = cx + bw * .62, y = top - bw * .38;
      return ht.flyTo(x0, y, .75, dur(530), 40).then(function () {
        ht.flyTo(x1, y + bw * .12, .75, dur(740));
        return tween(dur(740), function (p) { tape.style.transform = 'scaleX(' + p.toFixed(3) + ')'; }, ease.inOut);
      });
    }).then(function () {
      if (run !== S.run) { return; }
      return wait(dur(140));
    }).then(function () {
      if (run !== S.run) { return; }
      announce('Box sealed. Two drones are lifting it onto the conveyor belt.');
      helpers.forEach(function (h, i) {
        wait(dur(i * 60)).then(function () {
          return h.flyTo(h.x + (h.x < S.W / 2 ? -1 : 1) * S.W * .4, -200, .7, dur(740), 0);
        }).then(function () { h.remove(); });
      });
      return liftToBelt(run);
    }).then(function () {
      if (run !== S.run) { return; }
      return shipOut(run);
    }).then(function () {
      if (run !== S.run) { return; }
      showCTA();
    });
  }

  // Two drones hook tethers to opposite sides, lift the box and set it on the belt
  function liftToBelt(run) {
    var sr = stage.getBoundingClientRect(), top = root.querySelector('.bb-top').getBoundingClientRect();
    var ay = top.top + top.height * .55 - sr.top - box.y;
    var A = { l: { x: top.left + top.width * .06 - sr.left - box.x, y: ay }, r: { x: top.right - top.width * .06 - sr.left - box.x, y: ay } };
    var bw = S.bw, rise = bw * .62, spread = bw * .2, shadow = root.querySelector('.bb-shadow'), pad = root.querySelector('.bb-pad');
    var L = helper(true), R = helper(false);
    function spot(d, a, side) { return { x: a.x + box.x + side * spread, y: Math.max(6, droneYForHook(d, a.y + box.y - rise)) }; }
    function carry() {
      var l = spot(L, A.l, -1), r = spot(R, A.r, 1);
      L.vx = l.x - L.x; L.x = l.x; L.y = l.y;
      R.vx = r.x - R.x; R.x = r.x; R.y = r.y;
    }
    var cv = conveyor.getBoundingClientRect();
    var tx = cv.left - sr.left + cv.width * .3 - S.mouth.x, ty = cv.top - sr.top - S.boxBottom + 2;
    var lifted = -bw * .42;

    return Promise.all([
      L.flyTo(spot(L, A.l, -1).x, spot(L, A.l, -1).y, .8, dur(435), 40),
      R.flyTo(spot(R, A.r, 1).x, spot(R, A.r, 1).y, .8, dur(435), 40)
    ]).then(function () {
      if (run !== S.run) { return; }
      L.token++; R.token++;
      S.tether = { drones: [L, R], a: A, k: 0 };
      return tween(dur(220), function (p) { S.tether.k = p; }, ease.out);
    }).then(function () {
      if (run !== S.run) { return; }
      return tween(dur(460), function (p) {
        moveBox(0, lifted * p, Math.sin(p * Math.PI) * 1.5);
        shadow.style.opacity = (1 - p * .85).toFixed(2);
        pad.style.opacity = (1 - p).toFixed(2);
        carry();
      }, ease.inOut);
    }).then(function () {
      if (run !== S.run) { return; }
      return tween(dur(740), function (p) {
        moveBox(tx * p, lifted + Math.sin(p * Math.PI * 2) * 6, -Math.sin(p * Math.PI) * 5);
        carry();
      }, ease.inOut);
    }).then(function () {
      if (run !== S.run) { return; }
      return tween(dur(370), function (p) {
        moveBox(tx, lifted + (ty - lifted) * p, 0);
        shadow.style.opacity = (.15 + p * .5).toFixed(2);
        carry();
      }, ease.out);
    }).then(function () {
      if (run !== S.run) { return; }
      thud();
      return tween(dur(190), function (p) { S.tether.k = 1 - p; });
    }).then(function () {
      if (run !== S.run) { return; }
      S.tether = null;
      [L, R].forEach(function (h, i) {
        wait(dur(i * 60)).then(function () {
          return h.flyTo(h.x + (i ? 1 : -1) * S.W * .3, -200, .7, dur(435), 0);
        }).then(function () { h.remove(); });
      });
    });
  }

  // The belt runs and carries the box off screen
  function shipOut(run) {
    announce('On the conveyor and on its way.');
    conveyor.classList.add('is-running');
    var x0 = box.x, y0 = box.y, end = S.W - S.mouth.x + S.bw * 1.6;
    return wait(dur(200)).then(function () {
      return tween(dur(1150), function (p) {
        moveBox(x0 + (end - x0) * p * p, y0 + Math.sin(p * 70) * .8, 0);
      });
    }).then(function () {
      if (run !== S.run) { return; }
      $('bb-shipped').classList.add('is-on');
      if (window.Celebrate && !S.reduced) {
        var r = stage.getBoundingClientRect();
        window.Celebrate.confetti({ x: r.right - r.width * .15, y: r.top + r.height * .62, count: 90 });
      }
      return wait(dur(550));
    }).then(function () { conveyor.classList.remove('is-running'); });
  }

  function showCTA() {
    S.state = 'done';
    var cta = $('bb-cta');
    $('bb-cta-title').textContent = 'Your ' + S.city.name + ' box is packed.';
    var packed = $('bb-packed');
    packed.textContent = '';
    S.city.products.forEach(function (p) {
      var li = document.createElement('li');
      li.innerHTML = ProductArt.svg(p);
      packed.appendChild(li);
    });
    cta.hidden = false;
    $('bb-cta-title').focus({ preventScroll: true });
    announce('Your ' + S.city.name + ' box is packed and shipped. Reserve your first real box below.');
  }

  /* ---------- Loading a city ---------- */
  function teardown() {
    S.run += 1;
    S.drones.slice().forEach(function (d) { d.remove(); });
    S.drones = [];
    Array.prototype.forEach.call(stage.querySelectorAll('.bb-falling, .bb-burst'), function (el) { el.remove(); });
    S.focused = null;
    card.hidden = true;
    stage.classList.remove('has-focus');
    $('bb-cta').hidden = true;
    root.querySelector('.bb-shadow').style.opacity = '';
    root.querySelector('.bb-pad').style.opacity = '';
    S.packed = 0;
    resetBox();
  }

  function loadCity(id, withLoader) {
    var city = CITIES.filter(function (c) { return c.id === id; })[0] || CITIES[0];
    teardown();
    var run = S.run;
    S.city = city;
    S.total = city.products.length;
    S.state = 'idle';
    Array.prototype.forEach.call(root.querySelectorAll('[data-city]'), function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.city === city.id));
    });
    buildChrome(city);
    setControls();
    if (window.history.replaceState) {
      try { window.history.replaceState(null, '', 'build.html?city=' + city.id); }
      catch { /* Some file viewers disallow query changes. */ }
    }
    var loader = $('bb-loader');
    var ready = Promise.resolve();
    if (withLoader && !S.reduced) {
      $('bb-loader-text').textContent = 'Dispatching drones to ' + city.name + '…';
      loader.hidden = false;
      ready = wait(520).then(function () { loader.hidden = true; });
    }
    return ready.then(function () {
      if (run !== S.run) { return; }
      if (S.state === "idle" && (S.reduced || S.started || isVisible())) { start(); }
    });
  }

  function isVisible() {
    var r = stage.getBoundingClientRect();
    return r.top < window.innerHeight * .75 && r.bottom > window.innerHeight * .25;
  }

  /* ---------- Pointer: click to select, drag to shake ---------- */
  var drag = null;
  function point(e) {
    var r = stage.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  stage.addEventListener('pointerdown', function (e) {
    var el = e.target.closest('button.bb-drone');
    if (!el || e.button > 0) { return; }
    var d = droneFor(el);
    if (!d || S.state !== 'ready' || (d.mode !== 'hover' && d.mode !== 'focus')) { return; }
    var pt = point(e);
    drag = { d: d, id: e.pointerId, sx: pt.x, sy: pt.y, ox: d.x - pt.x, oy: d.y - pt.y,
      lastX: pt.x, dir: 0, turnX: pt.x, turns: 0, moved: false };
  });

  stage.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) { return; }
    var pt = point(e), d = drag.d;
    if (!drag.moved) {
      if (Math.abs(pt.x - drag.sx) + Math.abs(pt.y - drag.sy) < 8) { return; }
      drag.moved = true;
      d.token++;                                 // take over from any flight in progress
      try { d.el.setPointerCapture(e.pointerId); } catch (err) { /* capture is a nicety */ }
      stage.classList.add('is-dragging');
    }
    var nx = clamp(pt.x + drag.ox, 30, S.W - 30), ny = clamp(pt.y + drag.oy, 30, S.H * .78);
    d.vx = (nx - d.x) * .9;
    d.x = nx; d.y = ny;
    // Count quick changes of direction: four of them shake the product loose
    var dx = pt.x - drag.lastX;
    drag.lastX = pt.x;
    if (Math.abs(dx) > 1.5) {
      var dir = dx > 0 ? 1 : -1;
      if (drag.dir && dir !== drag.dir) {
        if (Math.abs(pt.x - drag.turnX) > 20) { drag.turns += 1; }
        drag.turnX = pt.x;
      }
      drag.dir = dir;
    }
    if (drag.turns >= 4) {
      endDrag(false);
      announce('Shaken loose!');
      drop(d, { fromShake: true });
    }
  });

  function endDrag(returnHome) {
    if (!drag) { return; }
    var d = drag.d, moved = drag.moved;
    drag = null;
    stage.classList.remove('is-dragging');
    if (!moved) { return; }
    S.dragEnd = performance.now();
    if (returnHome && (d.mode === 'hover' || d.mode === 'focus')) {
      var f = d.mode === 'focus' ? focusSpot() : d.slot;
      d.flyTo(f.x, f.y, f.s, dur(600), 20);
    }
  }
  // Focusing a drone near the edge must never scroll the scene sideways
  stage.addEventListener('scroll', function () { stage.scrollLeft = 0; stage.scrollTop = 0; });

  stage.addEventListener('pointerup', function () { endDrag(true); });
  stage.addEventListener('pointercancel', function () { endDrag(true); });

  stage.addEventListener('click', function (e) {
    var el = e.target.closest('button.bb-drone');
    if (!el || performance.now() - S.dragEnd < 350) { return; }
    select(droneFor(el));
  });

  /* ---------- Controls ---------- */
  card.addEventListener('click', function (e) {
    var act = e.target.closest('[data-act]');
    if (!act || !S.focused) { return; }
    if (act.dataset.act === 'drop') { drop(S.focused); }
    if (act.dataset.act === 'back') { unfocus(true); }
  });
  root.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && S.focused) { unfocus(true); }
  });
  list.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (b) { select(droneById(b.dataset.id)); }
  });
  $('bb-packall').addEventListener('click', packAll);
  $('bb-restart').addEventListener('click', function () { loadCity(S.city.id, false).then(function () { if (!S.started) { start(); } }); });

  var pauseBtn = $('bb-pause');
  pauseBtn.addEventListener('click', function () {
    Clock.paused = !Clock.paused;
    Clock.wake();
    pauseBtn.setAttribute('aria-pressed', String(Clock.paused));
    pauseBtn.textContent = Clock.paused ? 'Resume motion' : 'Pause motion';
    stage.classList.toggle('is-paused', Clock.paused);
  });

  // Saved reduced motion should leave packing and product controls usable.
  document.addEventListener('marlowby:motion', function (event) {
    setReduced(event.detail.still || motionQuery.matches);
  });

  var reduceBox = $('bb-reduce');
  function setReduced(on) {
    S.reduced = on;
    reduceBox.checked = on;
    root.classList.toggle('is-reduced', on);
  }
  reduceBox.addEventListener('change', function () { setReduced(reduceBox.checked); });
  function syncMotion() {
    setReduced(motionQuery.matches || Boolean(window.Marlowby && window.Marlowby.isStill()));
  }
  motionQuery.addEventListener('change', syncMotion);
  syncMotion();

  root.querySelector('.bb-cities').addEventListener('click', function (e) {
    var b = e.target.closest('[data-city]');
    if (b && S.city && b.dataset.city !== S.city.id) { loadCity(b.dataset.city, true); }
  });

  $('bb-again').addEventListener('click', function () {
    var i = CITIES.indexOf(S.city);
    loadCity(CITIES[(i + 1) % CITIES.length].id, true);
  });

  var reserve = $('bb-reserve');
  reserve.addEventListener('click', function () {
    var go = function () { window.location.href = 'subscribe.html'; };
    if (window.DroneButton) { window.DroneButton.play(reserve).then(go); } else { go(); }
  });

  /* ---------- Resize, visibility and first run ---------- */
  if ('ResizeObserver' in window) {
    new ResizeObserver(function () {
      if (!S.started) { return; }
      measure();
      S.drones.filter(function (d) { return !d.helper; }).forEach(function (d) {
        d.slot = slotFor(S.city.products.indexOf(d.p), S.total);
        if (d.mode === 'hover') { d.place(d.slot.x, d.slot.y, d.slot.s); }
        if (d.mode === 'focus') { var f = focusSpot(); d.place(f.x, f.y, f.s); }
      });
    }).observe(stage);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      var seen = entries[0].isIntersecting;
      Clock.offscreen = !seen;
      if (seen) Clock.wake();
      stage.classList.toggle('is-offscreen', !seen);
      if (seen && S.city && !S.started && S.state === 'idle') { start(); }
    }, { threshold: .35 }).observe(stage);
  }

  // Wait for the site loading screen (first visit) before the box pops open
  function whenLoaded(fn) {
    if (document.getElementById('site-loader')) {
      document.addEventListener('marlowby:loaded', fn, { once: true });
    } else { fn(); }
  }

  Clock.add(renderAll);
  var wanted = new URLSearchParams(window.location.search).get('city');
  whenLoaded(function () { loadCity(wanted || CITIES[0].id, false); });
})();
