# -*- coding: utf-8 -*-
"""Шаблон обзорной схемы сценариев: дорожки (лейны) + карточки + сквозные стрелки.

Зачем: после каталога сценариев юзер просит «нужна схема». Одна обзорная схема по потоку
сущностей (справочник → группы → киоск) закрывает запрос лучше, чем 30 отдельных блок-схем.

Как использовать:
  1) скопировать файл, заменить LANES / CROSS_ARROWS / RULES на свои данные;
  2) python3 scenario_schema_svg.py  → /opt/data/schema.svg;
  3) растрировать:  uvx --with cairosvg python3 -c \
       "import cairosvg; cairosvg.svg2png(url='/opt/data/schema.svg', write_to='/opt/data/schema.png', scale=1.6)";
  4) ОБЯЗАТЕЛЬНО посмотреть PNG вижном: стрелка может пройти сквозь плашку лейна или карточку.
     Вертикаль уводить в зазор между карточками (GAP ≈ 18 px) или в правый край карточки;
     подпись стрелки ставить на заливке цвета фона поверх линии.
  5) отдавать ПАРУ: PNG в чат + SVG (дизайнер открывает в Figma и правит).

Шрифт: DejaVu Sans — в системном окружении нет Roboto/Inter, cairosvg возьмёт что есть.
Кегль: заголовок 30, карточки 13–15, подписи 12. Ширина 2000 px — читается при зуме.
"""
from xml.sax.saxutils import escape

W = 2000
BLUE, TEXT, SUB, MUTED = "#448AFF", "#212121", "#616161", "#9E9E9E"
BORDER, BG, CARD_BG, PILL_BG = "#E0E0E0", "#F7F8FC", "#FFFFFF", "#F0F6FF"
BADGE_BG, BADGE_TX = "#FFF3E0", "#E65100"

LANE_H, CARD_H, GAP = 250, 160, 18
LANE_X, LANE_W = 40, 1920
CARDS_X, CARDS_W = 60, 1800
TOP = 110
LANE_STEP = 290

TITLE = "Схема сценариев"
SUBTITLE = "Поток: вход → справочник → группы → киоск. Источники: <вики/Jira>."

LANES = [
    {"title": "СПРАВОЧНИК", "cards": [
        {"title": "Вход", "lines": ["Управление → раздел", "→ список"]},
        {"title": "+ Добавить", "lines": ["Открывается страница", "или панель"]},
        {"title": "Поля", "lines": ["Название", "Связи", "Файл"], "badge": "ТЗ"},
        {"title": "Список", "lines": ["Поиск, фильтр", "Сортировка", "Массовые действия"]},
    ]},
    {"title": "ГРУППЫ", "cards": [
        {"title": "Создать", "lines": ["Название", "Даты", "Активировать"]},
        {"title": "Состав", "lines": ["Панель выбора", "Порядок", "Интервал"]},
        {"title": "Активация", "lines": ["Проверка конфликтов", "Ошибка / активация"]},
    ]},
    {"title": "ПОТРЕБИТЕЛЬ", "cards": [
        {"title": "Синхронизация", "lines": ["Забирает конфигурацию", "по revision"]},
        {"title": "Показ", "lines": ["По типу", "Ротация"]},
        {"title": "Клик", "lines": ["Переход", "Деактивация"]},
    ]},
]

# Сквозные стрелки: точки излома + подпись. Координаты ниже посчитаны под ДЕМО-набор
# (4 карточки в 1-й дорожке, по 3 во 2-й и 3-й). При замене LANES пересчитать x по фактическим
# карточкам: x_j = CARDS_X + j*(w+GAP), центр = x_j + w/2, где w = (CARDS_W-(n-1)*GAP)/n.
# Вертикаль вести в зазор между карточками или в правый край карточки, чтобы не перекрыть
# плашку заголовка лейна (она занимает x = LANE_X+20 … LANE_X+270).
CROSS_ARROWS = [
    {"points": [(1642, 330), (1642, 380), (960, 380), (960, 454)], "label": "в группу", "lx": 1300, "ly": 374},
    {"points": [(1566, 620), (1566, 670), (354, 670), (354, 744)], "label": "активна", "lx": 900, "ly": 664},
]

RULES = [
    ("Правило или ограничение", "(источник)"),
    ("Второе правило", "(задача)"),
    ("Третье правило", ""),
]

out = []
def add(s): out.append(s)


def text(x, y, s, size=13, fill=SUB, weight="normal", anchor="start", ls=0):
    add(f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}" font-weight="{weight}" '
        f'text-anchor="{anchor}" letter-spacing="{ls}">{escape(s)}</text>')


add(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="1170" viewBox="0 0 {W} 1170" '
    f'font-family="DejaVu Sans, Roboto, Arial, sans-serif">')
add(f'<rect width="{W}" height="1170" fill="{BG}"/>')
text(40, 54, TITLE, 30, TEXT, "bold")
text(40, 84, SUBTITLE, 13.5, MUTED)


def lane(y, title):
    add(f'<rect x="{LANE_X}" y="{y}" width="{LANE_W}" height="{LANE_H}" rx="16" fill="{CARD_BG}" '
        f'stroke="{BORDER}" stroke-width="1.5"/>')
    add(f'<rect x="{LANE_X+20}" y="{y+12}" width="250" height="30" rx="15" fill="{PILL_BG}"/>')
    text(LANE_X + 38, y + 32, title, 12, BLUE, "bold", ls=0.6)


def card(lane_y, x, w, num, title, lines, badge=None):
    y = lane_y + 60
    add(f'<rect x="{x}" y="{y}" width="{w}" height="{CARD_H}" rx="12" fill="#FFFFFF" stroke="{BORDER}" stroke-width="1.5"/>')
    add(f'<circle cx="{x+24}" cy="{y+26}" r="11" fill="#E8F1FF"/>')
    text(x + 24, y + 30, str(num), 12, BLUE, "bold", "middle")
    text(x + 44, y + 31, title, 15, TEXT, "bold")
    if badge:
        add(f'<rect x="{x+w-56}" y="{y+12}" width="44" height="19" rx="9.5" fill="{BADGE_BG}"/>')
        text(x + w - 34, y + 26, badge, 10, BADGE_TX, "bold", "middle")
    for k, ln in enumerate(lines):
        text(x + 18, y + 60 + k * 21, ln, 13, SUB)


def harrow(x1, x2, y):
    add(f'<line x1="{x1}" y1="{y}" x2="{x2-9}" y2="{y}" stroke="{BLUE}" stroke-width="1.8"/>')
    add(f'<polygon points="{x2-9},{y-5} {x2},{y} {x2-9},{y+5}" fill="{BLUE}"/>')


for i, lane_data in enumerate(LANES):
    y = TOP + i * LANE_STEP
    lane(y, lane_data["title"])
    cards = lane_data["cards"]
    w = (CARDS_W - (len(cards) - 1) * GAP) / len(cards)
    for j, c in enumerate(cards):
        x = CARDS_X + j * (w + GAP)
        card(y, x, w, j + 1, c["title"], c.get("lines", []), c.get("badge"))
        if j:
            harrow(x - GAP + 2, x - 2, y + 140)


def cross(points, label, lx, ly):
    d = f"M{points[0][0]},{points[0][1]}" + "".join(f" L{px},{py}" for px, py in points[1:])
    add(f'<path d="{d}" fill="none" stroke="{BLUE}" stroke-width="2"/>')
    ex, ey = points[-1]
    add(f'<polygon points="{ex-6},{ey-9} {ex+6},{ey-9} {ex},{ey}" fill="{BLUE}"/>')
    if label:
        wpx = len(label) * 7.0 + 16
        add(f'<rect x="{lx-wpx/2}" y="{ly-15}" width="{wpx}" height="22" rx="11" fill="{BG}"/>')
        text(lx, ly, label, 12, BLUE, "bold", "middle")


for arrow in CROSS_ARROWS:
    cross(arrow["points"], arrow.get("label"), arrow.get("lx", 0), arrow.get("ly", 0))

# ── нижняя плашка правил ──────────────────────────────────────────────────
STRIP_Y = 980
add(f'<rect x="{LANE_X}" y="{STRIP_Y}" width="{LANE_W}" height="150" rx="16" fill="{CARD_BG}" stroke="{BORDER}" stroke-width="1.5"/>')
text(LANE_X + 24, STRIP_Y + 32, "Правила и ограничения", 15, TEXT, "bold")
for k, (rule, src) in enumerate(RULES):
    col, row = k % 3, k // 3
    x = LANE_X + 24 + col * 636
    y = STRIP_Y + 66 + row * 30
    add(f'<circle cx="{x}" cy="{y-4}" r="3" fill="{BLUE}"/>')
    add(f'<text x="{x+14}" y="{y}" font-size="12.5" fill="{SUB}">{escape(rule)}')
    if src:
        add(f'<tspan fill="{MUTED}"> {escape(src)}</tspan>')
    add('</text>')

add(f'<line x1="{LANE_X+24}" y1="{STRIP_Y+134}" x2="{LANE_X+64}" y2="{STRIP_Y+134}" stroke="{BLUE}" stroke-width="2"/>')
add(f'<polygon points="{LANE_X+55},{STRIP_Y+129} {LANE_X+64},{STRIP_Y+134} {LANE_X+55},{STRIP_Y+139}" fill="{BLUE}"/>')
text(LANE_X + 72, STRIP_Y + 138, "поток", 12, SUB)
add(f'<rect x="{LANE_X+160}" y="{STRIP_Y+125}" width="44" height="19" rx="9.5" fill="{BADGE_BG}"/>')
text(LANE_X + 182, STRIP_Y + 139, "ТЗ", 10, BADGE_TX, "bold", "middle")
text(LANE_X + 212, STRIP_Y + 138, "новое требование", 12, SUB)

add('</svg>')

open('/opt/data/schema.svg', 'w', encoding='utf-8').write("\n".join(out))
print("saved /opt/data/schema.svg")
