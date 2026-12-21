/* 3D-модель арки. Тяжёлая часть (три.js и модель) загружается только по нажатию */
(function () {
  'use strict';
  var box = document.querySelector('[data-model]'); if (!box) return;
  var start = box.querySelector('.model__start'), label = start.querySelector('.btn'), views = document.querySelector('.views');
  var src = document.currentScript ? document.currentScript.src : new URL('../js/model.js', location.href).href;
  function fail() {
    start.disabled = false; label.textContent = 'Попробовать ещё раз';
    var m = box.querySelector('.model__msg') || document.createElement('p');
    m.className = 'model__msg'; m.setAttribute('role', 'alert');
    m.textContent = location.protocol === 'file:' ? '3D работает только на опубликованном сайте' : 'Модель не загрузилась. Проверьте интернет';
    box.appendChild(m);
  }
  function run() {
    try {
      window.DiasViewer(box, box.dataset.model, function (api) {
        start.remove(); var m = box.querySelector('.model__msg'); if (m) m.remove();
        views.hidden = false;
        views.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          if (b.dataset.v) api.view(b.dataset.v); else api.zoom(+b.dataset.z);
        });
      }, fail, function (p) { label.textContent = 'Загрузка ' + Math.round(p * 100) + '%'; });
    } catch (e) { fail(); }
  }
  start.addEventListener('click', function () {
    start.disabled = true; label.textContent = 'Загрузка…';
    if (window.DiasViewer) return run();
    var s = document.createElement('script');
    s.src = src.replace('model.js', 'vendor/viewer.js'); s.onload = run; s.onerror = fail;
    document.head.appendChild(s);
  });
})();
