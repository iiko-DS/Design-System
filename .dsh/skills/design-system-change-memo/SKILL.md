---
name: design-system-change-memo
description: "Use when making recurring memo of closed DS Jira tasks PDF."
---

# Design-system change memo (recurring)

Turn the closed Design-System Jira tasks into the «Памятка: обновление дизайн-системы» — a 3-section brief (клиенты / партнёры / продажи) plus a PDF copy. Validated end-to-end on iiko DS tasks (jira.iiko.ru, projects PB/WEB/DSGN; session 20260813_084106_12d1ed produced «Памятка_обновление_дизайн-системы.md/pdf»). Runs on a schedule (every 2 months) — output must be self-contained, no follow-up questions.

## Workflow

1. **Search closed DS tasks in Jira** (MCP `mcp__atlassian__jira_search`):
   `status = Closed AND (summary ~ "design system" OR description ~ "design system") ORDER BY updated DESC`
   - Minimal fields: `key,summary,status,updated,issuetype` (+ `description` only when writing requirements/benefits).
   - Expect noise: `text ~`/`~` matches unrelated tickets. Filter to real DS work: project **PB** type **PB Design** (component work), plus WEB (ng-iiko-common) and DSGN (design-team internal). ~35–40 real tasks from ~90 hits.
   - Large responses truncate (~128K chars): paginate with `start_at`/`limit 50`, batch re-fetches with `key in (PB-7169, ...)` (~20–25 keys per call), fire parallel calls in one turn.
2. **Classify by client-visible benefit** (state the criterion explicitly in the memo):
   - *Польза*: result lands in the interface the client sees — any UI element, palette-driven visible rules, marketplace content rules.
   - *Техническое*: stays inside the team — docs, internal list sync, handoff/test artifacts, internal color reference. Client sees nothing.
   - If the user later refines the criterion («Клиенты — польза, без технических терминов»), re-split and call out what moved.
3. **Write the memo** (`Памятка_обновление_дизайн-системы.md`, Russian, markdown):
   - Header: source (N закрытых задач, проекты PB/WEB/DSGN), «Изменения визуальные… Функциональность сохраняется».
   - **§1 Клиенты — польза**: plain-language table «Элементы | Что это даёт клиенту | Задачи» (group components by experience: вкладки, поля, чекбоксы, меню, уведомления…). NO technical jargon — translate component names to what the client experiences («поле с подсказками», not «autocomplete»). Technical items in a separate short table «Чисто техническое — клиент ничего не увидит» with why.
   - **§2 Партнёры — что изменилось + типовые вопросы**: visible changes grouped by area, marketplace rules if any, «внутренняя подготовка незаметна»; FAQ with «не зафиксировано — уточнить у менеджера» where data has no answer.
   - **§3 Продажи — три тезиса**: modern unified look / staff efficiency (faster onboarding, fewer errors) / no disruption. No jargon, no task keys.
4. **Generate PDF**: `python scripts/md2pdf.py Памятка_обновление_дизайн-системы.md Памятка_обновление_дизайн-системы.pdf "Памятка: обновление дизайн-системы iiko"` (reportlab in uv venv — see script header; venv at `scripts/.venv-pdf` or create on first run).
5. **Verify**: extract text from the PDF with pypdf and probe a Cyrillic word (line breaks split phrases: `Функциональность\nсохраняется`).
6. **Deliver**: for scheduled runs, end the final answer with `MEDIA:/abs/path/Памятка_обновление_дизайн-системы.pdf` so the gateway attaches the file to the delivered message.

## Pitfalls

- Never invent facts beyond source data (dates, API impact, mobile scope) — say «не зафиксировано» instead.
- Statuses on jira.iiko.ru are Russian («Закрыт» = Closed); `expand=changelog` shows who/when closed.
- Task descriptions of PB Design tasks contain the actual component requirements — the source when the memo needs specifics.
- If Jira errors «Invalid header-based Jira token» → `JIRA_TOKEN` env var missing on the host; report, don't fabricate data.

## Support files

- `scripts/md2pdf.py` — markdown-subset → UTF-8 PDF with DejaVu (Cyrillic) fonts; parameterized, reusable.
