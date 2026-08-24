"""
Extract centre-lane drop-path sprites from individual hi-res PNGs.

Place source files at repo root: pathC_0.png … pathC_5.png
(one pose per canvas, any size).

Outputs:
  public/sprites/path/pathC_N.png       — LCD fallback (fixed game size)
  public/sprites/path/pathC_hires_N.png — trimmed hi-res silhouette
  tools/pathC_preview.png               — side-by-side preview

Run:  python3 tools/extract_path_center.py
"""
import json
import os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public/sprites/path")
PREVIEW = os.path.join(ROOT, "tools/pathC_preview.png")
INK_CUT = 140
SUPERSAMPLE = 4

TARGET_LCD: dict[int, tuple[int, int]] = {
    0: (10, 10),
    1: (15, 11),
    2: (13, 23),
    3: (16, 20),
    4: (17, 21),
    5: (20, 21),
}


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


def trim_ink(im):
    px = im.load()
    w, h = im.size
    minx, miny, maxx, maxy = w, h, 0, 0
    found = False
    for y in range(h):
        for x in range(w):
            if px[x, y][3] > 128:
                minx = min(minx, x)
                miny = min(miny, y)
                maxx = max(maxx, x)
                maxy = max(maxy, y)
                found = True
    if not found:
        return im
    return im.crop((minx, miny, maxx + 1, maxy + 1))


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
                    if hp[xx, yy][3] > 128:
                        op[sx, sy] = (0, 0, 0, 255)
                        break
                else:
                    continue
                break
    return out


def extract_step(index: int):
    src_path = os.path.join(ROOT, f"pathC_{index}.png")
    if not os.path.isfile(src_path):
        raise FileNotFoundError(f"Missing source: pathC_{index}.png")
    sheet = Image.open(src_path).convert("RGBA")
    crop = trim_ink(clean_ink(sheet))
    lcd_w, lcd_h = TARGET_LCD[index]
    lcd = downsample_lcd(crop, lcd_w, lcd_h)
    return lcd, crop


def build_preview(pairs: list[tuple[Image.Image, Image.Image, int]]):
    """Hi-res | LCD columns for each step."""
    pad = 12
    label_h = 18
    max_h = max(max(h.size[1] for _, h, _ in pairs), max(l.size[1] for l, _, _ in pairs))
    col_w = max(max(h.size[0] for h, _, _ in pairs), max(l.size[0] for _, l, _ in pairs)) + pad
    width = col_w * 2 + pad * 3
    height = label_h + (max_h + pad) * len(pairs) + pad

    canvas = Image.new("RGBA", (width, height), (178, 190, 168, 255))
    draw = ImageDraw.Draw(canvas)
    y = pad
    draw.text((pad, y), "pathC hires (trimmed)", fill=(0, 0, 0, 255))
    draw.text((col_w + pad * 2, y), "pathC LCD (in-game size)", fill=(0, 0, 0, 255))
    y += label_h

    for lcd, hires, index in pairs:
        row_h = max(lcd.size[1], hires.size[1])
        hx = pad + (col_w - hires.size[0]) // 2
        lx = col_w + pad * 2 + (col_w - lcd.size[0]) // 2
        vy = y + (row_h - hires.size[1]) // 2
        ly = y + (row_h - lcd.size[1]) // 2
        canvas.alpha_composite(hires, (hx, vy))
        canvas.alpha_composite(
            lcd,
            (lx, ly),
        )
        draw.text((pad, y - 2), f"C{index}", fill=(80, 80, 80, 255))
        y += row_h + pad

    canvas.save(PREVIEW)


def main():
    os.makedirs(OUT, exist_ok=True)
    meta = {}
    preview_rows: list[tuple[Image.Image, Image.Image, int]] = []

    for i in range(6):
        lcd, hires = extract_step(i)
        lcd_path = os.path.join(OUT, f"pathC_{i}.png")
        hires_path = os.path.join(OUT, f"pathC_hires_{i}.png")
        lcd.save(lcd_path)
        hires.save(hires_path)
        meta[f"pathC_{i}"] = {
            "source": f"pathC_{i}.png",
            "lcd": lcd.size,
            "hires": hires.size,
        }
        preview_rows.append((lcd, hires, i))
        print(f"pathC_{i}: lcd={lcd.size} hires={hires.size}")

    meta_path = os.path.join(OUT, "pathC_meta.json")
    with open(meta_path, "w") as f:
        json.dump(meta, f, indent=2)

    build_preview(preview_rows)
    print(f"Preview -> {PREVIEW}")


if __name__ == "__main__":
    main()
