# Демо-сайт «Соломонюк та Партнери»

Три дизайна на чистых HTML, CSS и JS, без сборки: `/` (выбор), `/design-a/` «Престиж», `/design-b/` «Класика», `/design-c/` «Сучасний».

Локальный запуск: `python3 -m http.server 8000`, затем <http://localhost:8000>.

## Где менять контент

Весь текст в `shared/content.js`: объекты `uk` и `ru` с одинаковыми ключами, меняйте оба. Телефоны, email и ссылки мессенджеров — в `LINKS` вверху файла.

Придуманное для демо помечено на странице:

- цифра «300+ завершених справ»;
- три отзыва;
- описания практик для юридических лиц;
- заглушка «Блог»;
- схема вместо карты.

Тексты «Про нас» и плитки «Онлайн по всій Україні» составлены из фактов фирмы. Их, FAQ и шаги «Як ми працюємо» согласуйте с клиентом.

## Фото и логотип

- Логотип: `assets/logo.webp` (на светлом фоне стоит на тёмной подложке).
- Команда: `assets/team/{solomoniuk,kliuchenko,tomchuk,motovylnyk,romaniuk}.webp`. Замените файл с тем же именем. Если файл не загрузится, покажутся инициалы.
- Фон главного экрана дизайна A (необязательно): положите `assets/bg-city.webp` и в `design-a/style.css` замените `--hero-photo: none;` на `--hero-photo: url('../assets/bg-city.webp');`.

## Как добавить четвёртый дизайн

1. Скопируйте `design-a` в `design-d`, в `<body>` поставьте `data-page="d"`.
2. Добавьте `meta.titleD`, `index.dName`, `index.dText` в обоих языках.
3. Добавьте карточку в `index.html` и мини-схему `.mock--d` в `shared/index.css`.

Контракт с `shared/app.js`: `data-i18n`, `data-i18n-attr`, `data-list` + `<template>`, `data-burger` и `data-menu`, `role="tablist"`, `data-form` с полями `name`, `phone`, `message`, `consent` и блоками `<id>-error`.

## Перед боевым запуском

- **Проверьте ссылки мессенджеров.** Они собраны по номеру телефона (`wa.me`, `viber://`, `t.me/+380…`), аккаунты не подтверждены.
- Форма ничего не отправляет. Нужны обработчик с защитой от спама и политика обработки персональных данных.
- Замените всё помеченное как образец, схему замените настоящей картой.
- Снять запрет индексации: убрать `<meta name="robots">` из четырёх `index.html`, строку `X-Robots-Tag` из `netlify.toml`, в `robots.txt` заменить `Disallow: /` на `Disallow:`.
- Убрать плашку и кнопку «Змінити дизайн»: функция `buildChrome` в `shared/app.js` (нижнюю панель оставить) и `--demo-h: 0px` в `shared/base.css`.
- Внешняя карта, аналитика или форм-сервис потребуют расширить `Content-Security-Policy` в `netlify.toml`.

## Публикация

Репозиторий должен быть **приватным**: в нём фото реальных людей.

```bash
gh auth login
gh repo create solomoniuk-legal-demo --private
git remote set-url origin https://github.com/<ваш-логин>/solomoniuk-legal-demo.git
git push -u origin main
```

Netlify: «Add new site» → «Import from Git» → выбрать репозиторий. Команда сборки пустая, папка публикации `.`. Имя сайта, например, `solomoniuk-demo`. Дальше каждый `git push` обновляет сайт. Альтернатива — Cloudflare Pages с теми же настройками (заголовки там задаются файлом `_headers`, `netlify.toml` не читается).

`noindex` не ограничивает доступ: любой, у кого есть ссылка, увидит сайт и фото.
