"use client";

import {
  digitHiresPath,
  digitWidthRatio,
} from "@/game/digitLayout";

type Props = {
  value: number;
  digits?: number;
  tone?: "dark" | "red";
  size?: number;
};

/** Renders a number using smooth-scaled hi-res digit sprites. */
export function LcdDigits({ value, digits = 3, tone = "dark", size }: Props) {
  const text = String(Math.max(0, Math.min(999, value))).padStart(digits, "0");
  return (
    <span
      className={`lcd-digits ${tone}`}
      style={size != null ? { ["--lcd-digit-h" as string]: `${size}px` } : undefined}
    >
      {text.split("").map((ch, i) => {
        const digit = Number(ch);
        return (
          <span
            key={i}
            className="lcd-digit"
            style={{
              width: `calc(var(--lcd-digit-h) * ${digitWidthRatio(digit)})`,
              maskImage: `url(${digitHiresPath(digit)})`,
              WebkitMaskImage: `url(${digitHiresPath(digit)})`,
            }}
          />
        );
      })}
    </span>
  );
}
