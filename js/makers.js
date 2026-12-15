/* ==========================================================================
   Marlowby: makers.js
   Live filtering of the maker directory by keyword, category and city.
   The result count is a status region, so screen readers announce it.
   ========================================================================== */
(function () {
  'use strict';

  var form = document.getElementById('maker-filters');
  if (!form) { return; }

  var items = Array.prototype.slice.call(document.querySelectorAll('#maker-list > li'));
  var count = document.getElementById('maker-count');
  var empty = document.getElementById('maker-empty');
  var total = items.length;
  var timer;

  // Lowercase and strip accents so "pinon" finds "Piñon"
  function fold(text) {
    return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  }

  items.forEach(function (li) { li.dataset.text = fold(li.dataset.text); });

  // Put each maker's product in their shop window
  if (window.MARLOWBY && window.ProductArt) {
    var products = {};
    window.MARLOWBY.cities.forEach(function (c) { c.products.forEach(function (p) { products[p.name] = p; }); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-art]'), function (win) {
      var p = products[win.dataset.art];
      if (p) { win.innerHTML = window.ProductArt.svg(p); }
    });
  }

  function apply() {
    var words = fold(form.q.value).split(/\s+/).filter(Boolean);
    var category = form.category.value;
    var city = form.city.value;
    var shown = 0;

    items.forEach(function (li) {
      var match = (!category || li.dataset.category === category) &&
        (!city || li.dataset.city === city) &&
        words.every(function (w) { return li.dataset.text.indexOf(w) !== -1; });
      li.hidden = !match;
      if (match) { shown += 1; }
    });

    rememberView({filters:{q:form.q.value, category, city}});
    count.textContent = shown === total
      ? 'Showing all ' + total + ' makers'
      : 'Showing ' + shown + ' of ' + total + ' makers';
    empty.hidden = shown !== 0;
  }

  const filters = history.state?.filters;
  if (filters) {
    form.q.value = filters.q;
    form.category.value = filters.category;
    form.city.value = filters.city;
    apply();
  }

  form.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(apply, 150);   // wait for a pause in typing
  });
  form.addEventListener('change', apply);
  form.addEventListener('reset', function () { setTimeout(apply, 0); });
  form.addEventListener('submit', function (e) { e.preventDefault(); apply(); });
})();
