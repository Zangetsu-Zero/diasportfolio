# STUDIO DIAS

Личное дизайн-портфолио Диаса Ильясова: веб-дизайн, UI/UX и 3D.

## Страницы

| Файл | Раздел |
| --- | --- |
| `index.html` | Главная |
| `projects.html` | Проекты с фильтром по категориям |
| `projects/*.html` | Страницы проектов: арка «Мәңгілік Ел», Real Madrid, VÉRA, «Тёплый дом», «Комната» |
| `canva.html` | Canva: обложка книги «Город за гранью времени» и плакат Italia |
| `about.html` | Обо мне |
| `education.html` | Обучение: 73 задания с поиском и темами |
| `skills.html` | Навыки |
| `contact.html` | Контакты и форма обратной связи |

## Как поменять содержимое

- **Контакты:** `js/config.js` (телефон, WhatsApp, почта, соцсети).
- **Задания:** `data/tasks.js`, одна строка на задание.
- **Страницы:** обычный HTML, стили в `css/style.css`.

## Запуск

Откройте `index.html` в браузере. 3D-модель арки работает только с сервера,
например на GitHub Pages или после команды `python -m http.server` в этой папке.

## Технологии

HTML, CSS и JavaScript без фреймворков. Шрифты Cormorant Garamond и Manrope
лежат в `assets/fonts`. Просмотр 3D собран на three.js: исходник в
`js/vendor/viewer.src.js`, готовый файл `js/vendor/viewer.js`.
Модель арки: `assets/models/Mangilik_El_Arch.blend` (исходник) и `arka.glb` (облегчённая версия для сайта).

Учебные концепты. Real Madrid — учебная работа, не связана с клубом.
