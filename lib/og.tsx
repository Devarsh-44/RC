import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { BRAND } from "@/lib/tokens";

/** Shared renderer for the generated share images (1200x630). */
export const OG_SIZE = { width: 1200, height: 630 };

export async function renderOg({ kicker, title, footer }: { kicker: string; title: string; footer: string }) {
  const badge = await readFile(join(process.cwd(), "public/brand/rcintel-badge-512px.png"));
  const badgeSrc = `data:image/png;base64,${badge.toString("base64")}`;
  const titleSize = title.length > 60 ? 58 : title.length > 34 ? 72 : 92;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          color: BRAND.paper,
          backgroundColor: BRAND.night,
          backgroundImage: `radial-gradient(120% 70% at 50% 118%, ${BRAND.foil} 0%, ${BRAND.deep} 38%, ${BRAND.night} 70%)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={badgeSrc} width={64} height={64} alt="" />
          <div style={{ display: "flex", fontSize: 28, color: BRAND.almond }}>RCintel Design Studio</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", fontSize: 28, color: BRAND.blue300 }}>{kicker}</div>
          <div style={{ display: "flex", fontSize: titleSize, fontWeight: 700, lineHeight: 1.02, letterSpacing: -2, maxWidth: 1000 }}>
            {title}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 24, color: BRAND.foil }}>{footer}</div>
      </div>
    ),
    OG_SIZE
  );
}
