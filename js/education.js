/* Страница «Обучение»: шкала тем, поиск, список заданий и окно с ответом.
   Прямая ссылка на задание: education.html#адрес-задания */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var tasks = window.DIAS_TASKS, names = {}, step = 16;
  var list = $('.tasks'), more = $('.more'), none = $('.none'), out = $('#found'), q = $('#q'), dlg = $('.sheet');
  var btns = [].slice.call(document.querySelectorAll('.way button'));
  btns.forEach(function (b) { names[b.dataset.cat] = b.dataset.name; });
  var all = tasks.concat(window.DIAS_PROJECT_TASKS), order = Object.keys(names);
  all.sort(function (a, b) { return order.indexOf(a.cat) - order.indexOf(b.cat); }); /* в порядке шкалы */
  all.forEach(function (t) { t.text = (t.title + ' ' + t.desc + ' ' + (t.body || '').replace(/<[^>]+>/g, ' ')).toLowerCase().replace(/ё/g, 'е'); });
  var cat = 'all', limit = step, found = [], cur = 0;

  function word(n) {
    var a = n % 10, b = n % 100;
    return n + (a === 1 && b !== 11 ? ' работа' : a > 1 && a < 5 && (b < 10 || b > 20) ? ' работы' : ' работ');
  }
  function row(t) {
    var el = document.createElement(t.href ? 'a' : 'button');
    el.className = 'task';
    if (t.href) el.href = t.href; else { el.type = 'button'; el.addEventListener('click', function () { open(t); }); }
    el.innerHTML = '<h3></h3><em></em><span></span>';
    el.children[0].textContent = t.title;
    el.children[1].textContent = cat === 'all' ? names[t.cat] : t.kind.split(',')[0];
    el.children[2].textContent = t.desc;
    var li = document.createElement('li'); li.appendChild(el); return li;
  }
  function draw() {
    var words = q.value.toLowerCase().replace(/ё/g, 'е').split(/\s+/).filter(Boolean);
    found = all.filter(function (t) {
      return (cat === 'all' || t.cat === cat) && words.every(function (w) { return t.text.indexOf(w) > -1; });
    });
    list.replaceChildren.apply(list, found.slice(0, limit).map(row));
    more.hidden = found.length <= limit;
    none.hidden = !!found.length;
    out.textContent = word(found.length);
    btns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.cat === cat); });
  }
  btns.forEach(function (b) {
    b.addEventListener('click', function () { cat = b.dataset.cat; limit = step; draw(); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
  });
  q.addEventListener('input', function () { limit = step; draw(); });
  more.querySelector('button').addEventListener('click', function () {
    var first = limit; limit = Infinity; draw();
    if (list.children[first]) list.children[first].firstChild.focus({ preventScroll: true });
  });
  none.querySelector('button').addEventListener('click', function () { q.value = ''; cat = 'all'; draw(); q.focus(); });

  /* Окно с ответом */
  function readable() { return found.filter(function (t) { return t.body; }); }
  function open(t) {
    cur = readable().indexOf(t);
    $('#t-cat').textContent = names[t.cat];
    $('#t-title').textContent = t.title;
    $('#t-desc').textContent = t.desc;
    $('#t-kind').textContent = t.kind;
    $('#t-tools').parentNode.hidden = !t.tools;
    $('#t-tools').textContent = t.tools || '';
    var a = $('.ans');
    a.innerHTML = t.body;
    a.querySelectorAll('table').forEach(function (x) { var d = document.createElement('div'); d.className = 'tb'; d.tabIndex = 0; x.replaceWith(d); d.appendChild(x); });
    if (!dlg.open) { dlg.showModal(); document.documentElement.style.overflow = 'hidden'; }
    dlg.scrollTop = 0;
    history.replaceState(null, '', '#' + t.slug);
  }
  function go(d) { var r = readable(); open(r[(cur + d + r.length) % r.length]); }
  $('#t-prev').addEventListener('click', function () { go(-1); });
  $('#t-next').addEventListener('click', function () { go(1); });
  dlg.querySelector('.x').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { document.documentElement.style.overflow = ''; history.replaceState(null, '', location.pathname); });

  function fromHash() {
    var h = location.hash.slice(1); if (!h) return;
    if (names[h]) { cat = h; draw(); return; }
    var t = tasks.filter(function (x) { return x.slug === h; })[0];
    if (t) { cat = 'all'; q.value = ''; draw(); open(t); }
  }
  addEventListener('hashchange', fromHash);
  draw(); fromHash();
})();
