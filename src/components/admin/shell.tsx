"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import Icon, { type IconName } from "@/components/admin/icons";
import { publicUrl } from "@/lib/admin-public-url";

const NAV: { title: string; links: { href: string; label: string; icon: IconName }[] }[] = [
  { title: "", links: [{ href: "/admin", label: "Επισκόπηση", icon: "home" }] },
  {
    title: "Περιεχόμενο",
    links: [
      { href: "/admin/news", label: "Νέα & διακρίσεις", icon: "news" },
      { href: "/admin/wines", label: "Κρασιά", icon: "wine" },
      { href: "/admin/vineyards", label: "Αμπελώνες", icon: "vineyard" },
      { href: "/admin/experiences", label: "Εμπειρίες", icon: "visit" },
      { href: "/admin/team", label: "Οι άνθρωποι", icon: "team" },
    ],
  },
  { title: "Εμφάνιση", links: [{ href: "/admin/settings", label: "Φωτογραφία αρχικής", icon: "photo" }] },
];

/** Panel frame: fixed sidebar on desktop, drawer on phones and tablets. */
export default function AdminShell({ children }: { children: React.ReactNode }) {
  // On the admin subdomain the address has no /admin prefix
  const raw = usePathname();
  const pathname = raw.startsWith("/admin") ? raw : `/admin${raw === "/" ? "" : raw}`;
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [siteHref, setSiteHref] = useState("/el");
  const burger = useRef<HTMLButtonElement>(null);
  const side = useRef<HTMLElement>(null);

  useEffect(() => setSiteHref(publicUrl("/el")), []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const button = burger.current;
    side.current?.querySelector<HTMLElement>("a, button")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      button?.focus();
    };
  }, [open]);

  return (
    <div className="adm-shell">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-white focus:p-3">
        Μετάβαση στο περιεχόμενο
      </a>
      <div className="adm-top">
        <button
          ref={burger}
          type="button"
          className="adm-icon-btn !text-white hover:!bg-white/10"
          aria-label="Άνοιγμα μενού"
          aria-expanded={open}
          aria-controls="adm-side"
          onClick={() => setOpen(true)}
        >
          <Icon name="menu" size={24} />
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/brand/logo-white.png" alt="Αργατία" width={122} height={30} />
      </div>
      {open && <button type="button" className="adm-scrim lg:hidden" aria-label="Κλείσιμο μενού" onClick={() => setOpen(false)} />}

      <aside id="adm-side" ref={side} className={`adm-side ${open ? "open" : ""}`}>
        <Link href="/admin" className="block px-6 pt-7 pb-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/brand/logo-white.png" alt="Αργατία, επισκόπηση" width={146} height={36} className="-ml-[14px]" />
        </Link>
        <nav aria-label="Διαχείριση" className="flex-1">
          {NAV.map((group) => (
            <div key={group.title}>
              <p className="adm-side-group">{group.title}</p>
              {group.links.map((l) => {
                const current = l.href === "/admin" ? pathname === "/admin" : pathname.startsWith(l.href);
                return (
                  <Link key={l.href} href={l.href} className="adm-side-link" aria-current={current ? "page" : undefined}>
                    <Icon name={l.icon} />
                    {l.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="border-t border-white/10 py-3 mt-6">
          <a href={siteHref} target="_blank" rel="noopener" className="adm-side-link">
            <Icon name="external" />
            Άνοιγμα ιστοτόπου
          </a>
          <button
            type="button"
            className="adm-side-link w-[calc(100%-1.5rem)] cursor-pointer"
            onClick={async () => {
              await signOut();
              router.replace("/admin/login");
            }}
          >
            <Icon name="out" />
            Αποσύνδεση
          </button>
          <p className="px-6 pt-2 text-[13px] text-[#b3a792] break-all">{user?.email}</p>
        </div>
      </aside>

      <main id="main-content" className="adm-main">{children}</main>
    </div>
  );
}
