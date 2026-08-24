/**
 * Capture a single in-game LCD frame showing the full drop-path arc.
 *
 * Prereq: dev server running on http://127.0.0.1:3000
 * Run:    node tools/capture_path_arc.mjs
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

await page.waitForFunction(() => window.__gameEngine?.showPathArc, {
  timeout: 30000,
});

await page.waitForSelector(".btn-red.stacked");
await page.click(".btn-red.stacked");
await new Promise((r) => setTimeout(r, 400));

const shots = [
  { lanes: [0], file: "path_ingame_L_arc.png", label: "path L arc", ghost: true, overlay: true },
  { lanes: [0], file: "path_ingame_L_arc_gameplay.png", label: "path L arc (gameplay)", ghost: false, overlay: false },
  { lanes: [1], file: "path_ingame_C_arc.png", label: "path C arc", ghost: true, overlay: true },
  { lanes: [1], file: "path_ingame_C_arc_gameplay.png", label: "path C arc (gameplay)", ghost: false, overlay: false },
  { lanes: [0, 1], file: "path_ingame_LC_arc.png", label: "path L + C arcs", ghost: true, overlay: true },
];

for (const { lanes, file, label, ghost, overlay } of shots) {
  await page.evaluate(
    ({ laneList, ghost, overlay }) => {
      window.__gameEngine.showPathArc(laneList, { ghost, overlay });
    },
    { laneList: lanes, ghost, overlay },
  );
  await new Promise((r) => setTimeout(r, 250));

  const canvas = await page.$(".game-canvas");
  if (!canvas) throw new Error("Canvas not found");
  await canvas.screenshot({ path: path.join(OUT, file) });
  console.log(`${label} -> ${file}`);
}

await browser.close();
console.log(`\nSaved to ${OUT}/`);
