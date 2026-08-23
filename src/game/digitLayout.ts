/** Shared score-digit layout — keep canvas HUD and UI in sync. */
export const DIGIT_GLYPH_W = [10, 3, 10, 9, 11, 11, 11, 10, 11, 11] as const;
export const DIGIT_BASE_H = 16;
export const DIGIT_LCD_H = 13;
export const DIGIT_LCD_W = 9;
export const DIGIT_WIDTH_SCALE = 0.88;
export const DIGIT_HIRES_CACHE_BUST = "20260823-digits-v2";

export function digitGlyphWidth(
  digit: number,
  height = DIGIT_LCD_H,
): number {
  const baseW = DIGIT_GLYPH_W[digit] ?? DIGIT_LCD_W;
  return Math.max(
    1,
    Math.round(baseW * (height / DIGIT_BASE_H) * DIGIT_WIDTH_SCALE),
  );
}

/** Width relative to display height (for CSS calc with --lcd-digit-h). */
export function digitWidthRatio(digit: number): number {
  return digitGlyphWidth(digit, DIGIT_LCD_H) / DIGIT_LCD_H;
}

export function digitHiresPath(digit: number): string {
  return `/sprites/digits/digit_hires_${digit}.png?v=${DIGIT_HIRES_CACHE_BUST}`;
}
