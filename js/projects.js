/* Страница «Проекты»: фильтр по категориям. Выбор хранится в адресе: projects.html#blender */
(function () {
  'use strict';
  var list = document.querySelector('.works'), btns = [].slice.call(document.querySelectorAll('.filters button'));
  if (!list) return;
  var items = [].slice.call(list.children), status = document.querySelector('#count');
  function apply(cat, push) {
    if (!btns.some(function (b) { return b.dataset.cat === cat; })) cat = 'all';
    var n = 0;
    items.forEach(function (li) {
      var on = cat === 'all' || li.dataset.cat.split(' ').indexOf(cat) > -1;
      li.hidden = !on; if (on) n++;
    });
    list.dataset.view = cat;
    btns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.cat === cat); });
    status.textContent = 'Показано проектов: ' + n;
    if (push) history.replaceState(null, '', cat === 'all' ? location.pathname : '#' + cat);
  }
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      if (document.startViewTransition && !matchMedia('(prefers-reduced-motion:reduce)').matches)
        document.startViewTransition(function () { apply(b.dataset.cat, true); });
      else apply(b.dataset.cat, true);
    });
  });
  addEventListener('hashchange', function () { apply(location.hash.slice(1) || 'all'); });
  apply(location.hash.slice(1) || 'all');
})();
