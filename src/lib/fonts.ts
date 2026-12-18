import { Noto_Sans, Noto_Serif_Display } from "next/font/google";

/** Body font: full Greek + Latin support, weight 400 for body copy. */
const notoSans = Noto_Sans({
  variable: "--font-noto-sans",
  subsets: ["greek", "latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

/** Display serif for headings: full Greek support, self-hosted by next/font. */
const notoSerif = Noto_Serif_Display({
  variable: "--font-noto-serif",
  subsets: ["greek", "latin"],
  weight: ["300", "400", "500"],
  display: "swap",
});

export const fontClassName = `${notoSans.variable} ${notoSerif.variable} antialiased`;
