/* ==========================================================================
   Marlowby: cities.js
   "Explore the route". Choosing a city (pin, city button or link) sends a
   delivery truck along the dotted route to that city, lights up the leg
   it travels, pulses the destination pin and slides the side panel over
   to that city's products and local businesses.
   ========================================================================== */
(function () {
  'use strict';

  var data = window.MARLOWBY;
  var map = document.querySelector('.route-map');
  var panel = document.getElementById('map-panel');
  if (!data || !map || !panel) { return; }

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var route = map.querySelector('.route-line');
  var done = map.querySelector('.route-done');
  var truck = map.querySelector('.map-truck');
  var total = route.getTotalLength();
  var byId = {};
  data.cities.forEach(function (c) { byId[c.id] = c; });

  // How far along the route each city sits
  var at = {};
  data.cities.forEach(function (c) {
    var best = 0, bestD = Infinity;
    for (var l = 0; l <= total; l += 3) {
      var p = route.getPointAtLength(l);
      var d = (p.x - c.x) * (p.x - c.x) + (p.y - c.y) * (p.y - c.y);
      if (d < bestD) { bestD = d; best = l; }
    }
    at[c.id] = best;
  });

  var pos = at[data.cities[0].id];
  var current = null;
  var trip = 0;

  function still() { return reduce.matches || (window.Marlowby && window.Marlowby.isStill()); }

  /** Draw the truck at a distance along the route, facing its direction of travel. */
  function placeTruck(l, dir) {
    var p = route.getPointAtLength(l);
    var a = route.getPointAtLength(Math.max(0, l - 3));
    var b = route.getPointAtLength(Math.min(total, l + 3));
    var dx = (b.x - a.x) * dir, dy = (b.y - a.y) * dir;
    var flip = dx < 0;
    var angle = (flip ? Math.atan2(-dy, -dx) : Math.atan2(dy, dx)) * 180 / Math.PI;
    angle = Math.max(-32, Math.min(32, angle));
    truck.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') rotate(' + angle.toFixed(1) + ') scale(' + (flip ? -1 : 1) + ' 1)');
  }

  /** Light up the leg of the route between two distances. */
  function lightLeg(from, to) {
    var start = Math.min(from, to), len = Math.abs(to - from);
    done.style.strokeDasharray = len.toFixed(1) + ' ' + total.toFixed(1);
    done.style.strokeDashoffset = (-start).toFixed(1);
  }

  function travel(id) {
    var from = pos, to = at[id], dir = to >= from ? 1 : -1, myTrip = ++trip;
    var ms = still() ? 0 : Math.max(600, Math.min(2600, Math.abs(to - from) * 2.4));
    var t0 = performance.now();
    function step(now) {
      if (myTrip !== trip) { return; }
      var p = ms && !still() ? Math.min(1, (now - t0) / ms) : 1;
      var e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      pos = from + (to - from) * e;
      placeTruck(pos, dir);
      lightLeg(from, pos);
      if (p < 1) { window.requestAnimationFrame(step); }
    }
    window.requestAnimationFrame(step);
  }

  function part(name) { return panel.querySelector('[data-panel="' + name + '"]'); }

  function stateShape(c) {
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'state-shape');
    svg.setAttribute('viewBox', c.vb);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', c.path);
    var dot = document.createElementNS(SVG_NS, 'circle');
    dot.setAttribute('cx', c.x);
    dot.setAttribute('cy', c.y);
    dot.setAttribute('r', c.r);
    svg.appendChild(path);
    svg.appendChild(dot);
    return svg;
  }

  function fill(c) {
    part('no').textContent = 'Box No. ' + c.no + (c.no === '001' ? ' · Launch box' : '');
    part('shape').textContent = '';
    part('shape').appendChild(stateShape(c));
    part('name').textContent = c.name + ', ' + c.st;
    part('theme').textContent = c.theme;

    var products = part('products');
    products.textContent = '';
    c.products.forEach(function (p) {
      var li = document.createElement('li');
      if (window.ProductArt) { li.innerHTML = window.ProductArt.svg(p); }
      li.appendChild(document.createTextNode(p.name));     // text, never HTML
      products.appendChild(li);
    });

    var makers = part('makers');
    makers.textContent = '';
    c.products.forEach(function (p) {
      var li = document.createElement('li');
      li.innerHTML = '<svg class="icon icon--sm" aria-hidden="true" focusable="false"><use href="#i-store"></use></svg>';
      if (p.profile) {
        var a = document.createElement('a');
        a.href = 'makers.html#story-' + p.id;
        a.textContent = p.maker;
        li.appendChild(a);
      } else {
        li.appendChild(document.createTextNode(p.maker));
      }
      makers.appendChild(li);
    });

    part('link').href = '#box-' + c.id;
    part('link').textContent = 'See the full ' + c.name + ' box';
    part('pack').href = 'build.html?city=' + c.id;
    document.getElementById('panel-status').textContent = 'Showing ' + c.name + ', ' + c.state;
  }

  function highlight(id) {
    Array.prototype.forEach.call(document.querySelectorAll('.route-map [data-city], .city-chips [data-city]'), function (el) {
      el.classList.toggle('is-active', el.dataset.city === id);
      if (el.closest('.city-chips')) { el.setAttribute('aria-current', el.dataset.city === id ? 'true' : 'false'); }
    });
    Array.prototype.forEach.call(document.querySelectorAll('.city-card'), function (card) {
      card.classList.toggle('is-active', card.id === 'box-' + id);
    });
  }

  var panelTimer;
  function select(id, instant) {
    var c = byId[id];
    if (!c || id === current) { return; }
    clearTimeout(panelTimer);
    current = id;
    highlight(id);
    if (instant) { pos = at[id]; placeTruck(pos, 1); lightLeg(pos, pos); fill(c); return; }
    travel(id);
    if (still()) { panel.classList.remove("is-leaving"); fill(c); return; }
    // Slide the old city out, then the new one in
    panel.classList.add('is-leaving');
    panelTimer = window.setTimeout(function () {
      fill(c);
      panel.classList.remove('is-leaving');
      panel.classList.add('is-entering');
      void panel.offsetWidth;
      panel.classList.remove('is-entering');
    }, 230);
  }

  document.addEventListener('click', function (e) {
    var pin = e.target.closest('.route-map [data-city], .city-chips [data-city]');
    if (!pin) { return; }
    e.preventDefault();          // stay on the map; the panel shows the preview
    select(pin.dataset.city);
  });

  function fromHash() {
    var match = /^#box-([a-z-]+)$/.exec(window.location.hash);
    if (match && byId[match[1]]) { select(match[1]); }
  }
  window.addEventListener('hashchange', fromHash);

  select(data.cities[0].id, true);
  if (/^#box-/.test(window.location.hash)) { window.setTimeout(fromHash, 300); }
})();
