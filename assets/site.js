var SITE_URL = 'https://freejoshuawong.org'; // see SITE in tools/build.py
// Free Joshua Wong — shared scripts
(function () {
  // Mobile menu
  var nav = document.querySelector('nav.top');
  var mb = document.querySelector('.menu-btn');
  if (nav && mb) mb.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    mb.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // Copy buttons: data-target="id" copies that element's text; otherwise the sibling <p>; data-copy copies a literal value
  document.querySelectorAll('.copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var t = btn.getAttribute('data-target');
      var text = btn.getAttribute('data-copy') ||
        (t ? document.getElementById(t).innerText : btn.parentNode.querySelector('p').innerText);
      flashCopy(btn, text);
    });
  });

  function flashCopy(btn, text) {
    var orig = btn.textContent;
    function ok() { btn.textContent = 'Copied'; btn.classList.add('done'); setTimeout(function () { btn.textContent = orig; btn.classList.remove('done'); }, 1600); }
    try { navigator.clipboard.writeText(text).then(ok, function () { btn.textContent = 'Select & copy'; }); }
    catch (e) { btn.textContent = 'Select & copy'; }
  }

  // Film: load YouTube only when someone presses play (privacy-enhanced, no cookies until then)
  document.querySelectorAll('.screen.yt').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + b.getAttribute('data-yt') + '?autoplay=1&rel=0';
      f.title = 'Joshua: Prisoner vs. Superpower';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.className = 'yt-frame';
      b.replaceWith(f);
    });
  });

  // Share links
  window.shareRow = function (url, text) {
    var u = encodeURIComponent(url), t = encodeURIComponent(String(text).replace(/\s*#(Free)?JoshuaWong/g, '') + ' #FreeJoshuaWong #JoshuaWong');
    return '<div class="share-row"><span class="lbl">Share</span>' +
      '<a class="sh" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=' + t + '&url=' + u + '">X</a>' +
      '<a class="sh" target="_blank" rel="noopener" href="https://wa.me/?text=' + t + '%20' + u + '">WhatsApp</a>' +
      '<a class="sh" target="_blank" rel="noopener" href="https://www.linkedin.com/sharing/share-offsite/?url=' + u + '">LinkedIn</a>' +
      '<button class="sh" type="button" data-link="' + url.replace(/"/g, '&quot;') + '">Copy link</button></div>';
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button.sh[data-link]');
    if (b) flashCopy(b, b.getAttribute('data-link'));
  });

  // Static share rows: <div data-share data-url="" data-text=""></div>
  document.querySelectorAll('[data-share]').forEach(function (el) {
    el.innerHTML = window.shareRow(el.getAttribute('data-url') || location.href, el.getAttribute('data-text') || document.title);
  });

  // Press cards
  var grid = document.getElementById('press-grid');
  if (grid && window.PRESS) {
    var limit = parseInt(grid.getAttribute('data-limit') || '0', 10);
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var render = function (f) {
      var items = window.PRESS.filter(function (p) { return f === 'all' || p.type === f; });
      if (f === 'all' && !limit) { // one featured piece at the top, the rest newest first
        var fi = items.findIndex(function (p) { return p.feature; });
        if (fi > 0) items = [items[fi]].concat(items.slice(0, fi), items.slice(fi + 1));
      }
      if (limit) items = items.slice(0, limit);
      grid.innerHTML = items.map(function (p, i) {
        var label = { opinion: 'Opinion', news: 'News', rights: 'Rights groups' }[p.type];
        var feat = p.feature && f === 'all' && !limit;
        return '<article class="pcard' + (feat ? ' feature' : '') + '">' +
          '<div class="outlet">' + esc(p.outlet) + (p.paywall ? '<span class="pay" title="This outlet may ask you to subscribe">Subscription</span>' : '') + '</div>' +
          '<div class="meta">' + esc(p.date) + ' · ' + label + (p.by ? ' · ' + esc(p.by) : '') + '</div>' +
          '<h3><a href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(p.title) + '</a></h3>' +
          '<div class="foot"><a class="read" href="' + esc(p.url) + '" target="_blank" rel="noopener">Read at ' + esc(p.outlet) + ' →</a>' +
          window.shareRow(p.url, p.title) + '</div></article>';
      }).join('');
    };
    render('all');
    document.querySelectorAll('.chip').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('.chip').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true'); render(b.getAttribute('data-f'));
      });
    });
  }

  // Tabs (newsroom): #coverage, #releases, #letters, #presskit
  var tabs = document.querySelectorAll('.tabs a');
  if (tabs.length) {
    var show = function () {
      var id = (location.hash || '#' + tabs[0].getAttribute('href').slice(1)).slice(1);
      if (!document.getElementById('panel-' + id)) id = tabs[0].getAttribute('href').slice(1);
      tabs.forEach(function (a) { a.setAttribute('aria-selected', a.getAttribute('href') === '#' + id ? 'true' : 'false'); });
      document.querySelectorAll('.panel').forEach(function (p) { p.hidden = p.id !== 'panel-' + id; });
    };
    window.addEventListener('hashchange', show); show();
  }
})();

// ===== Coverage wall (newsroom) =====
(function () {
  var list = document.getElementById('cov-list');
  if (!list || !window.PRESS) return;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var nice = function (d) { var p = d.split('-'); return (+p[2]) + ' ' + months[+p[1] - 1] + ' ' + p[0]; };
  var label = { news: 'News', opinion: 'Opinion', rights: 'Rights group' };
  var items = window.PRESS.map(function (p) { if (!p.moment) p.moment = 'ongoing'; return p; }).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
  var state = { moment: 'all', type: 'all', q: '' };

  // headline numbers
  var outlets = {}; items.forEach(function (p) { outlets[p.outlet.split(' / ')[0]] = 1; });
  var regions = {}; items.forEach(function (p) { if (p.region !== 'Global') regions[p.region] = 1; });
  document.getElementById('cov-stats').innerHTML =
    '<div><b>' + items.length + '</b><span>reports</span></div>' +
    '<div><b>' + Object.keys(outlets).length + '</b><span>outlets</span></div>' +
    '<div><b>' + Object.keys(regions).length + '</b><span>regions of the world</span></div>' +
    '<div><b>' + items.filter(function (p) { return p.moment === 'sentence'; }).length + '</b><span>since the sentence on 5 Nov</span></div>';

  // ticker: newest twelve headlines, doubled for a seamless loop
  var tk = items.slice(0, 12).map(function (p) { return '<span class="tk"><b>' + esc(p.outlet) + '</b>' + esc(p.title) + '</span>'; }).join('');
  document.getElementById('ticker').innerHTML = tk + tk;

  // moment buttons with counts
  var mEl = document.getElementById('moments');
  var count = function (id) { return items.filter(function (p) { return id === 'all' || p.moment === id; }).length; };
  mEl.innerHTML = '<button class="mo" data-m="all" aria-pressed="true"><span class="w">June 2025 to now</span><span class="l">Everything</span><span class="c">' + count('all') + '</span></button>' +
    window.MOMENTS.filter(function (m) { return m.id === 'ongoing'; }).concat(window.MOMENTS.filter(function (m) { return m.id !== 'ongoing'; }).reverse()).map(function (m) {
      return '<button class="mo" data-m="' + m.id + '" aria-pressed="false"><span class="w">' + m.when + '</span><span class="l">' + m.label + '</span><span class="c">' + count(m.id) + '</span></button>';
    }).join('');

  function render() {
    var q = state.q.toLowerCase();
    var shown = items.filter(function (p) { return (state.moment === 'all' || p.moment === state.moment) && (state.type === 'all' || p.type === state.type) && (!q || (p.outlet + ' ' + p.title + ' ' + (p.by || '')).toLowerCase().indexOf(q) > -1); });
    var feat = document.getElementById('cov-feature');
    var f = !q && (state.moment === 'all' || state.moment === 'sentence') && state.type !== 'news' && state.type !== 'rights' ? items.filter(function (p) { return p.feature; })[0] : null;
    feat.innerHTML = f ? '<a class="cov-feat" href="' + esc(f.url) + '" target="_blank" rel="noopener"><span class="o">' + esc(f.outlet) + (f.by ? ', ' + esc(f.by) : '') + '</span><span class="h">' + esc(f.title) + '</span><span class="d">' + nice(f.date) + (f.paywall ? '<span class="pay">Subscription</span>' : '') + '</span></a>' : '';
    if (f) shown = shown.filter(function (p) { return p !== f; });
    var html = '', last = '';
    shown.forEach(function (p) {
      if (p.date !== last) {
        var n = shown.filter(function (q) { return q.date === p.date; }).length;
        html += (last ? '</div>' : '') + '<div class="day"><h3 class="day-h">' + nice(p.date) + '<span>' + n + (n === 1 ? ' report' : ' reports') + '</span></h3>';
        last = p.date;
      }
      html += '<article class="row"><div class="o">' + esc(p.outlet) + '<span class="tag">' + label[p.type] + ' · ' + esc(p.region) + '</span></div>' +
        '<h4><a href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(p.title) + '</a>' + (p.paywall ? '<span class="pay">Subscription</span>' : '') + (p.by ? '<span class="by">' + esc(p.by) + '</span>' : '') + '</h4>' +
        window.shareRow(p.url, p.title) + '</article>';
    });
    list.innerHTML = html ? html + '</div>' : '<p class="empty">Nothing here yet for that combination. Try Everything.</p>';
  }
  render();
  var qEl = document.getElementById('cov-q');
  if (qEl) qEl.addEventListener('input', function () { state.q = qEl.value.trim(); render(); });
  mEl.addEventListener('click', function (e) {
    var b = e.target.closest('.mo'); if (!b) return;
    mEl.querySelectorAll('.mo').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
    b.setAttribute('aria-pressed', 'true'); state.moment = b.getAttribute('data-m'); render();
  });
  document.querySelectorAll('.cov-bar .chip').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.cov-bar .chip').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true'); state.type = b.getAttribute('data-t'); render();
    });
  });
})();

// ===== Day counters: whole calendar days in UK time since a date, so every count on the site agrees =====
window.daysSince = function (iso) {
  var t;
  try { t = new Intl.DateTimeFormat('en-CA', {timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit'}).format(new Date()); }
  catch (e) { var n = new Date(); t = n.getFullYear() + '-' + (n.getMonth() + 1) + '-' + n.getDate(); }
  var a = iso.split('-'), b = t.split('-');
  return Math.round((Date.UTC(+b[0], +b[1] - 1, +b[2]) - Date.UTC(+a[0], +a[1] - 1, +a[2])) / 864e5);
};
document.querySelectorAll('[data-since]').forEach(function (el) {
  var d = window.daysSince(el.getAttribute('data-since'));
  if (d >= 0) el.textContent = d;
});

/* Parliament record filter */
(function () {
  var chips = document.querySelectorAll('.rec-bar .chip');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var k = c.getAttribute('data-k');
      chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
      document.querySelectorAll('.rec').forEach(function (r) { r.hidden = k !== 'all' && r.getAttribute('data-k') !== k; });
    });
  });
})();

/* Voices wall */
(function () {
  var wall = document.getElementById('vwall');
  if (!wall || !window.VOICES) return;
  var V = window.VOICES.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
  var M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var KIND = {parliament:'Parliamentarian', government:'Government', rights:'Rights group', social:'On social media'};
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function d(s) { var p = s.split('-'); return +p[2] + ' ' + M[+p[1] - 1] + ' ' + p[0]; }
  var countries = {}; V.forEach(function (v) { if (v.country && v.country !== 'Global') countries[v.country] = 1; });
  var st = document.getElementById('v-stats');
  if (st) st.innerHTML = '<b>' + V.length + '</b> voices &nbsp;·&nbsp; <b>' + Object.keys(countries).length + '</b> countries and blocs, plus global rights groups';
  function card(v) {
      var size = v.quote.length < 40 ? ' big' : (v.quote.length < 75 ? ' mid' : '');
      var ext = /^https?:/.test(v.url) ? ' target="_blank" rel="noopener"' : '';
      var slug = v.id || (v.who + '-' + v.date).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      var page = 'voices/' + slug + '.html', full = SITE_URL + '/' + page;
      var t = '“' + v.quote + '” — ' + v.who + ' #FreeJoshuaWong #JoshuaWong';
      return '<figure class="vq k-' + v.kind + size + '">' +
        '<div class="vq-top"><span class="vq-where">' + esc(v.where) + '</span><span class="vq-date">' + d(v.date) + '</span></div>' +
        '<a class="vq-q" href="' + page + '"><blockquote>' + esc(v.quote) + '</blockquote></a>' +
        '<figcaption><b>' + esc(v.who) + '</b><span>' + esc(v.role) + (v.country && v.country !== 'Global' ? ' · ' + esc(v.country) : '') + '</span></figcaption>' +
        '<div class="vq-links"><a href="' + esc(v.url) + '"' + ext + '>' + (v.via ? 'As reported by ' + esc(v.via) : (/On (X|Twitter)/.test(v.where) ? 'See the post' : 'Original')) + '</a>' +
        (v.watch ? '<a href="' + esc(v.watch) + '">Watch</a>' : '') +
        '</div><div class="vq-share"><span>Share</span>' +
        '<a href="https://twitter.com/intent/tweet?text=' + encodeURIComponent(t) + '&url=' + encodeURIComponent(full) + '" target="_blank" rel="noopener">X</a>' +
        '<a href="https://wa.me/?text=' + encodeURIComponent(t + ' ' + full) + '" target="_blank" rel="noopener">WhatsApp</a>' +
        '<a href="https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(full) + '" target="_blank" rel="noopener">LinkedIn</a>' +
        '<button type="button" class="sh" data-link="' + full + '">Copy link</button>' +
        '<a href="images/quotes/' + slug + '.jpg" download>Image</a></div></figure>';
  }
  var soc = document.getElementById('vsocial');
  if (soc) soc.innerHTML = V.filter(function (v) { return v.kind === 'social'; }).map(card).join('');
  function render(k) {
    wall.innerHTML = V.filter(function (v) { return v.kind !== 'social' && v.kind !== 'government' && (k === 'all' || v.kind === k); }).map(card).join('');
  }
  var chips = document.querySelectorAll('.v-bar .chip');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
      render(c.getAttribute('data-k'));
    });
  });
  render('all');
})();

/* Socials wall */
(function () {
  var wall = document.getElementById('s-wall');
  if (!wall || !window.SOCIALS) return;
  var S = window.SOCIALS.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
  var M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var G = {uk:'UK politicians', world:'Politicians worldwide', gov:'Governments', campaign:'Campaigners & rights groups', media:'Media'};
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function d(s, month) { var p = s.split('-'), y = +p[0]; return month ? M[+p[1] - 1] + ' ' + y : +p[2] + ' ' + M[+p[1] - 1] + (y !== 2026 ? ' ' + y : ''); }
  function initials(n) { return n.replace(/\(.*?\)|Sir |Lord |Senator |Secretary |The /g, '').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }
  function body(t) {
    return esc(t).replace(/(#\w+)/g, '<span class="s-tag">$1</span>').replace(/(@\w+)/g, '<span class="s-tag">$1</span>')
      .replace(/Joshua Wong/g, '<mark>Joshua Wong</mark>').replace(/\n/g, '<br>');
  }
  function card(p, lead) {
    var link = p.url || (p.handle ? 'https://x.com/' + p.handle : p.profile);
    var here = SITE_URL + '/voices.html#' + p.id;
    var t = p.name + ' on #FreeJoshuaWong #JoshuaWong';
    var src = p.via
      ? '<a href="' + esc(p.viaUrl) + '" target="_blank" rel="noopener">Posted on ' + esc(p.platform || 'X') + ' · as reported by ' + esc(p.via) + '</a>'
      : '<a href="' + esc(link) + '" target="_blank" rel="noopener">' + (p.url ? 'See the post on X' : (p.handle ? 'See @' + esc(p.handle) + ' on X' : 'Visit their site')) + '</a>';
    var lk = p.link ? (p.link.url
      ? '<a class="s-link" href="' + esc(p.link.url) + '"' + (/^https?:/.test(p.link.url) ? ' target="_blank" rel="noopener"' : '') + '><small>' + esc(p.link.site) + '</small>' + esc(p.link.title) + '</a>'
      : '<div class="s-link"><small>' + esc(p.link.site) + '</small>' + esc(p.link.title) + '</div>') : '';
    return '<article class="s-post g-' + p.group + (lead ? ' s-lead' : '') + '" id="' + esc(p.id) + '">' +
      (lead ? '<div class="s-lead-k">In his own words · a letter from prison</div>' : '') +
      '<header><span class="s-av">' + initials(p.name) + '</span><div><b>' + esc(p.name) + '</b><span>' +
      (p.handle ? '@' + esc(p.handle) + ' · ' : (p.platform ? esc(p.platform) + ' · ' : '')) + d(p.date, p.month) + '</span>' + (p.role ? '<em>' + esc(p.role) + '</em>' : '') + '</div></header>' +
      '<p class="s-text">' + body(p.text) + '</p>' + lk +
      '<footer>' + src + '<span class="s-sh">' +
      '<a href="https://twitter.com/intent/tweet?text=' + encodeURIComponent(t) + '&url=' + encodeURIComponent(here) + '" target="_blank" rel="noopener">Share</a>' +
      '<button type="button" class="sh" data-link="' + here + '">Copy link</button></span></footer></article>';
  }
  var lead = S.filter(function (p) { return p.joshua; })[0];
  if (lead) document.getElementById('s-lead').innerHTML = card(lead, true);
  var rest = S.filter(function (p) { return p !== lead; });
  var counts = {}; rest.forEach(function (p) { counts[p.group] = (counts[p.group] || 0) + 1; });
  var bar = document.getElementById('s-bar');
  bar.innerHTML = '<button class="chip" data-g="all" aria-pressed="true">Everyone <i>' + rest.length + '</i></button>' +
    Object.keys(G).filter(function (g) { return counts[g]; }).map(function (g) { return '<button class="chip" data-g="' + g + '" aria-pressed="false">' + G[g] + ' <i>' + counts[g] + '</i></button>'; }).join('');
  var pol = rest.filter(function (p) { return p.group === 'uk' || p.group === 'world'; }).length;
  document.getElementById('s-stats').innerHTML = '<b>' + rest.length + '</b> posts &nbsp;·&nbsp; <b>' + pol + '</b> from parliamentarians';
  var W = [['all','All years'],['now','Since the new charge (2025–)'],['before','Earlier years (2016–2024)']];
  var wb = document.createElement('div'); wb.className = 'filters s-when'; wb.setAttribute('role','group'); wb.setAttribute('aria-label','Filter by year');
  wb.innerHTML = W.map(function (w, i) { return '<button class="chip" data-w="' + w[0] + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + w[1] + '</button>'; }).join('');
  bar.parentNode.insertBefore(wb, bar.nextSibling);
  var st = {g: 'all', w: 'all'};
  function render() {
    wall.innerHTML = rest.filter(function (p) {
      return (st.g === 'all' || p.group === st.g) && (st.w === 'all' || (st.w === 'now' ? p.date >= '2025-06' : p.date < '2025-06'));
    }).map(function (p) { return card(p); }).join('') || '<p class="empty">Nothing for that combination yet.</p>';
  }
  bar.addEventListener('click', function (e) {
    var c = e.target.closest('.chip'); if (!c) return;
    bar.querySelectorAll('.chip').forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
    st.g = c.getAttribute('data-g'); render();
  });
  wb.addEventListener('click', function (e) {
    var c = e.target.closest('.chip'); if (!c) return;
    wb.querySelectorAll('.chip').forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
    st.w = c.getAttribute('data-w'); render();
  });
  render();
  if (location.hash) { var el = document.getElementById(location.hash.slice(1)); if (el) { el.classList.add('s-hl'); el.scrollIntoView({block: 'center'}); } }
})();

// ===== Postcode box: find the person's MP (UK Parliament Members API), then open an email with the letter filled in =====
document.querySelectorAll('form[data-mp]').forEach(function (f) {
  var API = 'https://members-api.parliament.uk/api/';
  var SUBJECT = 'Joshua Wong: please ask the Government to summon the Chinese Ambassador';
  var q = function (s) { return f.querySelector(s); };
  var input = q('input[name=pc]'), btn = q('button[type=submit]'), err = q('.pc-err'), ok = q('.pc-ok');
  var label = btn.textContent, letter = '';
  function fail(msg) { err.textContent = msg; err.hidden = false; ok.hidden = true; }
  function getJSON(u) { return fetch(u, {headers: {Accept: 'application/json'}}).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  q('.pc-copy').addEventListener('click', function () {
    var b = this;
    try { navigator.clipboard.writeText(letter).then(function () { b.textContent = 'letter copied'; }); } catch (e) {}
  });
  // Some email apps ignore the pre-filled text, so copy the letter as well whenever an email button is pressed
  f.querySelectorAll('.pc-mail, .pc-gmail, .pc-outlook').forEach(function (a) {
    a.addEventListener('click', function () {
      try { if (navigator.clipboard && letter) navigator.clipboard.writeText(letter); } catch (e) {}
      var n = q('.pc-pasted'); if (n) n.hidden = false;
    });
  });
  f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var pc = input.value.replace(/\s+/g, ' ').trim().toUpperCase();
    if (!/^[A-Z]{1,2}[0-9][0-9A-Z]? ?[0-9][A-Z]{2}$/.test(pc)) { fail('Please enter a full UK postcode, for example SW1A 1AA.'); return; }
    err.hidden = true; btn.disabled = true; btn.textContent = 'Finding your MP…';
    var mp;
    getJSON(API + 'Location/Constituency/Search?take=1&searchText=' + encodeURIComponent(pc))
      .then(function (d) {
        var c = d.items && d.items[0] && d.items[0].value;
        var m = c && c.currentRepresentation && c.currentRepresentation.member && c.currentRepresentation.member.value;
        if (!m) throw new Error('notfound');
        mp = {id: m.id, name: m.nameDisplayAs, title: m.nameFullTitle || m.nameDisplayAs, seat: c.name,
              party: m.latestParty ? m.latestParty.name : ''};
        return getJSON(API + 'Members/' + mp.id + '/Contact');
      })
      .then(function (d) {
        var list = (d.value || []).filter(function (x) { return x.email; });
        var pick = list.filter(function (x) { return /parliament/i.test(x.type || ''); })[0] || list[0];
        mp.email = pick ? pick.email.trim() : '';
        var tpl = document.getElementById('tpl');
        letter = (tpl ? tpl.textContent.trim() : '').replace('[MP name]', mp.name);
        var s = encodeURIComponent(SUBJECT), b = encodeURIComponent(letter.replace(/\r?\n/g, '\r\n')), to = encodeURIComponent(mp.email);
        q('.pc-mp').textContent = 'Your MP is ' + mp.title + (mp.party ? ' (' + mp.party + ')' : '') + ', ' + mp.seat + '.';
        q('.pc-mail').href = 'mailto:' + mp.email + '?subject=' + s + '&body=' + b;
        q('.pc-mail').textContent = 'Email ' + mp.name;
        q('.pc-gmail').href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + to + '&su=' + s + '&body=' + b;
        q('.pc-outlook').href = 'https://outlook.live.com/mail/0/deeplink/compose?to=' + to + '&subject=' + s + '&body=' + b;
        q('.pc-addr').textContent = mp.email || 'your MP (contact details at members.parliament.uk)';
        ok.hidden = false;
        q('.pc-mail').focus();
      })
      .catch(function (e) {
        fail(e && e.message === 'notfound'
          ? 'We couldn’t find an MP for that postcode. Please check it and try again.'
          : 'Sorry, we couldn’t reach UK Parliament’s MP finder just now. Please try again, or copy the letter and find your MP at members.parliament.uk.');
      })
      .then(function () { btn.disabled = false; btn.textContent = label; });
  });
});

// ===== Messages for Joshua =====
(function () {
  var form = document.querySelector('.mw-form'); if (!form) return;
  var ta = document.getElementById('mw-msg'), left = document.getElementById('mw-left');
  function upd() { left.textContent = 600 - ta.value.length; }
  ta.addEventListener('input', upd);
  form.querySelectorAll('[data-start]').forEach(function (b) {
    b.addEventListener('click', function () {
      var base = ta.value.trim() ? ta.value.replace(/\s*$/, '\n\n') : '';
      ta.value = base + b.getAttribute('data-start'); ta.focus(); upd();
    });
  });
  if (/[?&]sent=1/.test(location.search)) { var s = document.getElementById('sent'); if (s) s.hidden = false; }
  var wall = document.getElementById('mw-wall'), M = window.MESSAGES || [];
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  wall.innerHTML = M.length ? M.map(function (m) {
    return '<figure class="mw-card"><blockquote>' + esc(m.text).replace(/\n/g, '<br>') + '</blockquote><figcaption>' + esc(m.name) + ', ' + esc(m.place) + '</figcaption></figure>';
  }).join('') : '<figure class="mw-card mw-ghost"><blockquote>Your words could be the first thing he reads here.</blockquote><figcaption>You, wherever you are</figcaption></figure><figure class="mw-card mw-ghost g2"><blockquote>A song, a book, a view from your window…</blockquote><figcaption>Anyone, anywhere</figcaption></figure><figure class="mw-card mw-ghost g3"><blockquote>Tell him what gives you hope.</blockquote><figcaption>Be one of the first</figcaption></figure>';
})();

// ===== Home: strip of approved messages (only shows once there are some) =====
(function () {
  var sec = document.getElementById('h4-msgs'), row = document.getElementById('h4-msgs-row'), M = window.MESSAGES || [];
  if (!sec || !row || !M.length) return;
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  row.innerHTML = M.slice(0, 6).map(function (m) {
    var t = m.text.length > 180 ? m.text.slice(0, 177).replace(/\s+\S*$/, '') + '…' : m.text;
    return '<figure class="mw-card"><blockquote>' + esc(t) + '</blockquote><figcaption>' + esc(m.name) + ', ' + esc(m.place) + '</figcaption></figure>';
  }).join('');
  sec.hidden = false;
})();

// Write to Joshua: send the message to the campaign inbox (Web3Forms) for reading and approval
(function () {
  var f = document.querySelector('.mw-form'); if (!f) return;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var b = f.querySelector('button[type=submit]'), s = document.getElementById('sent');
    b.disabled = true; b.textContent = 'Sending…';
    fetch(f.action, { method: 'POST', headers: { 'Accept': 'application/json' }, body: new FormData(f) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.success) { f.reset(); var l = document.getElementById('mw-left'); if (l) l.textContent = '600';
          s.textContent = 'Thank you. Your message is on its way, and will appear on the wall once it has been read.'; }
        else { s.textContent = 'Sorry, that didn’t send. Please try again in a moment.'; }
        s.hidden = false; s.scrollIntoView({ block: 'center' }); b.disabled = false; b.textContent = 'Send my message';
      })
      .catch(function () {
        s.textContent = 'Sorry, that didn’t send. Please check your connection and try again.';
        s.hidden = false; b.disabled = false; b.textContent = 'Send my message';
      });
  });
})();

// ===== Count video plays (only when GoatCounter is switched on in tools/build.py) =====
document.querySelectorAll('video').forEach(function (v) {
  var counted = false;
  v.addEventListener('play', function () {
    if (counted || !window.goatcounter || !window.goatcounter.count) return;
    counted = true;
    var src = (v.currentSrc || (v.querySelector('source') || {}).src || '').split('/').pop().replace(/\.[a-z0-9]+$/i, '');
    window.goatcounter.count({path: 'play/' + src, title: 'Video played: ' + src, event: true});
  });
});

// Upright videos on cards (data-play): open in a player over the page instead of leaving it.
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[data-play]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  var box = document.createElement('div');
  box.className = 'vlight';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', a.querySelector('h3') ? a.querySelector('h3').textContent : 'Video');
  box.innerHTML = '<button class="vlight-x" aria-label="Close">×</button><video controls autoplay playsinline poster="' + a.dataset.poster + '"><source src="' + a.dataset.play + '" type="video/mp4"></video><a class="vlight-more" href="' + a.getAttribute('href') + '">Download and share this video</a>';
  function close() { var v = box.querySelector('video'); if (v) v.pause(); box.remove(); document.removeEventListener('keydown', esc); a.focus(); }
  function esc(k) { if (k.key === 'Escape') close(); }
  box.addEventListener('click', function (ev) { if (ev.target === box || ev.target.classList.contains('vlight-x')) close(); });
  document.addEventListener('keydown', esc);
  document.body.appendChild(box);
  box.querySelector('.vlight-x').focus();
});

// ===== Share the video file itself (not a link) =====
// <button data-share-file="media/x.mp4" data-name="Free-Joshua-Wong.mp4" data-text="caption"></button>
// Phones: opens the share menu with the MP4 attached, so it lands in WhatsApp, Instagram, X etc. as a video.
// The caption is copied at the same time, ready to paste. Where a browser can't share files, it downloads instead.
(function () {
  var btns = document.querySelectorAll('[data-share-file]');
  if (!btns.length) return;
  var cache = {};
  function load(src) {
    if (!cache[src]) cache[src] = fetch(src, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); });
    return cache[src];
  }
  function canFiles() {
    try { return !!(navigator.canShare && navigator.canShare({ files: [new File([''], 'x.mp4', { type: 'video/mp4' })] })); }
    catch (e) { return false; }
  }
  var lastDl = 0;
  function download(src, name) {
    if (Date.now() - lastDl < 3000) return; lastDl = Date.now();
    var a = document.createElement('a'); a.href = src; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }
  // Only phones and tablets get the share menu. Computers (Mac, Windows) can open a share menu too, but there a press should just download.
  var isPhone = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var files = isPhone && canFiles();
  btns.forEach(function (b) {
    var src = b.getAttribute('data-share-file'), name = b.getAttribute('data-name') || 'Free-Joshua-Wong.mp4';
    var text = b.getAttribute('data-text') || '', label = b.textContent;
    var st = b.parentNode.querySelector('.vshare-status');
    var say = function (m) { if (st) st.textContent = m; };
    if (!files) {
      b.textContent = b.getAttribute('data-fallback') || 'Download the video';
      // the main button already downloads here, so hide the duplicate download button for the same file
      document.querySelectorAll('.video-dl a[download]').forEach(function (a) { if (a.getAttribute('href') === src) a.style.display = 'none'; });
      // Computers can't hand a file to X or LinkedIn, so: one click downloads the video AND opens a new post with the caption filled in
      var row = document.createElement('div'); row.className = 'vshare-post';
      var sites = [
        ['X', 'https://x.com/intent/post?text=' + encodeURIComponent(text), 'X'],
        ['LinkedIn', 'https://www.linkedin.com/feed/?shareActive=true&text=' + encodeURIComponent(text), 'LinkedIn']
      ];
      sites.forEach(function (site) {
        var p = document.createElement('button'); p.type = 'button'; p.className = 'btn'; p.textContent = 'Download and post on ' + site[0];
        p.addEventListener('click', function () {
          download(src, name);
          if (text && navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {});
          window.open(site[1], '_blank', 'noopener');
          say('The video is downloading and ' + site[2] + ' has opened in a new tab with the caption in. Drag the video from your Downloads into the post (or click the photo/media icon and choose it), then post.');
          try { if (window.goatcounter) window.goatcounter.count({ path: 'post-desktop/' + site[0] + '/' + name, event: true }); } catch (e) {}
        });
        row.appendChild(p);
      });
      b.classList.add('ghost');
      b.parentNode.insertBefore(row, b);
    }
    // Start fetching quietly once the button is on screen, so the share menu opens straight away when tapped
    if (files && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { load(src).catch(function () {}); io.disconnect(); } });
      io.observe(b);
    }
    var file = null; load(src).then(function (bl) { file = new File([bl], name, { type: 'video/mp4' }); }).catch(function () {});
    b.addEventListener('click', function () {
      if (text && navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {});
      if (!files) { download(src, name); say(text ? 'Downloading. Our suggested caption is copied, ready to paste.' : 'Downloading.'); return; }
      var go = function (f) {
        navigator.share({ files: [f] }).then(function () {
          say('Thank you for sharing.');
          try { if (window.goatcounter) window.goatcounter.count({ path: 'share-file/' + name, event: true }); } catch (e) {}
        }).catch(function (err) {
          if (err && err.name === 'AbortError') { say(''); return; }
          if (err && err.name === 'NotAllowedError') { b.textContent = 'Video ready: tap again to share'; say('The video has loaded. Tap the button again.'); return; }
          download(src, name); say('Your phone wouldn’t share it, so it’s downloading instead.');
        });
      };
      if (file) { b.textContent = label; say(text ? 'Caption copied, ready to paste.' : ''); go(file); return; }
      b.disabled = true; b.textContent = 'Getting the video…';
      load(src).then(function (bl) {
        file = new File([bl], name, { type: 'video/mp4' }); b.disabled = false; b.textContent = label; go(file);
      }).catch(function () { b.disabled = false; b.textContent = label; download(src, name); });
    });
  });
})();
