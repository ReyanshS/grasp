import { ImageResponse } from "next/og";

// App icon: an Ember rounded square with a white mic glyph (from lucide's Mic), no wordmark.
const EMBER = "#D4432B";
const WHITE = "#FFFFFF";

type BrandIconOptions = {
  size: number;
  /** "rounded": transparent corners (favicon, manifest "any").
   *  "full-bleed": square fill (iOS rounds it; Android masks it). */
  shape: "rounded" | "full-bleed";
  /** Glyph size as a share of the icon. Maskable icons keep it inside the 80% safe zone. */
  glyphScale?: number;
};

export function brandIcon({ size, shape, glyphScale = 0.56 }: BrandIconOptions): ImageResponse {
  const glyph = Math.round(size * glyphScale);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: EMBER,
          borderRadius: shape === "rounded" ? size * 0.225 : 0,
        }}
      >
        <svg
          width={glyph}
          height={glyph}
          viewBox="0 0 24 24"
          fill="none"
          stroke={WHITE}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 19v3" />
          <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
          <rect x="9" y="2" width="6" height="13" rx="3" />
        </svg>
      </div>
    ),
    { width: size, height: size },
  );
}
