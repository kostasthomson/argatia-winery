import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { SITE, pick } from "@/lib/site";
import { buildWinerySchema } from "@/lib/schema";
import { localizedAlternates } from "@/lib/seo";
import Header from "@/components/header/header";
import Footer from "@/components/footer/footer";
import Main from "@/components/main/main";

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const brand = pick(SITE.brand, locale);

  return {
    // Pages give only their own part ("Κρασιά"); the brand is added once here.
    title: { template: `%s | ${brand}`, default: t("homeTitle") },
    description: t("siteDescription"),
    alternates: localizedAlternates(locale),
    openGraph: {
      type: "website",
      locale: locale === "el" ? "el_GR" : "en_US",
      alternateLocale: locale === "el" ? "en_US" : "el_GR",
      siteName: pick(SITE.name, locale),
      title: t("homeTitle"),
      description: t("siteDescription"),
    },
    twitter: {
      card: "summary_large_image",
      title: t("homeTitle"),
      description: t("siteDescription"),
    },
  };
}

/**
 * Locale-specific layout.
 * Validates the locale param, loads messages, and wraps
 * children with NextIntlClientProvider for translations.
 * Renders Header, Footer and the single Winery JSON-LD block.
 */
export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  // Redirect to 404 for unsupported locales
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const messages = await getMessages();
  const t = await getTranslations({ locale, namespace: "meta" });
  const nav = await getTranslations({ locale, namespace: "nav" });
  const winery = buildWinerySchema(locale, t("siteDescription"));

  return (
    <NextIntlClientProvider messages={messages}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(winery) }}
      />
      {/* Skip to main content for accessibility */}
      <a href="#main-content" className="skip-link">
        {nav("skip")}
      </a>
      <Header />
      {/* pt-20/pt-24 offsets the fixed header height on mobile/desktop */}
      <Main id="main-content" className="flex flex-col min-h-screen pt-20 md:pt-24">
        {children}
      </Main>
      <Footer />
    </NextIntlClientProvider>
  );
}
