import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import type { Locale } from "@/lib/data/types";
import type { Translate } from "@/lib/i18n";
import { LocaleToggle } from "./locale-toggle";
import { MenuIcon } from "./icons";
import { SiteNav } from "./site-nav";

export async function SiteHeader({ locale, t }: { locale: Locale; t: Translate }) {
  const user = await getSessionUser();
  const links = [
    { href: "/", label: t("nav.home") },
    { href: "/courses", label: t("nav.courses") },
    { href: "/plans", label: t("nav.plans") },
    { href: "/about", label: t("nav.about") },
    { href: "/contact", label: t("nav.contact") },
  ];

  return (
    <header className="border-b border-line bg-paper">
      <div className="wrap flex items-center gap-8 py-3.5">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-[22px] font-extrabold leading-none">{t("brand.name")}</span>
          <span className="text-[11px] font-semibold text-ink-soft">{t("brand.suffix")}</span>
        </Link>

        <SiteNav links={links} label={t("a11y.nav")} className="hidden md:block" />

        <div className="ms-auto flex items-center gap-2">
          <LocaleToggle label={t("nav.lang")} target={locale === "ar" ? "en" : "ar"} current={locale} />
          {user ? (
            <Link href="/dashboard" className="hidden text-sm font-semibold md:inline">
              {t("nav.dashboard")}
            </Link>
          ) : (
            <>
              <Link href="/login" className="hidden text-sm font-semibold md:inline">
                {t("nav.signin")}
              </Link>
              <Link href="/signup" className="btn btn-primary btn-sm hidden md:inline-flex">
                {t("nav.signup")}
              </Link>
            </>
          )}

          <details className="relative md:hidden">
            <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-[2px] border border-line-strong px-2.5 py-1.5 text-sm font-semibold [&::-webkit-details-marker]:hidden">
              <MenuIcon className="size-4" />
              {t("nav.menu")}
            </summary>
            <div className="absolute end-0 z-50 mt-2 w-56 border border-line bg-white p-4 shadow-[0_12px_30px_-18px_rgba(10,31,68,0.5)]">
              <SiteNav links={links} label={t("a11y.nav")} className="block" onNavigate="flex-col items-start gap-3" />
              <hr className="my-3 border-line" />
              <div className="flex flex-col gap-2">
                {user ? (
                  <Link href="/dashboard" className="text-sm font-semibold">
                    {t("nav.dashboard")}
                  </Link>
                ) : (
                  <>
                    <Link href="/login" className="text-sm font-semibold">
                      {t("nav.signin")}
                    </Link>
                    <Link href="/signup" className="text-sm font-semibold">
                      {t("nav.signup")}
                    </Link>
                  </>
                )}
              </div>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
