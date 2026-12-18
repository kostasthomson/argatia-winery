import { useTranslations, useLocale } from "next-intl";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import NewsletterForm from "@/components/footer/newsletter-form";
import { SITE, formatAddress, pick } from "@/lib/site";

/**
 * Site-wide footer. Every business fact comes from src/lib/site.ts.
 * Collapses to a single column on mobile.
 */
export default function Footer() {
  const t = useTranslations("footer");
  const nav = useTranslations("nav");
  const locale = useLocale();

  const navLinks = [
    { href: "/about", label: nav("about") },
    { href: "/vineyards", label: nav("vineyards") },
    { href: "/wines", label: nav("wines") },
    { href: "/visit", label: nav("visit") },
    { href: "/news", label: nav("news") },
    { href: "/contact", label: nav("contact") },
  ] as const;

  const hours = { opens: SITE.hours.opens, closes: SITE.hours.closes };
  const currentYear = new Date().getFullYear();

  const iconClass =
    "text-gray-300 hover:text-[var(--color-gold)] transition-colors duration-200";

  return (
    <footer className="bg-[var(--color-dark)] text-white print:hidden pb-16 lg:pb-0">
      <div className="mx-auto px-6 max-w-[var(--container-max)] py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8">
          {/* Brand */}
          <div className="space-y-5">
            <Image
              src="/images/brand/logo-white.png"
              alt={pick(SITE.brand, locale)}
              width={415}
              height={102}
              className="w-[150px] h-auto"
            />
            <p className="text-sm leading-relaxed text-gray-200 max-w-xs">
              {t("tagline")}
            </p>
            <div className="inline-flex items-center gap-2 border border-[var(--color-gold-medium)] rounded-full px-4 py-2">
              <span className="text-[var(--color-gold)] text-sm" aria-hidden="true">✦</span>
              <span className="text-xs tracking-widest uppercase text-gray-200">
                {t("organic")}
              </span>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-xs tracking-widest uppercase text-[var(--color-gold)] mb-5">
              {t("navigate")}
            </h3>
            <nav aria-label={t("navigate")}>
              <ul className="space-y-3">
                {navLinks.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="inline-block py-1 text-sm text-gray-200 hover:text-[var(--color-gold)] transition-colors duration-200"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs tracking-widest uppercase text-[var(--color-gold)] mb-5">
              {t("contact")}
            </h3>
            <address className="not-italic space-y-3 text-sm text-gray-200">
              <p>{formatAddress(locale)}</p>
              <p>
                <a href={`mailto:${SITE.email}`} className="hover:text-[var(--color-gold)] transition-colors duration-200">
                  {SITE.email}
                </a>
              </p>
              <p>
                {SITE.phones.map((p, i) => (
                  <span key={p.tel}>
                    {i > 0 && " · "}
                    <a href={`tel:${p.tel}`} className="hover:text-[var(--color-gold)] transition-colors duration-200">
                      {p.display}
                    </a>
                  </span>
                ))}
              </p>
            </address>

            <div className="flex gap-4 pt-4">
              <a
                href={SITE.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className={iconClass}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              {/* Instagram appears once the owner confirms the handle (see site.ts) */}
              {SITE.social.instagram && (
                <a
                  href={SITE.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className={iconClass}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </a>
              )}
            </div>
          </div>

          {/* Hours */}
          <div>
            <h3 className="text-xs tracking-widest uppercase text-[var(--color-gold)] mb-5">
              {t("hours")}
            </h3>
            <p className="text-sm text-gray-200 space-y-1">
              {t("hoursWeekend", hours)}
              <br />
              {t("hoursByAppointment")}
            </p>
          </div>
        </div>

        <div className="mt-12 pt-10 border-t border-gray-700 relative">
          <NewsletterForm />
        </div>

        <div className="border-t border-gray-700 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-300">
          <p>{t("legal", { year: currentYear, legalName: pick(SITE.legalName, locale) })}</p>
          <p>
            <Link href="/privacy" className="underline hover:text-[var(--color-gold)]">{t("privacy")}</Link>
            {" · "}
            {t("location")}
          </p>
        </div>
      </div>
    </footer>
  );
}
