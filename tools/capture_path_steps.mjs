/**
 * Capture in-game LCD screenshots of left (path L) and centre (path C) drop paths.
 *
 * Prereq: dev server running on http://127.0.0.1:3000
 * Run:    node tools/capture_path_steps.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "tools/path_ingame_screenshots");

const CHROME =
  process.platform === "darwin"
    ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    : "google-chrome";

const LANES = [
  { lane: 0, prefix: "L", label: "path L", steps: 7 },
  { lane: 1, prefix: "C", label: "path C", steps: 6 },
];

fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox"],
});

const page = await browser.newPage();
await page.setViewport({ width: 900, height: 1100, deviceScaleFactor: 2 });
await page.goto("http://127.0.0.1:3000/?capture=1", {
  waitUntil: "networkidle0",
  timeout: 60000,
});

await page.waitForFunction(() => window.__gameEngine?.showPathStep, {
  timeout: 30000,
});

await page.waitForSelector(".btn-red.stacked");
await page.click(".btn-red.stacked");
await new Promise((r) => setTimeout(r, 400));

const saved = [];

for (const { lane, prefix, label, steps } of LANES) {
  for (let step = 0; step < steps; step++) {
    await page.evaluate(
      ({ lane, step }) => {
        window.__gameEngine.showPathStep(lane, step);
      },
      { lane, step },
    );
    await new Promise((r) => setTimeout(r, 200));

    const canvas = await page.$(".game-canvas");
    if (!canvas) throw new Error("Canvas not found");

    const file = path.join(OUT, `path${prefix}_step_${step}.png`);
    await canvas.screenshot({ path: file });
    saved.push({ lane: prefix, step, file, label });
    console.log(`${label} step ${step} — saved`);
  }
}

await browser.close();

// Build contact sheets locally (avoids puppeteer setContent issues after HMR).
const py = `
from PIL import Image, ImageDraw
import os
OUT = ${JSON.stringify(OUT)}
pad = 8
label_h = 16

def make_sheet(files, labels, out_path, cols):
    imgs = [Image.open(f) for f in files]
    w, h = imgs[0].size
    rows = (len(imgs) + cols - 1) // cols
    canvas = Image.new("RGBA", (cols * w + (cols + 1) * pad, rows * (h + label_h) + (rows + 1) * pad), (34, 34, 34, 255))
    draw = ImageDraw.Draw(canvas)
    for i, (img, label) in enumerate(zip(imgs, labels)):
        c, r = i % cols, i // cols
        x = pad + c * (w + pad)
        y = pad + r * (h + label_h + pad)
        draw.text((x, y), label, fill=(220, 220, 220, 255))
        canvas.alpha_composite(img.convert("RGBA"), (x, y + label_h))
    canvas.save(out_path)
    print("sheet ->", os.path.basename(out_path))

l_files = [os.path.join(OUT, f"pathL_step_{i}.png") for i in range(7)]
c_files = [os.path.join(OUT, f"pathC_step_{i}.png") for i in range(6)]
make_sheet(l_files, [f"path L · step {i}" for i in range(7)], os.path.join(OUT, "path_ingame_L_sheet.png"), 4)
make_sheet(c_files, [f"path C · step {i}" for i in range(6)], os.path.join(OUT, "path_ingame_C_sheet.png"), 3)
make_sheet([l_files[-1], c_files[-1]], ["path L · step 6 (catch)", "path C · step 5 (catch)"], os.path.join(OUT, "path_ingame_LC_final.png"), 2)
`;
import { execSync } from "node:child_process";
execSync(`python3 - <<'PY'\n${py}\nPY`, { stdio: "inherit", cwd: ROOT });

console.log(`\nSaved to ${OUT}/`);
