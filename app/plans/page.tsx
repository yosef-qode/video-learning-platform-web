import type { Metadata } from "next";
import Link from "next/link";
import { PlanCard } from "@/components/plan-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { listPlans } from "@/lib/data";
import { getSiteContext } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getSiteContext();
  return { title: t("plans.title"), description: t("plans.body") };
}

export default async function PlansPage() {
  const { locale, t } = await getSiteContext();
  const plans = await listPlans();

  return (
    <>
      <SiteHeader locale={locale} t={t} />
      <main id="main" className="wrap-narrow py-12">
        <h1 className="text-[clamp(1.9rem,3.4vw,2.6rem)] font-extrabold">{t("plans.title")}</h1>
        <p className="mt-3 text-[16px] leading-[1.85] text-ink-soft">{t("plans.body")}</p>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} locale={locale} t={t} />
          ))}
        </div>

        <section className="mt-12 border-t border-line pt-8">
          <h2 className="text-lg font-bold">{t("plans.compare.title")}</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-semibold">{t("plans.compare.subject")}</dt>
              <dd className="mt-1 text-[15px] leading-relaxed text-ink-soft">
                {t("course.includes.1")}، {t("course.includes.2")}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-semibold">{t("plans.compare.year")}</dt>
              <dd className="mt-1 text-[15px] leading-relaxed text-ink-soft">
                {t("course.includes.1")}، {t("course.includes.3")}
              </dd>
            </div>
          </dl>
          <p className="mt-8 max-w-2xl text-[13.5px] leading-relaxed text-ink-soft">{t("plans.note")}</p>
          <p className="mt-6 text-[15px]">
            <Link className="link font-semibold" href="/courses">
              {t("nav.courses")}
            </Link>
          </p>
        </section>
      </main>
      <SiteFooter locale={locale} t={t} />
    </>
  );
}
