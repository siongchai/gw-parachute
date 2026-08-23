"""
Extract Game B palm-hang swing sprites from swing_0.png / swing_1.png.

Run:  python3 tools/extract_hang_swing.py
"""
import json
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public/sprites/parachutist")
LCD_H = 32
HIRES_SCALE = 3
INK_CUT = 140
SUPERSAMPLE = 4
GAME_W = 164
PALM_X = 125
PALM_Y = 31
HOOK_X = 125
HOOK_Y = 41


def lum(r, g, b):
    return 0.299 * r + 0.587 * g + 0.114 * b


def content_bbox(im):
    px = im.load()
    w, h = im.size
    minx, miny, maxx, maxy = w, h, 0, 0
    found = False
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a > 80 and lum(r, g, b) < 180:
                minx = min(minx, x)
                miny = min(miny, y)
                maxx = max(maxx, x)
                maxy = max(maxy, y)
                found = True
    if not found:
        return 0, 0, w, h
    return minx, miny, maxx, maxy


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


def downsample_hires(crop, target_w, target_h):
    hi = crop.resize((target_w, target_h), Image.LANCZOS)
    hp = hi.load()
    out = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 0))
    op = out.load()
    for y in range(target_h):
        for x in range(target_w):
            r, g, b, a = hp[x, y]
            if a < 40:
                continue
            l = lum(r, g, b)
            if l >= INK_CUT:
                continue
            ink = min(255, int(a * (INK_CUT - l) / INK_CUT))
            if ink > 8:
                op[x, y] = (0, 0, 0, ink)
    return out


def canopy_apex(im):
    """Hook pixel — average x of topmost ink row."""
    px = im.load()
    w, h = im.size
    for y in range(h):
        xs = [x for x in range(w) if px[x, y][3] > 128]
        if xs:
            return round(sum(xs) / len(xs)), y
    return w // 2, 0


def extract_frame(index: int):
    src_path = os.path.join(ROOT, f"swing_{index}.png")
    src = Image.open(src_path).convert("RGBA")
    minx, miny, maxx, maxy = content_bbox(src)
    crop = clean_ink(src.crop((minx, miny, maxx + 1, maxy + 1)))
    cw, ch = crop.size
    lcd_w = max(1, round(cw * LCD_H / ch))
    lcd = downsample_lcd(crop, lcd_w, LCD_H)
    lcd = trim_ink(lcd)
    lw, lh = lcd.size
    hires_w, hires_h = lw * HIRES_SCALE, lh * HIRES_SCALE
    hires = downsample_hires(crop, hires_w, hires_h)
    hires = trim_ink(hires)
    apex = canopy_apex(lcd)
    return lcd, hires, apex


def preview(lcd0, lcd1, apex0, apex1):
    palm = Image.open(os.path.join(ROOT, "public/sprites/palm/palm_right.png")).convert("RGBA")
    scene = Image.new("RGBA", (GAME_W, 108), (178, 190, 168, 255))
    scene.alpha_composite(palm, (PALM_X, PALM_Y))
    for sp, apex, ox in ((lcd0, apex0, -18), (lcd1, apex1, 18)):
        x = int(round(HOOK_X - apex[0] + ox))
        y = int(round(HOOK_Y - apex[1]))
        scene.alpha_composite(sp, (x, y))
    prev_dir = os.path.join(ROOT, "tools")
    os.makedirs(prev_dir, exist_ok=True)
    scene.save(os.path.join(prev_dir, "hang_swing_preview.png"))


def main():
    os.makedirs(OUT, exist_ok=True)
    meta = {}
    frames = []
    for i in (0, 1):
        lcd, hires, apex = extract_frame(i)
        lcd_path = os.path.join(OUT, f"hang_swing_{i}.png")
        hires_path = os.path.join(OUT, f"hang_swing_hires_{i}.png")
        lcd.save(lcd_path)
        hires.save(hires_path)
        meta[f"hang_swing_{i}"] = {
            "lcd": lcd.size,
            "hires": hires.size,
            "apex": {"x": apex[0], "y": apex[1]},
        }
        frames.append((lcd, apex))
        print(f"hang_swing_{i}: lcd={lcd.size} hires={hires.size} apex={apex}")

    preview(frames[0][0], frames[1][0], frames[0][1], frames[1][1])
    meta_path = os.path.join(OUT, "hang_swing_meta.json")
    with open(meta_path, "w") as f:
        json.dump(meta, f, indent=2)
    print("preview -> tools/hang_swing_preview.png")


if __name__ == "__main__":
    main()
