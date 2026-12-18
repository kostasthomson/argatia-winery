import type { Metadata, Viewport } from "next";
import { Noto_Sans, Noto_Serif_Display } from "next/font/google";
import { getLocale } from "next-intl/server";
import { SITE, SITE_URL } from "@/lib/site";
import "./globals.css";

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

export const viewport: Viewport = {
  themeColor: "#f8f6f3",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // The brand appears exactly once: pages supply only their own part ("Κρασιά"),
  // the locale layout overrides this template per language.
  title: {
    template: `%s | ${SITE.brand.el}`,
    default: SITE.name.el,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
};

/**
 * Root layout — minimal HTML shell.
 * Reads locale via next-intl to set the lang attribute on <html>.
 * Falls back to "el" for non-locale routes (e.g. /admin).
 * Locale-specific layout with Header/Footer/providers is in src/app/[locale]/layout.tsx.
 */
export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let locale = "el";
  try {
    locale = await getLocale();
  } catch {
    // Not in a locale context (admin routes, API routes, etc.)
  }

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className={`${notoSans.variable} ${notoSerif.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
