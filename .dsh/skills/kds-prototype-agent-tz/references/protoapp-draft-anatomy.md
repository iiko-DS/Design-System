# ProtoApp-Draft: устройство и публикация (проверено 23.10.2026)

Репозиторий `Anders7Rusk/ProtoApp-Draft`, Pages: `https://anders7rusk.github.io/ProtoApp-Draft/...`
(отдаёт файлы с корня, md — сырым текстом). Клонируют обычно с `--depth 1`.

## Раскладка

```
KDS/Combo/kds-combo.html   — прототип PB-8108 (эталон каркаса, 18 состояний)
KDS/Combo/layouts.js       — реестр панели ревью
KDS/StopList/              — новая задача (PB-8111): ТЗ + будущий kds-stoplist.html
Design-System/             — ВЛОЖЕННАЯ копия ДС (может отставать от канонической)
VIT/Banners/
```

Каждый прототип — папка под задачу: `<Topic>/kds-<topic>.html` + `layouts.js`.

## Анатомия kds-combo.html (образец для ТЗ)

- Шапка файла — HTML-комментарий: откуда что взято (Jira, Figma-узлы, ДС), предложение по UX,
  список экранов. Агент обязан вести такую же.
- `<script src="../../Design-System/connect.js" data-no-header data-no-sidenav defer>` — панель
  ревью (ds-review.js) приходит сама; реестр `window.dsLayouts` — из layouts.js рядом.
- Данные: `var SCREENS = { '<state>': { nw:1280, nh:800, pill, stat, total, asm, anno, orders:[...] } }`;
  элемент заказа: `{ k:'dish'|'mgroup'|'cset'|'course'|'nest'|'transfer'|'combo', name, qty, st, ... }`.
- Рендер: `render(id)` → `mkView(w,h)` → каркас `.kds-view > .kds-zoom > (topbar, body, scrollstrip,
  footer, .kds-tip)`. Тело: `.kds-board` (лента карточек) / `.kds-dlist` / `.kds-posters`.
- Интерактив: `bindInteractive` (bump статусов, undo до 5 шагов), тултип `.kds-tip` по тапу
  (`data-full`, авто-скрытие 3 с), тач: `user-select:none`, hover только через
  `matchMedia('(hover: hover)')`, цели ≥44 (иконки расширяются `.kds-iconbtn::after{inset:-10px}`).
- Переключение состояний: только селект панели ревью + `?state=` (в контенте ссылок-переключателей нет).

## Палитра и размеры (не выдумывать новых)

```
--kds-bg/surface #121212 · row #212121 · btn #3b3b43 · line #616161
text #fff / #9e9e9e / #d6d6d6 · accent #448aff · positive #14b456 · negative #ff5252 · warning #ffab40
кадр 1280×800 · topbar 44 (пад 12/16/8/16) · footer 56 (пад 4/16)
строка-коробка 52 r8, название 22/28 Medium · плашка кол-ва #E0E0E0 22/28 Bold #333 · кнопка строки 52×52
футер-кнопка 48 r12 обводка 1px #616161, 14/20 uppercase · kds-menu #333333 r12, пункт 48
kds-toggle (Toogle mode) пад 4/6 r16, элементы 36×36 · вторичный текст 12/16 и 14/20 #9e9e9e
статусы: waiting #9e9e9e / urgent #ffab40 / cooking #448aff / ready #14b456 / cancelled #ff5252
```

## Публикация (git push) — рабочий рецепт

Окружение: `gh` CLI НЕТ; токен в файле `/opt/data/.gh-token` (41 символ, не `~/.gh-token`);
git identity в репо не настроен — ставить локально:
`git config user.name "Anders7Rusk" && git config user.email "asukharev@iikosoftware.com"`.

```bash
cd /opt/data/ProtoApp-Draft
TOK=$(cat /opt/data/.gh-token | tr -d '\n')
U="https://x-access-token:$TOK@github.com/Anders7Rusk/ProtoApp-Draft.git"
cp /opt/data/kds-web/pbNNNN/<файл>.md KDS/<Topic>/ && git add KDS/<Topic> && git commit -m "KDS <Topic>: ..."
# цикл до успеха (агент на лаптопе пушит параллельно):
git fetch "$U" +refs/heads/main:refs/remotes/origin/main
GIT_TERMINAL_PROMPT=0 git rebase origin/main
GIT_TERMINAL_PROMPT=0 git push "$U" main
```

Грабли (все встречены 23.10.2026):

1. `git fetch <URL> main` пишет ТОЛЬКО FETCH_HEAD, `refs/remotes/origin/main` НЕ обновляет →
   `git rebase origin/main` говорит «up to date» против СТАРОГО ref, а push всё равно rejected.
   Лечится refspec: `git fetch "$U" +refs/heads/main:refs/remotes/origin/main`.
2. `git pull --rebase` при отсутствии identity бросает репо в состоянии rebase-in-progress,
   HEAD detached (`(no branch, rebasing main)`), коммит «теряется» из ветки. Лечение:
   `git config user.name/email` → `GIT_EDITOR=true git rebase --continue` (коммиты на месте) →
   push. Не делать `git rebase --abort` — потеряется применённый коммит.
3. Non-fast-forward rejected — НЕ ошибка: кто-то пушил между fetch и push; повторить цикл (шаг 2-3).
4. Диагностика: `git status -sb` (ahead/behind), `git log --oneline -2 origin/main` против `main`.
5. Pages разворачивается 1–3 минуты: проверять `sleep 45-90; curl -s <URL> | grep -c <маркер свежего
   заголовка>`, а не только http-код. Свежесть проверять маркерами именно НОВОГО контента
   (прошлая версия отдаётся до конца деплоя).
