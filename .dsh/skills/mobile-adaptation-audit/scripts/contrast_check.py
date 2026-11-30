#!/usr/bin/env python3
"""WCAG-контраст пары цветов + подбор ближайшего проходящего варианта.

Usage:
    python3 contrast_check.py FG BG
    python3 contrast_check.py FG BG --target 4.5 --fix

Пример (iiko Button):
    python3 contrast_check.py "#FFFFFF" "#448AFF" --target 4.5 --fix
    # ratio 3.32  AA-normal FAIL  AA-large PASS  AAA FAIL
    # fix: #2c6bd8 -> 5.00  (AA-normal PASS)

Только stdlib. Цвета — HEX (#RGB или #RRGGBB).
"""
import sys


def hex_to_rgb(c: str):
    c = c.strip().lstrip("#")
    if len(c) == 3:
        c = "".join(ch * 2 for ch in c)
    if len(c) != 6:
        raise ValueError(f"bad hex: {c}")
    return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))


def rgb_to_hex(rgb) -> str:
    return "#%02x%02x%02x" % tuple(max(0, min(255, round(v))) for v in rgb)


def _lin(v: float) -> float:
    v = v / 255.0
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def luminance(rgb) -> float:
    r, g, b = (_lin(v) for v in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a, b) -> float:
    la, lb = luminance(a), luminance(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def verdict(ratio: float, target: float) -> str:
    return "PASS" if ratio + 1e-9 >= target else "FAIL"


def blend(rgb, toward, k: float):
    return tuple(v + (t - v) * k for v, t in zip(rgb, toward))


def nearest_fix(fg, bg, target: float, steps: int = 255):
    """Ближайший к исходному оттенок, проходящий target (в сторону чёрного или белого)."""
    best = None
    for toward in ((0, 0, 0), (255, 255, 255)):
        for i in range(1, steps + 1):
            cand = blend(fg, toward, i / steps)
            r = contrast(cand, bg)
            if r + 1e-9 >= target:
                delta = max(abs(c1 - c2) for c1, c2 in zip(cand, fg))
                if best is None or delta < best[0]:
                    best = (delta, cand, r)
                break
    return best


def report(fg, bg, target):
    r = contrast(fg, bg)
    print(f"FG {rgb_to_hex(fg)} on BG {rgb_to_hex(bg)}: {r:.2f}:1")
    print(f"  WCAG AA normal (4.5) {verdict(r, 4.5)} | "
          f"AA large (3.0) {verdict(r, 3.0)} | AAA (7.0) {verdict(r, 7.0)}")
    if r + 1e-9 < target:
        fix = nearest_fix(fg, bg, target)
        if fix:
            _, cand, cr = fix
            print(f"  FIX -> {rgb_to_hex(cand)} = {cr:.2f}:1 (target {target})")
        else:
            print("  FIX: подбором не достигается — менять роль цвета, не оттенок")
    return r


def main(argv):
    args = [a for a in argv[1:] if not a.startswith("--")]
    if len(args) < 2:
        print(__doc__)
        return 2
    target = 4.5
    if "--target" in argv:
        target = float(argv[argv.index("--target") + 1])
    fg, bg = hex_to_rgb(args[0]), hex_to_rgb(args[1])
    update = report(fg, bg, target)
    if "--fix" not in argv and update < target:
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
