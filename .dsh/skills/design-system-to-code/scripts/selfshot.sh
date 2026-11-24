#!/usr/bin/env bash
# Скриншот своей страницы headless-Chrome — «увидеть» собственный рендер без vision.
# Использование: selfshot.sh <url> <out.png> [width] [height] [virtual-time-budget]
# Сервер для URL должен быть запущен заранее (python3 -m http.server 8456).
# Первый запуск качает chrome-headless-shell (~94 МБ) в $SHELL_DIR.
set -euo pipefail
URL="${1:?url}"; OUT="${2:?out.png}"; W="${3:-1440}"; H="${4:-1000}"; VT="${5:-10000}"
SHELL_DIR="${SHELL_DIR:-/tmp/chrome-headless-shell}"
BIN="$SHELL_DIR/chrome-headless-shell-linux64/chrome-headless-shell"
if [ ! -x "$BIN" ]; then
  VER="${CHROME_VER:-126.0.6478.126}"
  ZIP="/tmp/chrome-headless-shell-$VER.zip"
  echo "скачиваю chrome-headless-shell $VER..."
  curl -s -o "$ZIP" "https://storage.googleapis.com/chrome-for-testing-public/$VER/linux64/chrome-headless-shell-linux64.zip"
  python3 - "$ZIP" "$SHELL_DIR" <<'PY'
import sys, zipfile
zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])
PY
  chmod +x "$BIN"
fi
# проверка сервера до скриншота: 000 => белый PNG, зря потратим время
if ! curl -s -o /dev/null --max-time 3 "$URL"; then
  echo "URL недоступен ($URL) — сервер не запущен?" >&2; exit 1
fi
"$BIN" --headless --disable-gpu --no-sandbox \
  --screenshot="$OUT" --window-size="$W,$H" \
  --virtual-time-budget="$VT" --hide-scrollbars "$URL" 2>/dev/null
echo "saved $OUT (${W}x${H}); анализ: uvx --with pillow --with numpy python3 analyze_pixels.py $OUT"
