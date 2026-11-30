# Observed Figma API behavior — iiko team, 2026-08-18

Context: token `/opt/data/.figma-token` (account asukharev@iiko.ru — Андрей Сухарев, uid 1010242220775620878).
Team: `1100417974182778930` (общая папка команд: folder `241255467`).

## Scopes present in this token (taken verbatim from the 403 error message)
`current_user:read, file_comments:read, file_comments:write, file_content:read, file_metadata:read, file_versions:read, library_assets:read, library_content:read, team_library_content:read, file_dev_resources:read, file_dev_resources:write, folders:read, webhooks:read, webhooks:write`
**MISSING: `projects:read`** — and it stays missing even when the user ticks ALL checkboxes when creating a new PAT (verified: 2 fresh tokens returned the IDENTICAL scope list; the «View projects» checkbox does not exist in the PAT UI for this org). Do not ask the user to regenerate for this.

## Endpoint results (all tested live)

| Endpoint | Result |
|---|---|
| `GET /v1/me` | 200 — id/email/handle |
| `GET /v1/teams/{id}/components` | 200 — 30 components in library |
| `GET /v1/teams/{id}/projects` | 403 — requires `projects:read` (error lists token scopes) |
| `GET /v1/teams/{id}/variables` | 404 — use `/v1/files/{key}/variables` per file instead |
| `GET /v1/folders/{folder_id}` | 404 |
| `GET /v1/teams/{id}/folders` | 404 |
| `GET /v1/folders/{folder_id}/files` | 404 |
| `GET /v1/files/{key}?depth=1` | 200 — top-level structure (~19KB for DS file) |
| `GET /v1/files/{key}/comments` | 200 — 587KB for DS file (hundreds of comments) |
| `GET /v1/files/{key}/nodes?ids=54367:2214` | 200 — 1MB: CANVAS «🟡🔵Banners» page (741 nodes, 12 banner variants) |
| `GET /v1/files/{key}/components` | 200 — 1079 components in DS file |
| `GET /v1/files/{key}/styles` | 200 — 107 styles (66 FILL, 36 TEXT, 5 EFFECT) |
| `GET /v1/files/{key}/variables` | 404 — file has NO Figma Variables enabled; tokens live in styles + raw node values (instances carry no styleId links) |

DS file (iiko Web DS — New): key `CJBjyS1OnRXqiOqaXYVCVd`, page «Banners» node `54367:2214`.

## Lessons

1. **403 scope error is a diagnostic gift**: the `"Invalid scope(s): ..."` list after the colon is the token's real scope set. Diff it against the required scope — but DON'T tell the user to tick a checkbox that the PAT UI doesn't offer (see scope note above); the reliable fix is direct file links.
2. **Folder URLs (`/files/team/{id}/folder/{fid}`) map to no working endpoint** with this scope set (3 guesses, all 404). Ask for a file link — don't keep guessing endpoint shapes.
3. **Team invite URLs (`/team_invite/redeem/{code}`) redirect to signup/login** in an unauthenticated browser — confirmed they carry no API-usable credential.
4. **Per-file endpoints all work** with `file_content:read` + `file_comments:read/write`: comments, structure, nodes, components, styles. `variables` 404 = Variables not enabled in that file. Design edits via REST are impossible; posting comments is possible (`file_comments:write`).
