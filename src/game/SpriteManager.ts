/**
 * Loads the pixel sprites sliced from the supplied asset sheet.
 * Artwork lives in /public/sprites and can be replaced file-for-file
 * without touching gameplay code.
 */

export const SPRITE_MANIFEST = {
  heli_0: "helicopter/heli_0.png",
  heli_1: "helicopter/heli_1.png",
  heli_2: "helicopter/heli_2.png",
  heli_3: "helicopter/heli_3.png",

  fall_0: "parachutist/fall_0.png",
  fall_1: "parachutist/fall_1.png",
  fall_2: "parachutist/fall_2.png",
  fall_3: "parachutist/fall_3.png",
  fall_4: "parachutist/fall_4.png",
  fall_5: "parachutist/fall_5.png",

  spin_0: "parachutist/spin_0.png",
  spin_1: "parachutist/spin_1.png",
  spin_2: "parachutist/spin_2.png",
  spin_3: "parachutist/spin_3.png",
  spin_4: "parachutist/spin_4.png",
  spin_5: "parachutist/spin_5.png",

  pathL_0: "path/pathL_0.png",
  pathL_1: "path/pathL_1.png",
  pathL_2: "path/pathL_2.png",
  pathL_3: "path/pathL_3.png",
  pathL_4: "path/pathL_4.png",
  pathL_5: "path/pathL_5.png",
  pathL_6: "path/pathL_6.png",

  pathC_0: "path/pathC_0.png",
  pathC_1: "path/pathC_1.png",
  pathC_2: "path/pathC_2.png",
  pathC_3: "path/pathC_3.png",
  pathC_4: "path/pathC_4.png",
  pathC_5: "path/pathC_5.png",

  pathR_0: "path/pathR_0.png",
  pathR_1: "path/pathR_1.png",
  pathR_2: "path/pathR_2.png",
  pathR_3: "path/pathR_3.png",
  pathR_4: "path/pathR_4.png",

  hang_swing_0: "parachutist/hang_swing_0.png",
  hang_swing_1: "parachutist/hang_swing_1.png",

  hang_0: "parachutist/hang_0.png",
  hang_1: "parachutist/hang_1.png",
  hang_2: "parachutist/hang_2.png",
  hang_3: "parachutist/hang_3.png",
  hang_4: "parachutist/hang_4.png",
  hang_5: "parachutist/hang_5.png",

  splash_0: "splash/splash_0.png",
  splash_1: "splash/splash_1.png",
  splash_2: "splash/splash_2.png",
  splash_3: "splash/splash_3.png",
  splash_4: "splash/splash_4.png",
  splash_5: "splash/splash_5.png",

  boat_0: "boat/boat_0.png",
  boat_1: "boat/boat_1.png",
  boat_2: "boat/boat_2.png",
  boat_3: "boat/boat_3.png",

  fin_up_0: "shark/fin_up_0.png",
  fin_up_1: "shark/fin_up_1.png",
  fin_up_2: "shark/fin_up_2.png",
  fin_dip_0: "shark/fin_dip_0.png",
  fin_dip_1: "shark/fin_dip_1.png",
  fin_dip_2: "shark/fin_dip_2.png",
  attack_0: "shark/attack_0.png",
  attack_1: "shark/attack_1.png",
  attack_2: "shark/attack_2.png",

  palm_left: "palm/palm_left.png",
  palm_right: "palm/palm_right.png",

  wave_0: "water/wave_0.png",
  wave_1: "water/wave_1.png",
  wave_2: "water/wave_2.png",

  miss_icon_0: "ui/miss_icon_0.png",
  miss_icon_1: "ui/miss_icon_1.png",
  miss_icon_2: "ui/miss_icon_2.png",
  label_game_a: "ui/label_game_a.png",
  label_game_b: "ui/label_game_b.png",
  label_miss: "ui/label_miss.png",

  digit_0: "digits/digit_0.png",
  digit_1: "digits/digit_1.png",
  digit_2: "digits/digit_2.png",
  digit_3: "digits/digit_3.png",
  digit_4: "digits/digit_4.png",
  digit_5: "digits/digit_5.png",
  digit_6: "digits/digit_6.png",
  digit_7: "digits/digit_7.png",
  digit_8: "digits/digit_8.png",
  digit_9: "digits/digit_9.png",
} as const;

export type SpriteId = keyof typeof SPRITE_MANIFEST;

export type DrawOptions = {
  flipX?: boolean;
  alpha?: number;
};

const BASE_PATH = "/sprites/";
const SPRITE_CACHE_BUST = "20260825-pathR-v1";
const HELICOPTER_HIRES = [
  "helicopter/heli_hires_0.png",
  "helicopter/heli_hires_1.png",
  "helicopter/heli_hires_2.png",
  "helicopter/heli_hires_3.png",
] as const;

const BOAT_HIRES = [
  "boat/boat_hires_0.png",
  "boat/boat_hires_1.png",
  "boat/boat_hires_2.png",
] as const;

const MISS_ICON_HIRES = "ui/miss_icon_hires.png";
const MISS_LABEL_HIRES = "ui/label_miss_hires.png";
const GAME_LABEL_HIRES = [
  "ui/label_game_a_hires.png",
  "ui/label_game_b_hires.png",
] as const;

const SPLASH_HIRES = [
  "splash/splash_hires_0.png",
  "splash/splash_hires_1.png",
  "splash/splash_hires_2.png",
  "splash/splash_hires_3.png",
  "splash/splash_hires_4.png",
  "splash/splash_hires_5.png",
] as const;

const HANG_SWING_HIRES = [
  "parachutist/hang_swing_hires_0.png",
  "parachutist/hang_swing_hires_1.png",
] as const;

const PATHC_SPRITE_IDS = [
  "pathC_0",
  "pathC_1",
  "pathC_2",
  "pathC_3",
  "pathC_4",
  "pathC_5",
] as const satisfies readonly SpriteId[];

const PATHL_SPRITE_IDS = [
  "pathL_0",
  "pathL_1",
  "pathL_2",
  "pathL_3",
  "pathL_4",
  "pathL_5",
  "pathL_6",
] as const satisfies readonly SpriteId[];

const PATHR_SPRITE_IDS = [
  "pathR_0",
  "pathR_1",
  "pathR_2",
  "pathR_3",
  "pathR_4",
] as const satisfies readonly SpriteId[];

const PATH_HIRES_SPRITE_IDS = [
  ...PATHC_SPRITE_IDS,
  ...PATHL_SPRITE_IDS,
  ...PATHR_SPRITE_IDS,
] as const satisfies readonly SpriteId[];

function pathHiresFile(id: SpriteId): string {
  const match = /^path([LCR])_(\d+)$/.exec(id);
  if (!match) return "";
  return `path/path${match[1]}_hires_${match[2]}.png`;
}

export function hasPathHires(id: SpriteId): boolean {
  return /^path[LCR]_\d+$/.test(id);
}

const DIGIT_HIRES = [
  "digits/digit_hires_0.png",
  "digits/digit_hires_1.png",
  "digits/digit_hires_2.png",
  "digits/digit_hires_3.png",
  "digits/digit_hires_4.png",
  "digits/digit_hires_5.png",
  "digits/digit_hires_6.png",
  "digits/digit_hires_7.png",
  "digits/digit_hires_8.png",
  "digits/digit_hires_9.png",
] as const;

import {
  DIGIT_LCD_H,
  DIGIT_LCD_W,
  digitGlyphWidth,
} from "./digitLayout";

async function loadImage(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = src;
  try {
    await img.decode();
  } catch {
    await new Promise<void>((resolve) => {
      img.onload = () => resolve();
      img.onerror = () => resolve();
    });
  }
  return img;
}

export class SpriteManager {
  private images = new Map<SpriteId, HTMLImageElement>();
  private helicopterHires: (HTMLImageElement | null)[] = [];
  private boatHires: (HTMLImageElement | null)[] = [];
  private missIconHire: HTMLImageElement | null = null;
  private missLabelHire: HTMLImageElement | null = null;
  private gameLabelHires: (HTMLImageElement | null)[] = [];
  private splashHires: (HTMLImageElement | null)[] = [];
  private hangSwingHires: (HTMLImageElement | null)[] = [];
  private pathHires = new Map<SpriteId, HTMLImageElement | null>();
  private digitHires: (HTMLImageElement | null)[] = [];
  private ready = false;

  async init(): Promise<void> {
    if (typeof window === "undefined") return;

    const entries = Object.entries(SPRITE_MANIFEST) as [SpriteId, string][];
    const [sprites, heliHires, boatHires, missIconHire, missLabelHire, gameLabelHires, splashHires, hangSwingHires, pathHires, digitHires] =
      await Promise.all([
      Promise.all(
        entries.map(async ([id, file]) => {
          const img = await loadImage(`${BASE_PATH}${file}?v=${SPRITE_CACHE_BUST}`);
          return [id, img] as const;
        }),
      ),
      Promise.all(
        HELICOPTER_HIRES.map((file) =>
          loadImage(`${BASE_PATH}${file}?v=${SPRITE_CACHE_BUST}`),
        ),
      ),
      Promise.all(
        BOAT_HIRES.map((file) =>
          loadImage(`${BASE_PATH}${file}?v=${SPRITE_CACHE_BUST}`),
        ),
      ),
      loadImage(`${BASE_PATH}${MISS_ICON_HIRES}?v=${SPRITE_CACHE_BUST}`),
      loadImage(`${BASE_PATH}${MISS_LABEL_HIRES}?v=${SPRITE_CACHE_BUST}`),
      Promise.all(
        GAME_LABEL_HIRES.map((file) =>
          loadImage(`${BASE_PATH}${file}?v=${SPRITE_CACHE_BUST}`),
        ),
      ),
      Promise.all(
        SPLASH_HIRES.map((file) =>
          loadImage(`${BASE_PATH}${file}?v=${SPRITE_CACHE_BUST}`),
        ),
      ),
      Promise.all(
        HANG_SWING_HIRES.map((file) =>
          loadImage(`${BASE_PATH}${file}?v=${SPRITE_CACHE_BUST}`),
        ),
      ),
      Promise.all(
        PATH_HIRES_SPRITE_IDS.map(async (id) => {
          const file = pathHiresFile(id);
          const img = await loadImage(`${BASE_PATH}${file}?v=${SPRITE_CACHE_BUST}`);
          return [id, img] as const;
        }),
      ),
      Promise.all(
        DIGIT_HIRES.map((file) =>
          loadImage(`${BASE_PATH}${file}?v=${SPRITE_CACHE_BUST}`),
        ),
      ),
    ]);

    for (const [id, img] of sprites) {
      this.images.set(id, img);
    }
    this.helicopterHires = heliHires.map((img) =>
      img.naturalWidth > 0 ? img : null,
    );
    this.boatHires = boatHires.map((img) =>
      img.naturalWidth > 0 ? img : null,
    );
    this.missIconHire =
      missIconHire.naturalWidth > 0 ? missIconHire : null;
    this.missLabelHire =
      missLabelHire.naturalWidth > 0 ? missLabelHire : null;
    this.gameLabelHires = gameLabelHires.map((img) =>
      img.naturalWidth > 0 ? img : null,
    );
    this.splashHires = splashHires.map((img) =>
      img.naturalWidth > 0 ? img : null,
    );
    this.hangSwingHires = hangSwingHires.map((img) =>
      img.naturalWidth > 0 ? img : null,
    );
    this.pathHires = new Map(
      pathHires.map(([id, img]) => [id, img.naturalWidth > 0 ? img : null]),
    );
    this.digitHires = digitHires.map((img) =>
      img.naturalWidth > 0 ? img : null,
    );
    this.ready = true;
  }

  isReady(): boolean {
    return this.ready;
  }

  get(id: SpriteId): HTMLImageElement | null {
    return this.images.get(id) ?? null;
  }

  size(id: SpriteId): { w: number; h: number } {
    const img = this.images.get(id);
    return { w: img?.naturalWidth ?? 0, h: img?.naturalHeight ?? 0 };
  }

  draw(
    ctx: CanvasRenderingContext2D,
    id: SpriteId,
    x: number,
    y: number,
    opts?: DrawOptions,
  ): void {
    const img = this.images.get(id);
    if (!img || !img.naturalWidth) return;

    const px = Math.round(x);
    const py = Math.round(y);

    if (!opts?.flipX && opts?.alpha == null) {
      ctx.drawImage(img, px, py);
      return;
    }

    ctx.save();
    if (opts?.alpha != null) ctx.globalAlpha = opts.alpha;
    if (opts?.flipX) {
      ctx.translate(px + img.naturalWidth, py);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0);
    } else {
      ctx.drawImage(img, px, py);
    }
    ctx.restore();
  }

  /** Four-frame rotor animation — smooth-scaled from aligned hires sprites. */
  drawHelicopter(
    ctx: CanvasRenderingContext2D,
    frame: number,
    x: number,
    y: number,
    w: number,
    h: number,
  ): void {
    const idx = frame % 4;
    const hires = this.helicopterHires[idx];
    const img =
      hires ??
      this.images.get(`heli_${idx}` as SpriteId);
    if (!img?.naturalWidth) return;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, x, y, w, h);
    ctx.restore();
  }

  /** Lane pose (left / centre / right) — smooth-scaled from hires sprites. */
  drawBoat(
    ctx: CanvasRenderingContext2D,
    lane: number,
    x: number,
    y: number,
    w: number,
    h: number,
  ): void {
    const idx = Math.max(0, Math.min(2, lane));
    const hires = this.boatHires[idx];
    const img =
      hires ??
      this.images.get(`boat_${idx}` as SpriteId);
    if (!img?.naturalWidth) return;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, x, y, w, h);
    ctx.restore();
  }

  /** HUD miss shark icons — smooth-scaled from hires sprites. */
  drawMissIcon(
    ctx: CanvasRenderingContext2D,
    index: number,
    x: number,
    y: number,
    w: number,
    h: number,
  ): void {
    const idx = Math.max(0, Math.min(2, index));
    const img =
      this.missIconHire ??
      this.images.get(`miss_icon_${idx}` as SpriteId);
    if (!img?.naturalWidth) return;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, x, y, w, h);
    ctx.restore();
  }

  /** HUD MISS label — smooth-scaled from hires sprite. */
  drawMissLabel(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
  ): void {
    const img = this.missLabelHire ?? this.images.get("label_miss");
    if (!img?.naturalWidth) return;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, x, y, w, h);
    ctx.restore();
  }

  /** Drop-path pose — smooth-scaled from hi-res when available. */
  drawPathSprite(
    ctx: CanvasRenderingContext2D,
    id: SpriteId,
    x: number,
    y: number,
    w: number,
    h: number,
  ): void {
    const hires = this.pathHires.get(id);
    const img = hires ?? this.images.get(id);
    if (!img?.naturalWidth) return;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, x, y, w, h);
    ctx.restore();
  }

  /** Game B palm hang — smooth-scaled from hires swing sprites. */
  drawHangSwing(
    ctx: CanvasRenderingContext2D,
    frame: number,
    x: number,
    y: number,
    w: number,
    h: number,
  ): void {
    const idx = Math.max(0, Math.min(HANG_SWING_HIRES.length - 1, frame));
    const hires = this.hangSwingHires[idx];
    const fallbackId = `hang_swing_${idx}` as SpriteId;
    const img = hires ?? this.images.get(fallbackId);
    if (!img?.naturalWidth) return;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, x, y, w, h);
    ctx.restore();
  }

  /** Miss splash + shark chase — smooth-scaled from hires sprites. */
  drawMissSplash(
    ctx: CanvasRenderingContext2D,
    frame: number,
    x: number,
    y: number,
    w: number,
    h: number,
  ): void {
    const idx = Math.max(0, Math.min(SPLASH_HIRES.length - 1, frame));
    const hires = this.splashHires[idx];
    const fallbackId = `splash_${idx}` as SpriteId;
    const img = hires ?? this.images.get(fallbackId);
    if (!img?.naturalWidth) return;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, x, y, w, h);
    ctx.restore();
  }

  /** GAME A / GAME B mode label — smooth-scaled from hires sprites. */
  drawGameLabel(
    ctx: CanvasRenderingContext2D,
    mode: "A" | "B",
    x: number,
    y: number,
    w: number,
    h: number,
  ): void {
    const idx = mode === "A" ? 0 : 1;
    const hires = this.gameLabelHires[idx];
    const fallbackId = mode === "A" ? "label_game_a" : "label_game_b";
    const img = hires ?? this.images.get(fallbackId);
    if (!img?.naturalWidth) return;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, x, y, w, h);
    ctx.restore();
  }

  /** Score digit — smooth-scaled from hires sprites. */
  drawDigit(
    ctx: CanvasRenderingContext2D,
    digit: number,
    x: number,
    y: number,
    w: number,
    h: number,
  ): void {
    const idx = Math.max(0, Math.min(DIGIT_HIRES.length - 1, digit));
    const hires = this.digitHires[idx];
    const fallbackId = `digit_${idx}` as SpriteId;
    const img = hires ?? this.images.get(fallbackId);
    if (!img?.naturalWidth) return;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, x, y, w, h);
    ctx.restore();
  }

  /** Three-digit LCD score, matching the reference HUD. */
  drawScore(
    ctx: CanvasRenderingContext2D,
    score: number,
    x: number,
    y: number,
    advance: number,
  ): void {
    const text = String(Math.min(999, Math.max(0, score))).padStart(3, "0");
    let ox = x;
    for (const ch of text) {
      const digit = Number(ch);
      const glyphW = digitGlyphWidth(digit, DIGIT_LCD_H);
      const drawX = ox + Math.floor((DIGIT_LCD_W - glyphW) / 2);
      this.drawDigit(ctx, digit, drawX, y, glyphW, DIGIT_LCD_H);
      ox += advance;
    }
  }
}
