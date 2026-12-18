import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <section className="section text-center">
      <div className="container mx-auto px-6 max-w-xl">
        <h1 className="text-4xl mb-4">{t("title")}</h1>
        <p className="mb-8 text-[var(--color-text-muted)]">{t("text")}</p>
        <Link href="/" className="btn btn-gold text-sm tracking-widest uppercase font-medium">
          {t("home")}
        </Link>
      </div>
    </section>
  );
}
