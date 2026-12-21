/* Движение. Его намеренно мало: раскрытие крупных изображений, лёгкий параллакс
   двух фотографий и подпись у курсора над карточками проектов. */
(function () {
  'use strict';
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  var un = document.querySelectorAll('[data-unveil]');
  if (calm || !('IntersectionObserver' in window)) un.forEach(function (e) { e.classList.add('in'); });
  else {
    /* следим за родителем: сам элемент до раскрытия обрезан и для наблюдателя невидим */
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (x) {
        if (!x.isIntersecting) return;
        x.target.querySelectorAll('[data-unveil]').forEach(function (e) { e.classList.add('in'); });
        io.unobserve(x.target);
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    un.forEach(function (e) { io.observe(e.parentNode); });
  }

  var par = [].slice.call(document.querySelectorAll('[data-parallax] img'));
  if (par.length && !calm && matchMedia('(min-width:861px)').matches) {
    var wait = false;
    var move = function () {
      wait = false;
      par.forEach(function (i) {
        var r = i.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        var p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        i.style.transform = 'scale(1.1) translateY(' + (p * -4).toFixed(2) + '%)';
      });
    };
    addEventListener('scroll', function () { if (!wait) { wait = true; requestAnimationFrame(move); } }, { passive: true });
    move();
  }

  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    var tip = document.createElement('div');
    tip.className = 'tip'; tip.setAttribute('aria-hidden', 'true');
    document.body.appendChild(tip);
    document.querySelectorAll('[data-tip]').forEach(function (el) {
      el.addEventListener('pointerenter', function () { tip.textContent = el.dataset.tip; tip.classList.add('on'); });
      el.addEventListener('pointerleave', function () { tip.classList.remove('on'); });
      el.addEventListener('pointermove', function (e) { tip.style.transform = 'translate(' + (e.clientX + 18) + 'px,' + (e.clientY + 18) + 'px)'; });
    });
  }
})();
