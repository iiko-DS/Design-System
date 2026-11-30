# Локальное веб-приложение: поднять его и доказать, что оно открывается

Разбор класса задач «вот файл/папка проекта, там ничего не открывается — сделай, чтобы открылось».

## Почему `src/index.html` одностраничных каркасов открывается пустым

`index.html` в исходниках Angular / Vite / React — это шаблон, а не страница:

- в нём намеренно нет ни `<script src="main.js">`, ни `<link href="styles.css">` — их подставляет
  сборщик при `ng serve` / `ng build`;
- `<base href="/">` рассчитан на сервер, а не на файловую систему;
- под `file://` браузер считает каждый файл своим origin-ом и блокирует модульные скрипты, поэтому
  даже дописанные руками теги дадут белый экран.

Следствие: **`index.html` править не нужно** (владелец просит «подцепи все нужные ссылки» — их
цепляет сборщик). Собранный `dist/` тоже нельзя открыть двойным кликом: и его подают через HTTP.

## Порядок действий

```bash
cd <project>/client                      # папка с package.json клиента
cat package.json                         # скрипты: start = ng serve / vite; есть ли devDependencies
cat .npmrc                               # ignore-scripts=true и прочее — влияет на install
npm install --no-audit --no-fund         # ~1 мин на Angular 22 (467 пакетов)
npx ng serve --port 4200                 # или npm start; запускать в фоне
```

Ждать готовности циклом, а не `sleep`:

```bash
for i in $(seq 1 20); do c=$(curl -sS -o /dev/null -w "%{http_code}" http://localhost:4200/ 2>/dev/null); [ "$c" = 200 ] && break; sleep 5; done
```

## Доказательство, что отрисовалось (headless, без их браузера)

```bash
cd "$LOCALAPPDATA/Temp" && mkdir -p probe
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --no-first-run \
  --user-data-dir="C:/Users/<user>/AppData/Local/Temp/probe/profile" \
  --virtual-time-budget=10000 --window-size=1440,900 \
  --screenshot="C:/Users/<user>/AppData/Local/Temp/probe/login.png" \
  --dump-dom "http://localhost:4200/login" > probe/login.dom.html 2>probe/err.txt

grep -o 'ih-login-page\|ih-field\|Вход в систему' probe/login.dom.html | sort | uniq -c
```

- Edge: `/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe`.
- Путь к exe и к `--user-data-dir`/`--screenshot` — нативный, прямые слэши: MSYS их не переводит.
- `--dump-dom` + `grep` по селекторам компонентов и по текстам: доказывает рендер, а не только ответ сервера.
- Кадр смотреть своим зрением (`vision_analyze`), отдельно проверить ролевые экраны того же приложения
  и данные: `curl -sS -o /dev/null -w "%{http_code}" http://localhost:4200/<путь данных>`.
- Ассеты и внешние шрифты: 200 на `styles.css`, `favicon.svg`, `data/*.json`; тогда в отчёте
  перечислять, что именно проверено, а не «страница открылась».

## Уборка

Профиль headless-браузера остаётся залоченным, пока жив процесс, и `rm -rf` temp-папки падает с
`Device or resource busy`. Сначала добить процессы этого профиля (фильтр по строке `--user-data-dir`,
чтобы не тронуть браузер владельца), затем удалить:

```bash
powershell.exe -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"Name='chrome.exe'\" | Where-Object { \$_.CommandLine -like '*probe*' } | Select-Object -ExpandProperty ProcessId" | tr -d '\r' | while read pid; do [ -n "$pid" ] && taskkill //PID "$pid" //F; done
rm -rf "$LOCALAPPDATA/Temp/probe"
```

Проверочные кадры у этого владельца не хранить: удалять сразу после ответа и написать в ответе, что удалёнo.

## Два грабля

- **Код для браузерного инструмента — только ASCII.** Кириллица в комментарии-подписи шага роняет
  вызов до запуска: `UnicodeDecodeError: 'utf-8' codec can't decode byte 0xce in position 2`.
- **Требование подтвердить remote debugging в их Chrome** (тик в `chrome://inspect/#remote-debugging`,
  затем ещё одно окно Allow при подключении) — это про их браузер. Не ждать владельца: кадр снимать
  headless-командой выше.

## Пример из практики (21.09.2026)

`C:/Users/<user>/Downloads/ihosm-main/ihosm-main/client` — Angular 22, «XHOSM, управление облачными
серверами». Владелец открыл `client/src/index.html` через `file://` и видел пустую страницу. Файл
(17 строк) — шаблон без скриптов; правки не требовались. После `npm install` + `npx ng serve --port 4200`
проверено headless-съёмкой: `/login` — форма входа с тёмной полосой XHOSM; `/servers` — таблица
с 14 серверами, данные пришли из `public/data/servers.raw.json` (200), шрифты IBM Plex — из Google Fonts.
Ответ владельцу: URL текстом (`http://localhost:4200/`), примеры экранов, команда `npm start` для
повторного запуска, оговорка, что `dist` тоже подаётся только через HTTP, и что фоновый dev-сервер
живёт до конца сессии.
