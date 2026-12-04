import { ImageResponse } from "next/og";
import { OgLogoBars } from "@/lib/og-logo-bars";

export const dynamic = "force-static";

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#2D3047",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        {/* Logo bars */}
        <OgLogoBars marginBottom={32} />

        {/* Title */}
        <div style={{ display: "flex", fontSize: "64px", fontWeight: 700, color: "white", marginBottom: "16px" }}>
          Steve Dunn{" "}
          <span style={{ color: "#4A90D9", marginLeft: "16px" }}>TOOLS</span>
        </div>

        {/* Tagline */}
        <div style={{ fontSize: "28px", color: "#9CA3AF" }}>
          Settlement tools built by a mediator.
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
