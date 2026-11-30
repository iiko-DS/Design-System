#!/usr/bin/env python3
"""Переносит вкладку Figma из верхнего ряда внутрь «Токены» (подвкладка)
в инстансах страниц компонентов, созданных из СТАРОЙ (пустой) рыбы.

Когда применять: мастер component-template.html обновили (вкладка Figma
переехала в «Токены» третьей подвкладкой: Варианты / Размеры / Figma),
а старые инстансы (badge/checkbox/radio/input.html) всё ещё имеют верхнюю
вкладку tab-figma. По образцу мастера button.html.

Использование: cd /opt/data/iiko-ds-web && python3 move_figma_tab.py
(обрабатывает FILES; для одного файла — импортировать move_figma('badge.html')).
"""
import re

FILES = ['badge.html', 'checkbox.html', 'radio.html', 'input.html']

def move_figma(path):
    with open(path, encoding='utf-8') as f:
        text = f.read()

    # 1) Удалить верхнюю кнопку вкладки Figma (data-panel="tab-figma")
    new_text, n_btn = re.subn(r'^.*data-panel="tab-figma"[^\n]*\n', '', text, flags=re.M)
    if n_btn != 1:
        print(f'  [!!] верхняя кнопка tab-figma: найдено {n_btn} — пропуск файла')
        return False
    text = new_text

    # 2) Добавить подвкладку Figma после «Размеры» в Токенах
    m = re.search(r'^( *)(<button class="comp-tab" data-panel="tokens-sizes" role="tab">Размеры</button>)$', text, flags=re.M)
    if not m:
        print('  [!!] кнопка tokens-sizes не найдена — пропуск файла')
        return False
    indent, btn = m.group(1), m.group(2)
    text = text[:m.start()] + btn + '\n' + indent + '<button class="comp-tab" data-panel="tokens-figma" role="tab">Figma</button>' + text[m.end():]

    # 3) Вырезать старую панель tab-figma (комментарий + div)
    pos_div = text.find('<div class="comp-panel" id="tab-figma">')
    if pos_div == -1:
        print('  [!!] панель tab-figma не найдена — пропуск файла')
        return False
    # ближайший комментарий-заголовок перед панелью (или начинаем с самой панели)
    start = text.rfind('<!-- ====', 0, pos_div)
    if start == -1:
        start = pos_div
    end = text.find('    </main>', pos_div)
    if end == -1:
        print('  [!!] </main> не найден — пропуск файла')
        return False
    block = text[start:end]          # комментарий + панель + '\n\n'
    text = text[:start] + text[end:]

    # Извлечь только панель <div class="comp-panel" id="tab-figma"> ... </div>
    pstart = block.find('<div class="comp-panel" id="tab-figma">')
    panel = block[pstart:].rstrip() + '\n'
    panel = panel.replace('id="tab-figma"', 'id="tokens-figma"')
    # переотступ +2 пробела (панель была на 6, станет на 8)
    panel = '\n'.join(('  ' + line if line.strip() else line) for line in panel.split('\n'))

    # 4) Найти конец панели tokens-sizes (div-счётчик) и вставить после неё
    ts = text.find('<div class="comp-panel" id="tokens-sizes">')
    if ts == -1:
        print('  [!!] панель tokens-sizes не найдена — пропуск файла')
        return False
    depth = 0
    i = ts
    insert_at = None
    while i < len(text):
        open_pos = text.find('<div', i)
        close_pos = text.find('</div>', i)
        if close_pos == -1:
            break
        if open_pos != -1 and open_pos < close_pos:
            depth += 1
            i = open_pos + 4
        else:
            depth -= 1
            if depth == 0:
                insert_at = close_pos + len('</div>')
                break
            i = close_pos + len('</div>')
    if insert_at is None:
        print('  [!!] конец tokens-sizes не найден — пропуск файла')
        return False
    text = text[:insert_at] + '\n\n' + panel + text[insert_at:]

    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)

    # проверка
    ok_top = 'data-panel="tab-figma"' not in text
    ok_sub = text.count('data-panel="tokens-figma"') == 1
    ok_panel = 'id="tokens-figma"' in text and text.count('id="tab-figma"') == 0
    print(f'  OK: верхняя удалена={ok_top}, подвкладка={ok_sub}, панель перенесена={ok_panel}')
    return True

if __name__ == '__main__':
    for f in FILES:
        print(f'=== {f} ===')
        try:
            move_figma(f)
        except Exception as e:
            print(f'  [ERR] {e}')
