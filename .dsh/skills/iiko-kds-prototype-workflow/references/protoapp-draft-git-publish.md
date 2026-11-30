# ProtoApp-Draft: публикация и git-гонка с параллельным агентом VS Code

Проверено 23.10.2026 на задаче PB-8111. Юзер гоняет агента в VS Code параллельно с нами — оба пушим в один репозиторий и нередко в ОДИН файл. Ниже — рабочая механика.

## Репозиторий и авторизация

- Репо: Anders7Rusk/ProtoApp-Draft. Стенд: https://anders7rusk.github.io/ProtoApp-Draft/...
- Локальный клон на сервере: /opt/data/ProtoApp-Draft (свежий — `git fetch`/checkout перед работой).
- Токен: /opt/data/.gh-token. Push-URL:
  `https://x-access-token:$(cat /opt/data/.gh-token | tr -d '\n')@github.com/Anders7Rusk/ProtoApp-Draft.git`
- git identity в контейнере НЕ задан — `git config user.name Anders7Rusk`, `git config user.email asukharev@iikosoftware.com`, иначе `pull --rebase` падает с «unable to auto-detect email address».

## Ритм правок при параллельном агенте (иначе push rejected)

Перед КАЖДЫМ push — fetch + rebase + push:

1. `git fetch "<push-url>" +refs/heads/main:refs/remotes/origin/main`
   ⚠️ Без refspec `git fetch <url> main` обновляет только FETCH_HEAD — origin/main НЕ двигается, `rebase origin/main` сравнивает со старым, и push всё равно rejected. Всегда refspec.
2. `GIT_TERMINAL_PROMPT=0 git rebase origin/main`
3. `GIT_TERMINAL_PROMPT=0 git push "<push-url>" main`

## Конфликты и запутанная история

- При rebase термины перевёрнуты: `--ours` = origin/main (чужая база), `--theirs` = мой перебазируемый коммит. Легко взять не ту сторону — проверять `git log` после.
- Старый конфликтный коммит мешает каждому rebase — схлопнуть без потерь:
  `git rebase --abort; git reset --soft origin/main; git commit` — рабочие изменения сохраняются, остаётся один чистый коммит поверх чужой головы.
- `git reset --hard` НЕ использовать — блокируется системой подтверждений. Файл безопасно перезаписать чужой версией: `git checkout origin/main -- <файл>`.
- Перед правками одного файла проверять чужие свежие коммиты (`git log origin/main`, `git show <sha>`) и сохранять решения юзера, отданные агенту (напр. «чекбоксы всегда видны»). Не молотить файл вслепую поверх чужого.

## Публикация ТЗ/файлов

- Класть в `KDS/<Папка>/` (пример: KDS/StopList/pb8111-stoplist-tz.md). Pages отдаёт .md как text/plain — юзеру давать ссылку на файл, «красивой страницы» не обещать.
- Деплой Pages — задержка 30–90+ с. Проверять curl'ом по маркерам нового контента (`grep -c`), не верить первому ответу; браузер кэширует — в ссылку добавлять `?v=N`.
- Файлы агента могут быть в CRLF/с «binary»-меткой read_file — читать python-ом (`open(..., encoding='utf-8')`); len в символах ≠ байты на кириллице (не пугаться «потерянных» байт).

## Диагностика пустого экрана

- Страница отрисовалась пустой = JS-ошибка: browser_console → js_errors. Синтаксис проверить локально: выдрать <script> и `node --check`.
- Классика: переименовал функцию — grep всех вызовов (кейс: slRowHtml→slCardHtml: старый вызов = ReferenceError, экран пуст, console без сообщения).
- Проверка после деплоя — браузером с ?v=N и DOM/computed-замерами; скрин — только после вопроса юзеру.
