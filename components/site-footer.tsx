import Link from "next/link";
import type { Locale } from "@/lib/data/types";
import type { Translate } from "@/lib/i18n";

export function SiteFooter({ locale, t }: { locale: Locale; t: Translate }) {
  const links = [
    { href: "/courses", label: t("nav.courses") },
    { href: "/plans", label: t("nav.plans") },
    { href: "/about", label: t("nav.about") },
    { href: "/contact", label: t("nav.contact") },
  ];

  return (
    <footer className="mt-24 border-t border-line bg-paper-deep">
      <div className="wrap grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <p className="flex items-baseline gap-2">
            <span className="text-xl font-extrabold leading-none">{t("brand.name")}</span>
            <span className="text-[11px] font-semibold text-ink-soft">{t("brand.suffix")}</span>
          </p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-soft">{t("footer.tagline")}</p>
        </div>

        <nav aria-label={t("footer.links")}>
          <h2 className="text-sm font-semibold">{t("footer.links")}</h2>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-ink">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t("footer.account")}>
          <h2 className="text-sm font-semibold">{t("footer.account")}</h2>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            <li>
              <Link href="/login" className="hover:text-ink">
                {t("nav.signin")}
              </Link>
            </li>
            <li>
              <Link href="/signup" className="hover:text-ink">
                {t("nav.signup")}
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="hover:text-ink">
                {t("nav.dashboard")}
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="wrap border-t border-line py-5">
        <p className="text-[13px] text-ink-soft">{t("footer.rights")}</p>
      </div>
    </footer>
  );
}
