"""
Derive left-lane drop-path LCD positions from pathL.png.

Anchors step 0 at the helicopter door and step 6 at the left catch column,
then linearly maps each figure bbox from the hi-res reference canvas.

Run:  python3 tools/derive_pathL_positions.py
"""
import json
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INK_CUT = 140
STEP0_GAME = (116, 18)
STEP6_GAME = (48, 57)


def lum(r, g, b):
    return 0.299 * r + 0.587 * g + 0.114 * b


def bbox_for_step(index: int):
    src = Image.open(os.path.join(ROOT, f"pathL_{index}.png")).convert("RGBA")
    px = src.load()
    w, h = src.size
    minx, miny, maxx, maxy = w, h, 0, 0
    found = False
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a > 128 and lum(r, g, b) < INK_CUT:
                found = True
                minx = min(minx, x)
                miny = min(miny, y)
                maxx = max(maxx, x)
                maxy = max(maxy, y)
    if not found:
        raise RuntimeError(f"No ink in pathL_{index}.png")
    return {
        "cx": (minx + maxx + 1) / 2,
        "top": miny,
    }


def main():
    boxes = [bbox_for_step(i) for i in range(7)]
    s0, s6 = boxes[0], boxes[6]
    sx = (STEP6_GAME[0] - STEP0_GAME[0]) / (s6["cx"] - s0["cx"])
    sy = (STEP6_GAME[1] - STEP0_GAME[1]) / (s6["top"] - s0["top"])

    out = []
    for i, box in enumerate(boxes):
        cx = round(STEP0_GAME[0] + (box["cx"] - s0["cx"]) * sx)
        y = round(STEP0_GAME[1] + (box["top"] - s0["top"]) * sy)
        out.append({"step": i, "cx": cx, "y": y, "sprite": f"pathL_{i}"})
        print(f"pathL_{i}: cx={cx}, y={y}")

    meta_path = os.path.join(ROOT, "public/sprites/path/pathL_positions.json")
    with open(meta_path, "w") as f:
        json.dump({"anchor": {"step0": STEP0_GAME, "step6": STEP6_GAME}, "steps": out}, f, indent=2)
    print(f"-> {meta_path}")


if __name__ == "__main__":
    main()
