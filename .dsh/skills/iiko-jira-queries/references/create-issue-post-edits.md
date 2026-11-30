# Правки созданных задач в iiko Jira (проверено на пилоте 2026-10)

Операции после создания задач (использованы на PB-7986/7987/7988). Всё — `PUT /rest/api/2/issue/<key>` с JSON-файлом (`-d @file`); пустое тело ответа = успех; после каждой правки — GET-сверка.

## Метки (labels)
`labels` в PUT заменяет список ЦЕЛИКОМ. Алгоритм: GET текущих labels → дополнить (`DS_Mobile`) → PUT `{"fields":{"labels":[...]}}`. В пилоте метка ставилась на эпик и задачу (подзадачам не ставили).

## Переименование
`PUT {"fields":{"summary":"DS: Button - адаптивная версия"}}`.

## Epic Colour (customfield_11444)
Jira сама ставит дефолт (`ghx-label-8`). Очистка: `PUT {"fields":{"customfield_11444": null}}` → verify: None. Юзер просил оставить пустым.

## Тире
В summary и описании — ТОЛЬКО короткий дефис «-» (не «—»): правило юзера 2026-10. Массовая замена по описанию: `desc.replace("—","-")` + GET-проверка `count("—") == 0`. Стрелки «→» не трогать без указания.

## Полная последовательность правок (пример Button)
1. PUT labels (merge): `["DS_Mobile"]`
2. PUT summary: «DS: Button - адаптивная версия»
3. PUT customfield_11444: `null`
4. PUT description: replace «—» → «-»
5. GET-верификация: summary, labels, customfield_11444=None, count("—")==0
