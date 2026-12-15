/* ==========================================================================
   Marlowby: search.js
   Site search. Scores every page, city box, maker, plan and FAQ in the
   index (js/data.js) and shows ranked results with matches highlighted.
   Results are built with DOM methods and textContent, so a search can
   never inject HTML or script into the page.
   ========================================================================== */
(function () {
  'use strict';

  var data = window.MARLOWBY;
  var input = document.getElementById('q');
  var status = document.getElementById('search-status');
  var list = document.getElementById('results');
  if (!data || !input || !list) { return; }

  var STOP = ['a', 'an', 'and', 'the', 'of', 'to', 'in', 'for', 'is', 'it', 'my', 'on', 'or', 'do', 'i', 'how', 'what', 'can'];

  // Lowercase and remove accents one character at a time, so positions
  // in the folded text line up with the original for highlighting.
  function fold(text) {
    return Array.from(text).map(function (ch) {
      return ch.normalize('NFD').charAt(0).toLowerCase();
    }).join('');
  }

  function terms(query) {
    return fold(query).split(/[^a-z0-9$]+/).filter(function (w) {
      return w.length > 1 && STOP.indexOf(w) === -1;
    });
  }

  function count(haystack, needle) {
    var n = 0, i = haystack.indexOf(needle);
    while (i !== -1 && n < 5) { n += 1; i = haystack.indexOf(needle, i + needle.length); }
    return n;
  }

  function score(entry, words) {
    var title = fold(entry.t), text = fold(entry.x), total = 0, hits = 0;
    words.forEach(function (w) {
      var inTitle = count(title, w), inText = count(text, w);
      if (inTitle || inText) { hits += 1; }
      total += inTitle * 10 + inText * 2;
      if (new RegExp('(^|\\W)' + w).test(title)) { total += 6; }   // whole word at start of a title word
    });
    return { score: total, hits: hits };
  }

  // Wrap each match in <mark>, building nodes instead of HTML strings
  function highlight(text, words) {
    var folded = fold(text), frag = document.createDocumentFragment(), pos = 0;
    var re = new RegExp(words.map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|'), 'g');
    var m;
    while ((m = re.exec(folded)) !== null) {
      if (m.index > pos) { frag.appendChild(document.createTextNode(text.slice(pos, m.index))); }
      var mark = document.createElement('mark');
      mark.textContent = text.slice(m.index, m.index + m[0].length);
      frag.appendChild(mark);
      pos = m.index + m[0].length;
    }
    if (pos < text.length) { frag.appendChild(document.createTextNode(text.slice(pos))); }
    return frag;
  }

  // A short excerpt centered on the first match
  function snippet(text, words) {
    var folded = fold(text), first = -1;
    words.forEach(function (w) {
      var i = folded.indexOf(w);
      if (i !== -1 && (first === -1 || i < first)) { first = i; }
    });
    if (text.length <= 170 || first < 60) { return text.length > 170 ? text.slice(0, 167) + '…' : text; }
    var start = text.lastIndexOf(' ', first - 50) + 1;
    var out = text.slice(start, start + 165);
    return '…' + out + (start + 165 < text.length ? '…' : '');
  }

  function render(query) {
    var words = terms(query);
    list.textContent = '';
    if (!words.length) {
      status.textContent = 'Type a word above, or try one of the popular searches.';
      return;
    }
    var ranked = data.index.map(function (entry) {
      var s = score(entry, words);
      return { entry: entry, score: s.score, hits: s.hits };
    }).filter(function (r) { return r.score > 0; });

    // Prefer results that match every word; fall back to any word
    var all = ranked.filter(function (r) { return r.hits === words.length; });
    var results = (all.length ? all : ranked).sort(function (a, b) { return b.score - a.score; }).slice(0, 20);

    if (!results.length) {
      status.textContent = 'No results for "' + query + '". Try a city name, a product like honey, or a word like gift.';
      return;
    }
    status.textContent = results.length + (results.length === 1 ? ' result' : ' results') + ' for "' + query + '"';

    results.forEach(function (r) {
      var e = r.entry;
      var li = document.createElement('li');
      li.className = 'result';
      var tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = e.k;
      var h = document.createElement('h2');
      var a = document.createElement('a');
      a.href = e.u;
      a.appendChild(highlight(e.t, words));
      h.appendChild(a);
      var p = document.createElement('p');
      p.appendChild(highlight(snippet(e.x, words), words));
      var url = document.createElement('p');
      url.className = 'url';
      url.textContent = e.u;
      li.appendChild(tag);
      li.appendChild(h);
      li.appendChild(p);
      li.appendChild(url);
      list.appendChild(li);
    });
  }

  var query = (new URLSearchParams(window.location.search).get('q') || '').trim().slice(0, 100);
  if (history.state?.searchText != null) query = history.state.searchText;
  input.value = query;
  if (query) { document.title = 'Search results for "' + query + '" | Marlowby'; }
  render(query);
  list.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link) rememberView({result:link.getAttribute('href')});
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted || !history.state?.result) return;
    const link = Array.from(list.querySelectorAll('a')).find(a => a.getAttribute('href') === history.state.result);
    if (link) {
      link.focus({preventScroll:true});
      link.scrollIntoView({block:'center',behavior:'instant'});
    }
  });
  let debounce;
  input.addEventListener('input', function () {
    clearTimeout(debounce);
    debounce = setTimeout(function () {
      const text = input.value.trim().slice(0,100);
      rememberView({searchText:text,result:null});
      document.title = text ? 'Search results for "' + text + '" | Marlowby' : 'Search | Marlowby';
      render(text);
    }, 140);
  });
})();
