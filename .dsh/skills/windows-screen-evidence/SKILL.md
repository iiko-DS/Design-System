---
name: windows-screen-evidence
description: "Use when you must see their Windows window, or prove a local page or app renders."
---

# Seeing the user's own window on Windows

## When to use

The user reports a visual defect in a local page or app, but you cannot see their screen:
they cannot attach images in the current surface (pasted pictures never reach the backend),
they refuse to re-explain, and your own headless renders of the same files look fine.
Guessing from your render is how you end up insisting «у меня всё совпадает» while they
stare at a broken page.

Three working moves, in order of cost:

1. **Read their window list** (titles + rectangles) — cheap; tells you *what* is open and
often *how* (the address in the title bar shows `file://` vs `http://`).
2. **Capture their window** (works even if it is covered) and look at it with your own
vision — this is usually the whole answer, in one image.
3. **Give them a page that reports its own measurements back to you** through a channel you
can read (a local server access log) — when numbers, not a picture, are what you need.

All three are read-only. Say plainly in your reply that you took a look at their window —
do not hide it.

**Trigger that is easy to miss: the user replies with just «Скрин» (or «скрин») and no attachment.**
That is them pointing at *their own* screen — pasted pictures never reach this chat, so it is not a request
for an image. Capture the window yourself and answer the underlying question from what is visible. The
window list is the index: a Chrome title carries the page title (`New repository`,
`Copilot-Business-licences repositories`), so the right window is picked by title, never by guessing.

Ready-made helper: `scripts/capture-window.py` — запуск **без аргумента** печатает список окон с их
hwnd; чтобы снять окно, вторым аргументом идёт **подстрока заголовка или сам hwnd, позиционно**
(`python capture-window.py "Visual Studio Code"`, `python capture-window.py 262280`). Флагов у него
нет: `--list` и `--hwnd 123` он принимает за подстроку заголовка и отвечает «окно не найдено».
Кадр кладётся в `%LOCALAPPDATA%/Temp/window-<hwnd>.png`.

## 1. Window list (ctypes, no dependencies)

```python
import ctypes, ctypes.wintypes as wt
user32 = ctypes.windll.user32
user32.SetProcessDPIAware()                     # always, or rects come out scaled
out = []
def cb(hwnd, _):
    if not user32.IsWindowVisible(hwnd):
        return True
    n = user32.GetWindowTextLengthW(hwnd)
    if n == 0:
        return True
    buf = ctypes.create_unicode_buffer(n + 1)
    user32.GetWindowTextW(hwnd, buf, n + 1)
    r = wt.RECT(); user32.GetWindowRect(hwnd, ctypes.byref(r))
    if r.right - r.left > 300 and r.bottom - r.top > 200:
        out.append((hwnd, buf.value, (r.left, r.top, r.right, r.bottom)))
    return True
user32.EnumWindows(ctypes.WINFUNCTYPE(ctypes.c_bool, wt.HWND, wt.LPARAM)(cb), 0)
for hwnd, title, rect in out:
    print(hwnd, rect, '|', title[:120])
print('screen:', user32.GetSystemMetrics(0), 'x', user32.GetSystemMetrics(1))
```

What it buys you: the window title usually carries the page title **and the full path or URL**
— that is how a `file:///C:/...` entry point gets discovered, and that single string can be the
root cause of the whole defect. A maximized window at `(-9, -9, ..., 1029)` on a 1920×1080
screen also gives you their real viewport (minus browser chrome and the ~15 px scrollbar), so
you can re-render at *their* size instead of an invented 1920.

## 2. Capture the window (works even when covered)

`PrintWindow(hwnd, hdc, 2)` (`PW_RENDERFULLCONTENT`) copies the window's own pixels, so
occlusion does not matter. Then `GetDIBits` → PIL (`BGRA`). Full script: see
`scripts/capture-window.py`. The essentials:

```python
hdc = user32.GetWindowDC(hwnd); mdc = gdi32.CreateCompatibleDC(hdc)
bmp = gdi32.CreateCompatibleBitmap(hdc, w, h); gdi32.SelectObject(mdc, bmp)
user32.PrintWindow(hwnd, mdc, 2)
# BITMAPINFOHEADER с biHeight = -h (top-down), biBitCount = 32, biCompression = 0
im = Image.frombuffer('RGBA', (w, h), buf, 'raw', 'BGRA', 0, 1).convert('RGB')
```

Then **look at it yourself** with vision; never forward a raw screenshot to another tool.
An all-black capture means the window has no painted surface — try another window, or
`ImageGrab.grab(bbox=rect)` while it is on top.

## 3. Ask their browser for the numbers (log back-channel)

When a picture is not enough, ship a probe page they open in one click; it measures and
reports itself, so they never copy anything:

- the probe loads the real artifact in an iframe sized to **their** `innerWidth/innerHeight`,
  waits ~6 s and prints the metrics into a `<pre>` (so they also see them on screen);
- delivery without POST: `new Image().src = './_report?d=' + encodeURIComponent(text)` — the
  GET (404 is fine) lands in the local server's access log, which you read afterwards. Run the
  server with its output redirected to a file you can read, and verify the channel once on
  yourself before telling them it works.

## 4. «Долго грузится» — снять окно И посмотреть состояние процесса

When the user says something is spinning/loading forever (a commit in VS Code, a build, a push),
a picture alone may show only a spinner. Pair the capture with the process state — that is what
turns «грузится» into a cause:

- **what the operation is** (full command line on Windows):
  `powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"Name='git.exe'\" | ForEach-Object { $_.ProcessId.ToString() + ' | ' + $_.CommandLine }"`
  (a `cmd/git.exe` shim plus the real `git.exe` is ONE operation, not two);
- **busy or blocked**: `Get-Process git` with `CPU`, `StartTime`, `WorkingSet64` — 0.0x s of CPU
  with a start time minutes ago means blocked, not slow;
- **how far it got**: `ls -lt .git` — mtimes of `.git/objects/<xx>/`, `index`, `COMMIT_EDITMSG`, and
  `.git/refs/heads/<branch>` still old = the commit never happened;
- **anything still holding the lock**: `ls -la .git/index.lock` (absent = nobody is mid-write).

Real case (15.09.2026, the owner waited ~8 minutes after pressing Commit and asked «почему так долго
грузится?»): `git.exe -c user.useConfigOnly=true commit --quiet` started 13:54 with 0.02 s CPU;
`.git/COMMIT_EDITMSG` held only `#` comment lines; the capture showed a **tab named
`COMMIT_EDITMSG`** open in the editor area. Cause: the commit-message input was empty, so VS Code
opened the message file in an editor and `git commit` waits for that editor — nothing is loading.
Fix told to the user: type the message in that tab and press `Ctrl+S` (closing it without a message
aborts the commit); next time fill the message field *before* pressing Commit. Answer literally —
«это не грузится, git ждёт вас» — and name the exact thing to press.

Do NOT «help» by committing from your own shell while their pending commit is still **waiting** (a
live editor tab, `index.lock` present): when it wakes up it will commit the same staged set again —
two commits for one intent. When the wait is dead-ended instead (editor tab gone, `git.exe` idle at
~0 CPU, `.git/COMMIT_EDITMSG` empty, no lock), the working order is: kill the pids
(`Stop-Process -Id <pid1>,<pid2> -Force`) → confirm 0 git processes and no `index.lock` → confirm the
staged set is what the user meant (`git diff --cached --name-only`) → commit yourself with `-m` →
tell them to ignore VS Code's red «commit failed» and press **Refresh** in that repo's row, because
the extension state is stale after its process died.

## 5. Локальная страница или приложение «не открывается» — снять кадр своим headless-браузером

Не ждать владельца и не переспрашивать: Chrome и Edge снимают страницу одним процессом — без их
браузера и без подтверждения remote debugging.

```bash
cd "$LOCALAPPDATA/Temp" && mkdir -p probe
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --no-first-run \
  --user-data-dir="C:/Users/<user>/AppData/Local/Temp/probe/profile" \
  --virtual-time-budget=10000 --window-size=1440,900 \
  --screenshot="C:/Users/<user>/AppData/Local/Temp/probe/page.png" \
  --dump-dom "http://localhost:4200/login" > probe/page.dom.html 2>probe/err.txt
```

Путь к `chrome.exe` — нативный, с прямыми слэшами (MSYS его не переводит); Edge лежит в
`/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe`. `--dump-dom` + `grep -o` по селекторам
компонентов и заголовкам доказывает, что страница **отрисовалась**, а не только что сервер отдал 200;
кадр смотреть своим зрением. Ответ 200 на `index.html` сам по себе не доказывает ничего: данные экрана
проверять отдельно по URL из кода страницы.

Разбор «пустой `index.html`, ничего не открывается» для SPA-каркасов (Angular/Vite/React), порядок
`npm install` → dev-сервер, полный чек-лист проверки и уборка залоченного профиля — в
`references/local-web-app-evidence.md`.

## 6. Управлять их окном браузера, когда CDP недоступен (cua-driver)

Владелец просит «работать в моём браузере» (в его Yandex/Chrome там живут аккаунты), а запустить
этот браузер с отладочным портом нельзя: **Chromium 136+ отказывает в `--remote-debugging-port`
для профиля по умолчанию — порт просто не открывается**, хотя процесс стартует нормально. Рабочий
обход есть, но он теряет логины: отдельный `--user-data-dir` (проверено на Yandex 26.10 / Chromium
152: `--user-data-dir=...\Temp\ydbg-test --remote-debugging-port=9333` → `/json/version` отвечает,
UA `YaBrowser/26.10.0.0`). Копия/джанкшн боевого профиля — **не проверено**, за это не браться.

Читать их залогиненную сессию без CDP = cua-driver:

- `capture` требует **и `pid`, и `window_id`** (из `list_windows`); только с `window_id` ответ
  «capture targeting requires both pid and window_id»;
- `mode='vision'` даёт кадр 1:1 с окном → координаты клика = координаты кадра;
- `mode='som'` дополнительно отдаёт AX-дерево со всеми подписями страницы (брать оттуда названия
  вкладок, ссылок, кнопок), но таблицу всё равно быстрее прочитать глазами по кадру;
- **клик по индексу элемента не проходит**: драйвер ждёт `element_token` и отвечает
  «unknown argument element_index» — кликать координатами;
- **`scroll` (и SB_LINEDOWN по окну) страницу не двигает** — едет только скроллбар. Работает
  `action='key', keys='pagedown'` (PostMessage): страница листается ровно на экран, длинную
  таблицу характеристик так и читать — кадр → значения по колонкам → следующий `pagedown`;
- задержка между кадром и кликом убивает цель: ленивая подгрузка переставила блоки, и клик «на
  радио-фильтр» открыл карточку товара. Снимать свежий кадр непосредственно перед кликом и
  попадать по подписи, а не по «примерно там»;
- прокрутка/клики в чужом окне меняют его состояние — сказать владельцу, что именно осталось
  открытым на экране, вместо молчаливого «я вернул как было».

## Pitfalls

- **Исходниковый `index.html` одностраничных каркасов пуст по замыслу — это не дефект.** Теги
  `<script>`/`<link>` подставляет сборщик, а под `file://` модульные скрипты вообще не грузятся, так что
  двойной клик по `src/index.html` даёт белый экран всегда. Владелец может просить «подцепи нужные
  ссылки» — правильный ответ: поднять dev-сервер (`npm install` → `npm start`/`ng serve`, обычно
  `http://localhost:4200`) и дать URL текстом; в `index.html` не дописывать ничего. Собранный `dist` —
  тоже только через HTTP-сервер.
- **Код, отправляемый браузерному инструменту, — только ASCII.** Кириллица в комментарии-подписи шага
  роняет вызов до запуска (`UnicodeDecodeError: 'utf-8' codec can't decode byte 0xce ...`) — подписи
  писать латиницей.
- **Занятый профиль headless-браузера не даёт удалить temp-папку** (`Device or resource busy`):
  сначала добить процессы этого профиля фильтром по строке `--user-data-dir`
  (`Get-CimInstance Win32_Process` → `Stop-Process -Force`), потом `rm -rf` — см.
  `references/local-web-app-evidence.md`. Фильтр обязателен, чтобы не закрыть браузер владельца.
- **Measure at the user's entry point.** `http://127.0.0.1:port/...` and
  `file:///C:/.../index.html` are different worlds: under `file://` Chrome treats every local
  file as its own origin, so a wrapper page cannot read into an iframe, `contentDocument` is
  `null`, and any script that sizes or styles the child silently does nothing. `postMessage`
  still crosses that boundary — ship the measurement, not the assumption.
- Before concluding «их картина невозможна», check entry point, window size and zoom
  (`devicePixelRatio`) — most «impossible» screenshots are an environment difference, not a
  false claim. And a defect report is a task, not a discussion: reproduce at their entry
  point, then fix.
- Keep captures in the temp dir, crop to the relevant region, and do not narrate unrelated
  private content you happened to see.
- **Стоп-диагноз по одному кадру не ставить.** Снимок показывает, ЧТО видно; причину («ждёт
  редактора», «держится lock», «уже дописал объекты, но ветка старая») даёт только пара
  «окно + состояние процесса и mtimes в `.git`» — см. раздел 4.
- **Мелкий текст UI читать вырезкой с увеличением.** Ветку, счётчики синхронизации, подписи вкладок
  в полном кадре не разобрать: `im.crop((x1,y1,x2,y2))` → `resize(×2–3, LANCZOS)` → смотреть вырезку.
  Помнить про масштаб: vision отдаёт координаты в уменьшенном пространстве, для реальных пикселей
  умножать на коэффициент (сообщённый «×2.00» и т.п.), иначе координаты для владельца уедут — я дважды
  вырезал не ту полосу вкладок.
- Long inline shell one-liners with quotes and braces get rejected by the command parser —
  put diagnostic code in a `.py` file or run it through `execute_code`.
- **Перед тем как указывать на элемент UI, снять окно заново.** За время переписки полоса вкладок и
  панели уезжают: вкладка `COMMIT_EDITMSG` исчезла, а `git commit` остался висеть; подсказка «нажмите
  вторую вкладку» устарела за минуты, а вырезка не той полосы выглядит как «вкладки нет». Смотреть
  свежий кадр, проверять, что в вырезке действительно тот элемент, по которому даются координаты, и
  называть видимую подпись/иконку, а не «третья вкладка слева».
- **Отсутствие элемента на кадре — тоже показание.** Нет вкладки/кнопки, которую видят только владельцы
  (у организаций GitHub — вкладки `Settings`) — значит роль участника, и это точнее любой догадки. Перед таким
  выводом увеличить вырезку этой зоны, чтобы исключить переполнение меню: сначала строка вкладок, потом
  правый край с «…». Формулировать вывод как «на кадре этого нет», а не как «система не позволяет».
- **Состояние формы важнее её адреса.** Если пользователь открыл страницу настройки «из» организации, поля
  всё равно могут показывать его личный аккаунт: читать выбранные значения в полях (`Owner`,
  `Choose visibility`) и говорить о них, а не о том, что обещает URL.
- **Убрать за собой.** Кадр и все вырезки удалять сразу после ответа (`rm` в temp): у этого владельца
  проверочные материалы не хранятся вообще, и в отчёте он ждёт фразу, что снимал и что удалил.
