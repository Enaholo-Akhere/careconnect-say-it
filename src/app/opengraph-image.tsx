import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/site";

/** The Say It logo (public/logo.svg), on a white tile. */
const LOGO = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="12 14 72 72">' +
    '<path d="M16 28c0-6 5-10 10-10h26c6 0 10 4 10 10v16c0 6-4 10-10 10H34l-10 9v-9c-5 0-8-4-8-10z" fill="#7f52f5"/>' +
    '<path d="M80 50c0-6-5-10-10-10H48c-6 0-10 4-10 10v12c0 6 4 10 10 10h16l10 8v-8c4 0 6-4 6-10z" fill="#109b8f"/>' +
    '<path d="M59 64c-6-4-9-6-9-10 0-3 2-5 4-5 2 0 4 1 5 3 1-2 3-3 5-3 2 0 4 2 4 5 0 4-3 6-9 10z" fill="#fff"/></svg>',
)}`;

export const alt = `${BRAND} – Say It: kind anonymous messages`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Link preview for Say It pages, including every friend's send link. */
export default function Image() {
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
          background: "linear-gradient(135deg, #7f52f5 0%, #3f61c9 50%, #0b6f67 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: 6, opacity: 0.85 }}>{`${BRAND.toUpperCase()} · SAY IT`}</div>
        <div style={{ display: "flex", marginTop: 26, padding: 22, borderRadius: 44, background: "white" }}>
          <img src={LOGO} width={128} height={128} alt="" />
        </div>
        <div style={{ fontSize: 76, fontWeight: 800, marginTop: 22 }}>Send me a kind message</div>
        <div style={{ fontSize: 38, marginTop: 16, color: "#feb60d", fontWeight: 700 }}>Anonymous · Kind words only · Free</div>
      </div>
    ),
    { ...size, emoji: "twemoji" },
  );
}
