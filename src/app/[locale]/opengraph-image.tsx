import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const alt = "Argatia Winery, Naoussa";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const asDataUri = async (file: string, mime: string) => {
  const buf = await readFile(path.join(process.cwd(), "public", file));
  return `data:${mime};base64,${buf.toString("base64")}`;
};

/**
 * Default Open Graph / Twitter image (1200×630), used by every page that does
 * not set its own: sunset vineyard photo with the white logo.
 * Image-only on purpose: the default OG font has no Greek glyphs, the logo
 * carries the brand name.
 */
export default async function OpengraphImage() {
  const [photo, logo] = await Promise.all([
    asDataUri("images/hero-sunset.jpg", "image/jpeg"),
    asDataUri("images/brand/logo-white.png", "image/png"),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo}
          alt=""
          width={1200}
          height={630}
          style={{ position: "absolute", inset: 0, width: 1200, height: 630, objectFit: "cover" }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(rgba(20,15,10,0.45), rgba(20,15,10,0.6))",
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} alt="" width={640} height={157} style={{ position: "relative" }} />
      </div>
    ),
    size,
  );
}
