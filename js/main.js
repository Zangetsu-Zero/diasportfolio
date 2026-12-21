/* Общее для всех страниц: шапка, мобильное меню, кнопка «наверх», форма, окно просмотра */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Шапка и кнопка «наверх» */
  var head = $('.head'), up = $('.up');
  function onScroll() {
    head.classList.toggle('is-solid', scrollY > 24);
    up.classList.toggle('on', scrollY > innerHeight * 1.2);
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  up.addEventListener('click', function () {
    scrollTo({ top: 0 });
    $('.logo').focus({ preventScroll: true });
  });

  /* Мобильное меню */
  var burger = $('.burger'), nav = $('.nav');
  function menu(open) {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    nav.classList.toggle('on', open);
    head.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    $('main').inert = open;
    $('.foot').inert = open;
  }
  burger.addEventListener('click', function () { menu(burger.getAttribute('aria-expanded') !== 'true'); });
  addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('on')) { menu(false); burger.focus(); }
  });
  matchMedia('(min-width:861px)').addEventListener('change', function () { menu(false); });

  /* Просмотр изображений: любая ссылка .zoom на странице попадает в галерею */
  var shots = $$('.zoom');
  if (shots.length) {
    var lb = document.createElement('dialog');
    lb.className = 'lb';
    lb.setAttribute('aria-label', 'Просмотр изображения');
    lb.innerHTML = '<div class="lb__h"><span class="lb__n"></span><button class="x" type="button" aria-label="Закрыть"></button></div>' +
      '<div class="lb__v"><img alt=""></div>' +
      '<div class="lb__f"><button type="button" data-d="-1">Назад</button><span class="lb__c"></span><button type="button" data-d="1">Дальше</button></div>';
    document.body.appendChild(lb);
    var view = $('.lb__v', lb), pic = $('img', lb), at = 0;
    var show = function (i) {
      at = (i + shots.length) % shots.length;
      var a = shots[at], fig = a.closest('figure'), cap = fig && $('figcaption', fig);
      view.classList.remove('big');
      pic.src = a.href;
      pic.alt = $('img', a).alt;
      $('.lb__n', lb).textContent = (at + 1) + ' из ' + shots.length;
      $('.lb__c', lb).textContent = cap ? cap.textContent : pic.alt;
    };
    shots.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey) return;
        e.preventDefault(); show(i); lb.showModal();
      });
    });
    $('.x', lb).addEventListener('click', function () { lb.close(); });
    $$('[data-d]', lb).forEach(function (b) {
      b.hidden = shots.length < 2;
      b.addEventListener('click', function () { show(at + +b.dataset.d); });
    });
    /* нажатие на картинку приближает именно то место, куда нажали */
    pic.addEventListener('click', function (e) {
      var r = pic.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      if (view.classList.toggle('big')) {
        view.scrollLeft = pic.offsetWidth * x - view.clientWidth / 2;
        view.scrollTop = pic.offsetHeight * y - view.clientHeight / 2;
      }
    });
    view.addEventListener('click', function (e) { if (e.target === view) lb.close(); });
    lb.addEventListener('keydown', function (e) {
      if (view.classList.contains('big')) return;
      if (e.key === 'ArrowRight') show(at + 1);
      if (e.key === 'ArrowLeft') show(at - 1);
    });
  }

  /* Обо мне: список вдохновения меняет картинку рядом */
  var insp = $('.insp');
  if (insp) {
    var rows = $$('.insp__l button', insp), pics = $$('.insp__v img', insp);
    rows.forEach(function (b, i) {
      b.addEventListener('click', function () {
        rows.forEach(function (o, j) {
          o.setAttribute('aria-expanded', i === j);
          o.parentNode.nextElementSibling.hidden = i !== j;
          pics[j].classList.toggle('on', i === j);
        });
      });
    });
  }

  /* Контакты */
  var form = $('.f');
  if (form) {
    var cfg = window.DIAS_CONFIG || {}, links = $('.ct__links'), box = $('.f__r'), send = $('.btn', form);
    var items = (cfg.links || []).slice();
    if (cfg.email) items.unshift({ label: cfg.email, url: 'mailto:' + cfg.email });
    if (cfg.whatsapp) items.unshift({ label: 'Написать в WhatsApp', url: 'https://wa.me/' + cfg.whatsapp });
    if (cfg.phone) items.unshift({ label: cfg.phone, url: 'tel:' + cfg.phone.replace(/[^+\d]/g, '') });
    items.forEach(function (l) {
      var a = document.createElement('a'), s = document.createElement('span');
      a.className = 'link'; a.href = l.url; s.textContent = l.label;
      if (/^https?:/.test(l.url)) { a.target = '_blank'; a.rel = 'noopener'; }
      a.appendChild(s); links.appendChild(a);
    });
    links.hidden = !items.length;
    if (!cfg.endpoint && cfg.whatsapp) send.textContent = 'Отправить в WhatsApp';

    var rules = {
      name: function (v) { return v.trim().length > 1 ? '' : 'Напишите, как к вам обращаться'; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Нужен адрес вида name@mail.com, чтобы я мог ответить'; },
      message: function (v) { return v.trim().length > 9 ? '' : 'Расскажите чуть подробнее: хотя бы 10 символов'; }
    };
    var check = function (n) {
      var el = form.elements[n], m = rules[n](el.value);
      el.setAttribute('aria-invalid', !!m);
      $('#e-' + n).textContent = m;
      return !m;
    };
    Object.keys(rules).forEach(function (n) {
      var el = form.elements[n];
      el.addEventListener('blur', function () { if (el.value) check(n); });
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') check(n); });
    });
    var say = function (ok, title, text, copy) {
      box.hidden = false;
      box.className = 'f__r' + (ok ? '' : ' f__r--bad');
      box.innerHTML = '<h2></h2><p></p>';
      $('h2', box).textContent = title; $('p', box).textContent = text;
      if (copy) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'link'; b.innerHTML = '<span>Скопировать сообщение</span>';
        b.addEventListener('click', function () {
          navigator.clipboard.writeText(form.elements.message.value).then(
            function () { b.firstChild.textContent = 'Скопировано'; },
            function () { form.elements.message.select(); b.firstChild.textContent = 'Текст выделен, нажмите Ctrl+C'; });
        });
        box.appendChild(b);
      }
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      box.hidden = true;
      var bad = Object.keys(rules).filter(function (n) { return !check(n); });
      if (bad.length) { form.elements[bad[0]].focus(); return; }
      var d = { name: form.elements.name.value.trim(), email: form.elements.email.value.trim(), message: form.elements.message.value.trim() };
      if (cfg.endpoint) {
        send.setAttribute('aria-busy', 'true'); send.textContent = 'Отправляю…';
        fetch(cfg.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) })
          .then(function (r) {
            if (!r.ok) throw new Error(r.status);
            form.reset(); say(true, 'Сообщение отправлено', 'Спасибо, ' + d.name + '. Отвечу на ' + d.email + '.');
          })
          .catch(function () { say(false, 'Не получилось отправить', 'Проверьте интернет и попробуйте ещё раз. Текст остался в форме.', true); })
          .then(function () { send.removeAttribute('aria-busy'); send.textContent = 'Отправить сообщение'; });
      } else if (cfg.whatsapp) {
        var text = 'Здравствуйте, Диас! Меня зовут ' + d.name + ' (' + d.email + ').\n\n' + d.message;
        var win = window.open('https://wa.me/' + cfg.whatsapp + '?text=' + encodeURIComponent(text), '_blank');
        if (win) win.opener = null;
        say(true, 'Сообщение готово', 'Открылся WhatsApp с вашим текстом. Останется нажать «Отправить» в чате.', !win);
      } else if (cfg.email) {
        location.href = 'mailto:' + cfg.email + '?subject=' + encodeURIComponent('Сообщение с сайта от ' + d.name) + '&body=' + encodeURIComponent(d.message + '\n\n' + d.name + ', ' + d.email);
        say(true, 'Письмо готово', 'Открылась почтовая программа с вашим текстом. Останется нажать «Отправить».', true);
      } else {
        say(false, 'Сообщение не отправлено', 'Приём сообщений на сайте ещё не включён. Текст остался в форме, его можно скопировать.', true);
      }
    });
  }
})();
