"""
Extract score digits from `digits.png` (0–4 top row, 5–9 bottom row).

Outputs:
  public/sprites/digits/digit_hires_N.png  — hi-res cropped ink
  public/sprites/digits/digit_N.png        — LCD fallback (11×16 cell)
  public/sprites/digits/digit_meta.json    — per-digit draw sizes

Run:  python3 tools/extract_digits.py
"""
import json
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "digits.png")
OUT = os.path.join(ROOT, "public/sprites/digits")
INK_CUT = 140
SUPERSAMPLE = 4
DIGIT_W = 9
DIGIT_H = 13

# Row bands measured from digits.png (y0, y1).
ROWS = [(50, 380), (458, 794)]


def lum(r, g, b):
    return 0.299 * r + 0.587 * g + 0.114 * b


def clean_ink(im):
    px = im.load()
    w, h = im.size
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    op = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 40:
                continue
            l = lum(r, g, b)
            if l >= INK_CUT:
                continue
            ink = min(255, int(a * (INK_CUT - l) / INK_CUT))
            if ink > 8:
                op[x, y] = (0, 0, 0, ink)
    return out


def row_boxes(im, y0, y1):
    px = im.load()
    w, _ = im.size
    cols = [
        sum(px[x, y][3] for y in range(y0, y1 + 1) if px[x, y][3] > 40)
        for x in range(w)
    ]
    runs = []
    in_run = False
    for x, c in enumerate(cols):
        if c > 200 and not in_run:
            start = x
            in_run = True
        elif c <= 200 and in_run:
            runs.append((start, x - 1))
            in_run = False
    if in_run:
        runs.append((start, w - 1))

    boxes = []
    for x0, x1 in runs:
        miny, maxy = y1, y0
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if px[x, y][3] > 40:
                    miny = min(miny, y)
                    maxy = max(maxy, y)
        boxes.append((x0, miny, x1, maxy))
    return boxes


def downsample_lcd(crop, target_w, target_h):
    hi_w = target_w * SUPERSAMPLE
    hi_h = target_h * SUPERSAMPLE
    hi = crop.resize((hi_w, hi_h), Image.LANCZOS)
    hp = hi.load()
    out = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 0))
    op = out.load()
    for sy in range(target_h):
        for sx in range(target_w):
            for yy in range(sy * SUPERSAMPLE, min(hi_h, (sy + 1) * SUPERSAMPLE)):
                for xx in range(sx * SUPERSAMPLE, min(hi_w, (sx + 1) * SUPERSAMPLE)):
                    r, g, b, a = hp[xx, yy]
                    if a > 80 and lum(r, g, b) < INK_CUT:
                        op[sx, sy] = (0, 0, 0, 255)
                        break
                else:
                    continue
                break
    return out


def digit_cell(crop):
    """Scale glyph to DIGIT_H and centre in a fixed LCD cell."""
    cw, ch = crop.size
    glyph_w = max(1, round(cw * DIGIT_H / ch))
    glyph_w = min(glyph_w, DIGIT_W)
    glyph = downsample_lcd(crop, glyph_w, DIGIT_H)
    cell = Image.new("RGBA", (DIGIT_W, DIGIT_H), (0, 0, 0, 0))
    cell.alpha_composite(glyph, ((DIGIT_W - glyph_w) // 2, 0))
    return cell, glyph_w


def main():
    if not os.path.isfile(SRC):
        raise FileNotFoundError(f"Missing source: {SRC}")

    os.makedirs(OUT, exist_ok=True)
    sheet = Image.open(SRC).convert("RGBA")

    boxes = []
    for y0, y1 in ROWS:
        boxes.extend(row_boxes(sheet, y0, y1))
    if len(boxes) != 10:
        raise RuntimeError(f"Expected 10 digits, found {len(boxes)}")

    meta = []
    print("score digits from digits.png")
    for i, box in enumerate(boxes):
        crop = sheet.crop((box[0], box[1], box[2] + 1, box[3] + 1))
        clean = clean_ink(crop)
        cw, ch = clean.size
        lcd, glyph_w = digit_cell(clean)

        clean.save(os.path.join(OUT, f"digit_hires_{i}.png"))
        lcd.save(os.path.join(OUT, f"digit_{i}.png"))

        entry = {
            "digit": i,
            "lcdW": DIGIT_W,
            "lcdH": DIGIT_H,
            "glyphW": glyph_w,
            "sourceSize": [cw, ch],
        }
        meta.append(entry)
        print(
            f"  digit_{i}.png {DIGIT_W}×{DIGIT_H} "
            f"(glyph {glyph_w}×{DIGIT_H}, hires {cw}×{ch})"
        )

    meta_path = os.path.join(OUT, "digit_meta.json")
    with open(meta_path, "w", encoding="utf-8") as fh:
        json.dump({"digits": meta, "advance": 10}, fh, indent=2)
    print(f"  {meta_path}")


if __name__ == "__main__":
    main()
