import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSiteContext } from "@/lib/i18n";

export default async function NotFound() {
  const { locale, t } = await getSiteContext();
  return (
    <>
      <SiteHeader locale={locale} t={t} />
      <main id="main" className="wrap-narrow py-20">
        <h1 className="text-3xl font-extrabold">{t("courses.empty.title")}</h1>
        <p className="mt-3 text-[15.5px] text-ink-soft">{t("courses.empty.body")}</p>
        <p className="mt-6">
          <Link className="btn btn-secondary" href="/courses">
            {t("course.back")}
          </Link>
        </p>
      </main>
      <SiteFooter locale={locale} t={t} />
    </>
  );
}
