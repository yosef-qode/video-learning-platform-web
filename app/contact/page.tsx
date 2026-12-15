import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCourse, listPlans } from "@/lib/data";
import { getSiteContext, localized } from "@/lib/i18n";

export const dynamic = "force-dynamic";

type Search = { plan?: string; course?: string };

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getSiteContext();
  return { title: t("contact.title"), description: t("contact.body") };
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<Search> }) {
  const { locale, t } = await getSiteContext();
  const params = await searchParams;

  let context = "";
  let defaultTopic = "other";
  let contextLabel = "";

  if (params.course) {
    const detail = await getCourse(params.course);
    if (detail) {
      const title = localized(locale, detail.course.titleAr, detail.course.titleEn);
      context = `${t("course.tab.about")}: ${title} (/courses/${detail.course.slug})`;
      contextLabel = title;
      defaultTopic = "course";
    }
  } else if (params.plan) {
    const plans = await listPlans();
    const plan = plans.find((item) => item.slug === params.plan);
    if (plan) {
      const name = localized(locale, plan.nameAr, plan.nameEn);
      context = `${t("plans.title")}: ${name} (${plan.priceEgp} EGP)`;
      contextLabel = name;
      defaultTopic = "plan";
    }
  }

  return (
    <>
      <SiteHeader locale={locale} t={t} />
      <main id="main" className="wrap grid gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div>
          <h1 className="text-[clamp(1.9rem,3.4vw,2.6rem)] font-extrabold">{t("contact.title")}</h1>
          <p className="mt-3 max-w-xl text-[15.5px] leading-[1.85] text-ink-soft">{t("contact.body")}</p>
          {contextLabel ? (
            <p className="mt-4 border-s-2 border-gold bg-white px-4 py-2 text-[14px]">
              {t("contact.form.topic")}: <span className="font-semibold">{contextLabel}</span>
            </p>
          ) : null}
          <div className="mt-8">
            <ContactForm
              context={context}
              defaultTopic={defaultTopic}
              labels={{
                name: t("contact.form.name"),
                phone: t("contact.form.phone"),
                email: t("contact.form.email"),
                topic: t("contact.form.topic"),
                topics: [
                  { value: "plan", label: t("contact.form.topic.plan") },
                  { value: "course", label: t("contact.form.topic.course") },
                  { value: "other", label: t("contact.form.topic.other") },
                ],
                message: t("contact.form.message"),
                submit: t("contact.form.submit"),
                pending: t("auth.submit.pending"),
                errors: {
                  required: t("contact.error.required"),
                  save: t("contact.error.save"),
                },
                successTitle: t("contact.success.title"),
                successBody: t("contact.success.body"),
              }}
            />
          </div>
        </div>

        <aside className="border-t border-line pt-6 lg:border-t-0 lg:border-s lg:ps-8 lg:pt-0">
          <h2 className="text-sm font-semibold">{t("contact.side.title")}</h2>
          <dl className="mt-4 space-y-4 text-[14.5px]">
            <div>
              <dt className="text-[12.5px] text-ink-soft">{t("contact.form.phone")}</dt>
              <dd className="num mt-0.5">
                <a className="link" href={`tel:${t("contact.side.phone").replace(/\s/g, "")}`} dir="ltr">
                  {t("contact.side.phone")}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-[12.5px] text-ink-soft">{t("contact.form.email")}</dt>
              <dd className="mt-0.5">
                <a className="link" href={`mailto:${t("contact.side.email")}`} dir="ltr">
                  {t("contact.side.email")}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-[12.5px] text-ink-soft">{t("contact.side.hoursLabel")}</dt>
              <dd className="mt-0.5 text-ink-soft">{t("contact.side.hours")}</dd>
            </div>
          </dl>
        </aside>
      </main>
      <SiteFooter locale={locale} t={t} />
    </>
  );
}
