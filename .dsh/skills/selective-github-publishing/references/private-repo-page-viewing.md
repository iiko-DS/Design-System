# Открыть прототип из приватного репозитория: чем проверял и что показал сервер

Случай 15.09.2026: `callcenter-noncash-payment.html` опубликован в приватный
`Anders7Rusk/iiko-ds-prototypes`; владелец спросил «как мне открыть страницу в браузере из гитхаба?».

## Проверки (curl, без входа в аккаунт)

| Адрес | Код | Что значит |
|---|---|---|
| `github.com/Anders7Rusk/iiko-ds-prototypes/blob/main/callcenter-noncash-payment.html` | 404 | приватный репозиторий: анонимно не открыть |
| `raw.githubusercontent.com/Anders7Rusk/iiko-ds-prototypes/main/callcenter-noncash-payment.html` | 404 | raw приватного репозитория анонимно тоже не отдаётся |
| `anders7rusk.github.io/iiko-ds-web/tokens.css` | 200 | витрина ДС публичного репозитория жива (её подключают опубликованные KDS-прототипы) |
| `anders7rusk.github.io/iiko-ds-prototypes/` | 404 | Pages для репозитория прототипов не поднят |
| `anders7rusk.github.io/iiko-ds-web/fixes.css` | 404 | локально файл есть, в публичный репозиторий не закоммичен |

Плюс проверки самой публикации: `git ls-remote origin main` (sha ветки на сервере),
`git fetch -q origin && git ls-tree -r --name-only origin/main | wc -l` → 10 файлов,
`… | grep callcenter` → файл действительно в ветке.

## Почему «просто открыть» не выйдет

- GitHub не исполняет HTML из репозитория: `blob` показывает исходник, `raw` — текст/скачивание.
- Приватный репозиторий: ссылки видны только вошедшему с доступом; коллеге нужен доступ к репозиторию.
- GitHub Pages на приватном репозитории — только на платном плане (Pro/Team/Enterprise).
- Страница собрана на относительных ссылках: `../iiko-ds-web/` — `font.css`, `tokens.css`, `styles.css`,
  `components/index.css`, `components/Radio-Button_DS/radio.css`, `radio-icons.css`, `fixes.css`
  (7 файлов), плюс локальные `app-header/` и `app-sidenav/` (23 файла, в репозиторий не закоммичены).
  Даже с Pages такая страница откроется без стилей и без шапки.

## Что предлагать владельцу (по возрастанию цены)

1. Смотреть локально — так он и делает: `python serve.py 8899` в корне DS →
   `http://127.0.0.1:8899/iiko-ds-prototypes/<файл>.html`;
   проверка: `curl -s -o <файл> -w "%{http_code} %{size_download}"` (прототип — 200 и 53513 байт).
2. На GitHub — только как код: `…/blob/main/<файл>` (при входе в аккаунт).
3. Публичная ссылка как у KDS-прототипов: репозиторий сделать публичным, включить Pages, в файле
   заменить `../iiko-ds-web/…` на `https://anders7rusk.github.io/iiko-ds-web/…`, закоммитить
   `app-header/` и `app-sidenav/`. Публичность репозитория включает владелец сам — не агент.

## Грабли локального показа

На 8899 висели три копии `serve.py` (порт слушали две сразу): `curl` получал `000`/`(52) Empty
reply`, хотя процесс печатал баннер о запуске. Лечение: погасить все `python serve.py 8899`
(`powershell -NoProfile -Command "Stop-Process -Id <pid1>,<pid2>,<pid3> -Force"`), убедиться, что
`netstat -ano | grep -a ":8899.*LISTENING"` пусто, поднять одну копию и проверить ответ кодом 200.
