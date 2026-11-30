# Form field+Input — verified Figma facts (2026-08-22 session)

Source: Figma API, DS file `CJBjyS1OnRXqiOqaXYVCVd`, page «     Form field+Input»,
COMPONENT_SET **Input** node **52670:7573**.

## componentPropertyDefinitions (exact panel controls)

Variants: `Size` M/S/XS · `Variant` Empty/Populated/No label up · `State`
Default/Hover/Focus/Focus+Placeholder/Focus+Value/Error/Error+Hover/Disable.
Booleans (default): Label ✓, Element left ✓, Element right ✓, Support text ✓, Input text ✓, Hint text ✓,
Support ✗. Texts: Input text «Input text», Label text «Label», Support text «Support text»,
Hint text «Hint text».

## The REAL variant set — 29, NOT 32

Verified by listing the COMPONENT_SET children. Do NOT build the full `3 × 3 × 8` cross-product.

- **M / Populated** — all 8 states.
- **M / Empty** — only 5: Default, Hover, Error, Error+Hover, Disable. **No Focus/Focus+Placeholder/Focus+Value.**
- **S / No label up** — 8 states.
- **XS / No label up** — 8 states.
- Total = 8 + 5 + 8 + 8 = **29** variants (13 M + 8 S + 8 XS).

Render absent combos as a non-clickable placeholder (`—`, `.matrix-none`) — don't invent them.

## Sizes (from variant nodes + Input/[M|S|XS] size/* tokens)

- M: 48px, pad 12/12, text 16px, radius 12.
- S: 36px, pad 6/12 (top/bottom 6, left/right 12), text 16px, radius 12.
- XS: 28px, pad 4/8 (top/bottom 4, left/right 8), text 14px, **radius 0** (`Input/XS size/Border radius = 0px`),
  **background transparent** (Input Frame fill `visible:false`) — differs from old page which had radius 12 + fill.

## State colours (Input/Filled/[State]/* from tokens.css / DS.json)

bg: default/focus/error #F8F9FC, hover/error-hover #F5F5F5, disable #F5F5F5.
border: default #E0E0E0, hover #9E9E9E, focus #448AFF, error #FF5252, disable #EBEBEB.
label: default/hover #616161, focus #448AFF, error #FF5252, disable #9E9E9E.
text: #333333 (disable #9E9E9E). support: #616161 (error #FF5252, disable #9E9E9E).

## Icons — SVG vector, from Figma, NOT material-icons font

- Left (`Element left`) always `info`.
- Right (`Element right`): `info`, but **`close`** only for `M + Populated + Focus/Focus+Placeholder/Focus+Value`; in
  Error/Error+Hover the right icon is `info` coloured **#FF5252**; Disable → #9E9E9E.
- Component ids (read from INSTANCE `componentId` FIELD, not by splitting the id string):
  `info` = **56968:11854**, `close` = **56539:3742**.
- **Quirk:** both are library icons — `children` empty even at `depth=10`, SVG render (`?format=svg`) returns
  `null`; only PNG render works (`?format=png&scale=4` gave `/opt/data/figma_refs_input/icon_info_4x.png`,
  `icon_close_4x.png`). For an inline SVG use a LOCAL wrapper id that does render to SVG (e.g. node `54025:273`
  produced the working «i in circle» path). Build the SVG with `fill="currentColor"` so state colours apply.
- The material-icons font FILLS the glyph (user: «иконка залитая») vs Figma's outline — that mismatch is why
  material-icons was rejected. Use the SVG path.

## Empty-variant content

M/Empty shows `Label` 16px #616161 **inside** the field (from variant node: `Input content → TEXT Label 16px/400 #616161`),
with NO outer label layer. Only Populated shows the outer 12px label above the value. So `showLabel` must be
`m && variant === 'populated'`.

## Adaptive properties panel (user: «при активном саппорт открываются ещё 2 тогла»)

The instance property panel is NOT a flat dump of the 14 properties. Verified from the user's Figma screenshots:

- **Support OFF** → base controls only: Size, Variant, State, Element left, Element right, Support, **Label text**.
  No Label / Input text / Hint text toggles, no Support text / Hint text text fields.
- **Support ON** → adds **2 toggles** (Support text, Hint text) AND their text fields (Label text, Support text,
  Hint text), values «Support text» / «Hint text», both toggles default ON.

Implementation: hidden `#sup-toggles` + `#sup-texts` blocks (`display:none`), revealed by the `Support` switch on
`change`/`click` (toggle helper + re-render), reading sub-values only when Support is ON. Don't render all 14 as
static controls — that was rejected as «настроек больше, чем в фигме».

### Second conditional axis — Variant (user: «опять не все вытащил»)

The panel is adaptive on **TWO** axes. `Variant=Populated` also reveals a group the base panel hides:

- **`Variant=Populated`** → adds **`Label`** toggle + **`Input text`** toggle + the **`Input text`** text field.
  In Populated Figma has real Label and Input-text layers; in Empty the field only shows a `Label` string, so
  Empty/No label up show NO Label/Input-text controls.
- Implement as separate hidden blocks `#pop-toggles` (Label, Input text switches) + `#pop-texts` (Input text
  field), revealed on selecting `Variant=Populated` (toggle helper on the Variant select's item click).
- Preview value swap: Populated → field value = `Input text` text-control value; Empty → field value = `Label text`.
  `showLabel = (variant==='populated') && Label-toggle`.

Verified acceptance test: with Empty+Support OFF the panel shows ONLY Size/Variant/State/Element left/Element
right/Support/Label text (7 controls); flipping Variant to Populated or Support to ON each adds its own group.

## Support row layout (Support text / Hint text)

The support row is **two columns**, NOT one run-on line: `Support text` left, `Hint text` right. Frames are
`Text` (176px) + `Hint` (74px) side by side = 250px field width. CSS: `.ds-input__support-row { display:flex;
justify-content: space-between }`. A flat `<div>` with both spans sits them adjacent as «Support textHint text»
— the user flagged this as a bug («слеплено»).

## publish_ds_web.py 409 «does not match <sha>» — repro & fix

The script uses `.ds-web-sync-state` (sha256 + file_sha per file) to skip unchanged files. A 409 on a file
means its stored `file_sha` no longer matches GitHub (file changed locally or on GitHub out-of-band). The
script exits on the first 409, blocking the rest.

Fix (run, then re-run publish):
```python
import json, urllib.request, urllib.error
TOKEN = open('/opt/data/.gh-token').read().strip()
state = json.load(open('/opt/data/.ds-web-sync-state'))
def sha_of(rel):
    req = urllib.request.Request('https://api.github.com/repos/Anders7Rusk/iiko-ds-web/contents/'+rel,
        headers={'Authorization':'Bearer '+TOKEN,'Accept':'application/vnd.github+json'})
    try: return json.load(urllib.request.urlopen(req, timeout=30)).get('sha')
    except urllib.error.HTTPError: return None
n=0
for rel in list(state.keys()):
    s = sha_of(rel)
    if s and state[rel].get('file_sha') != s:
        state[rel]['file_sha'] = s; n+=1
json.dump(state, open('/opt/data/.ds-web-sync-state','w'))
print('refreshed file_sha:', n)
```
Then `python3 /opt/data/scripts/publish_ds_web.py`. Alternatively delete the one stale entry so the script
re-reads it from GitHub.

## Workflow gotcha

The deliverable page is developed in a session subfolder (`form-field/input.html`) but the user opens the
ROOT `/opt/data/iiko-ds-web/input.html` (and the GitHub Pages URL). Update the root file locally too, not just
the subfolder — otherwise the user reports «осталась старая иконка». Use `?v=` on asset links; bump to a
never-used value for the CDN.
