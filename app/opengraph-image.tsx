import { ImageResponse } from "next/og";

export const alt =
  "zaz - Páginas web y software a la medida en el Oriente Antioqueño";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage(): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0a0a0a",
          color: "#f5f5f6",
          padding: "72px",
        }}
      >
        <div style={{ fontSize: 42, letterSpacing: "-0.04em" }}>zaz</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontSize: 64,
              lineHeight: 1.05,
              letterSpacing: "-0.04em",
              maxWidth: 980,
            }}
          >
            Páginas web y software a la medida.
          </div>
          <div style={{ fontSize: 28, color: "#a1a1aa" }}>
            Oriente Antioqueño - alcance según tu presupuesto
          </div>
        </div>
      </div>
    ),
    size,
  );
}
