# KDS order-card header constructor — audit checklist

Heuristics used for the iiko KDS «Конструктор заголовка» review. Reusable for any
constructor / data-driven display / KDS UI evaluation.

## Data integrity (critical class)
- Values from data (order number, time, table) must NEVER be replaceable by static text in the editor.
  If the editor lets the user type over «1028» and the preview shows «Заказ» — critical finding:
  kitchen loses order identification. Fix: separate «подпись/лейбл» from «значение»; custom text only
  on label-type fields.
- Mandatory fields: mark them (star/badge) and warn on save if absent («Номер заказа не отображается в шапке»).

## Destructive actions & persistence
- «Сбросить всё» needs a confirm dialog (danger style), ideally undoable.
- Save needs feedback: dirty indicator («Несохранённые изменения»/«Сохранено»), toasts, autosave draft,
  beforeunload guard.
- Type/scope changes that hide already-placed items need a confirm listing the affected fields, and the
  placed items should stay visible with a «недоступно для типа X» badge (not silently vanish).

## Control clarity
- Every control needs a label or tooltip: width slider («Ширина, %»), units, alignment, delete vs clear.
- «Очистить строку» should NOT use a close ✕ icon (reads as collapse) — backspace icon or text.
- Info icons must show actual help text (hover/focus tooltip), or be removed.
- Explain arbitrary limits («Почему 4 строки?» tooltip) and disable overflow actions with a reason toast.
- Presets/templates for non-designers: tabs or menu with one-click layouts; manual edits flip the mode to
  «Своя раскладка» (active tab derived from matching state against presets).

## Preview
- Live preview in real context (order card with composition, guests) is a strong feature — keep it.
- Preview must show realistic states: new / in progress / overdue (red button, pulsing timer, card border),
  long values (wrap/overflow check), dark theme (kitchens are dark).

## Field palette
- Group fields by category (Заказ / Гость и стол / Доставка / Оплата и статус).
- Show unavailable-for-type fields grayed out with lock (discoverability), not hidden.
- Check mark / star for used / mandatory fields; «+ Элемент» menu excludes already-used fields.

## Accessibility (constructor UI)
- Touch targets ≥36px (KDS screens are touch).
- Text contrast ≥4.5:1 (#9E9E9E on white ≈2.8:1 fails; #757575 ok).
- aria-labels on icon buttons, visible :focus-visible, keyboard alternative to drag&drop (click-to-add).
- KDS specifics: order number must be big and bold, readable from 2–3 m; header must not crowd out the
  order composition section.
