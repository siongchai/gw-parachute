/**
 * Capture in-game miss-splash screenshots at each animation frame.
 *
 * Prereq: dev server running on http://127.0.0.1:3000
 * Run:    node tools/capture_splash_frames.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "tools/splash_ingame_screenshots");

const CHROME =
  process.platform === "darwin"
    ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    : "google-chrome";

const LABELS = [
  "splash 1 top-right",
  "splash 2 top-center",
  "splash 3 top-left",
  "splash 4 bottom-left",
  "splash 5 bottom-center",
  "splash 6 bottom-right",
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

await page.waitForFunction(() => window.__gameEngine?.showMissSplashFrame, {
  timeout: 30000,
});

// Start Game A so the menu overlay hides and the LCD is visible.
await page.waitForSelector(".btn-red.stacked");
await page.click(".btn-red.stacked");
await new Promise((r) => setTimeout(r, 400));

for (let frame = 0; frame < 6; frame++) {
  await page.evaluate((f) => {
    window.__gameEngine.showMissSplashFrame(f);
  }, frame);
  await new Promise((r) => setTimeout(r, 200));

  const canvas = await page.$(".game-canvas");
  if (!canvas) throw new Error("Canvas not found");

  const lcdPath = path.join(OUT, `ingame_frame_${frame}_lcd.png`);
  await canvas.screenshot({ path: lcdPath });

  const handheld = await page.$(".handheld");
  const fullPath = path.join(OUT, `ingame_frame_${frame}_handheld.png`);
  if (handheld) {
    await handheld.screenshot({ path: fullPath });
  }

  console.log(`frame ${frame} (${LABELS[frame]}) — saved`);
}

// Contact sheet with embedded base64 images (file:// blocked in headless Chrome).
const cells = [0, 1, 2, 3, 4, 5]
  .map((i) => {
    const b64 = fs
      .readFileSync(path.join(OUT, `ingame_frame_${i}_lcd.png`))
      .toString("base64");
    return `
      <div class="cell">
        <label>Frame ${i} — ${LABELS[i]}</label>
        <img src="data:image/png;base64,${b64}" />
      </div>`;
  })
  .join("");

await page.setContent(`
  <style>
    body { margin: 0; background: #222; }
    .grid { display: grid; grid-template-columns: repeat(3, 328px); gap: 8px; padding: 8px; }
    .cell { background: #111; padding: 4px; }
    img { width: 328px; height: auto; image-rendering: pixelated; display: block; }
    label { color: #ccc; font: 12px monospace; display: block; margin-bottom: 4px; }
  </style>
  <div class="grid">${cells}</div>
`);
await page.screenshot({
  path: path.join(OUT, "ingame_all_frames_sheet.png"),
  fullPage: true,
});

await browser.close();
console.log(`\nSaved to ${OUT}/`);
