import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { listCourseSummaries, listInstructors, listSubjects } from "@/lib/data";
import { getSiteContext, localized } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getSiteContext();
  return { title: t("nav.about"), description: t("footer.tagline") };
}

export default async function AboutPage() {
  const { locale, t } = await getSiteContext();
  const [instructors, subjects, summaries] = await Promise.all([listInstructors(), listSubjects(), listCourseSummaries()]);

  const subjectLines = subjects.map((subject) => {
    const count = summaries.filter((item) => item.subject.id === subject.id).length;
    return {
      id: subject.id,
      name: localized(locale, subject.nameAr, subject.nameEn),
      year: subject.year,
      count,
    };
  });

  return (
    <>
      <SiteHeader locale={locale} t={t} />
      <main id="main" className="wrap-narrow py-12">
        <h1 className="text-[clamp(1.9rem,3.4vw,2.6rem)] font-extrabold">{t("nav.about")}</h1>
        <p className="mt-4 text-[16.5px] leading-[1.9] text-ink-soft">{t("home.hero.body")}</p>

        <section className="mt-10">
          <h2 className="text-xl font-bold">{t("home.how.title")}</h2>
          <ol className="mt-4 space-y-4">
            {[
              { title: t("home.how.step1.title"), body: t("home.how.step1.body") },
              { title: t("home.how.step2.title"), body: t("home.how.step2.body") },
              { title: t("home.how.step3.title"), body: t("home.how.step3.body") },
            ].map((step, index) => (
              <li key={step.title} className="flex gap-3 text-[15px] leading-relaxed">
                <span className="num mt-0.5 shrink-0 font-semibold text-ink-soft">{index + 1}</span>
                <span>
                  <span className="font-semibold">{step.title}</span> {step.body}
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold">{t("home.appOnly.title")}</h2>
          <p className="mt-3 text-[15.5px] leading-[1.9] text-ink-soft">{t("home.appOnly.body")}</p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold">{t("courses.title")}</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {subjectLines.map((subject) => (
              <li key={subject.id} className="flex items-center justify-between gap-4 py-3">
                <span className="text-[15px]">{subject.name}</span>
                <span className="num text-[13px] text-ink-soft">
                  {subject.year} · {t("courses.subjectCount", { n: subject.count })}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold">{t("course.instructor.title")}</h2>
          <ul className="mt-4 space-y-5">
            {instructors.map((instructor) => (
              <li key={instructor.id}>
                <p className="text-[15.5px] font-semibold">{localized(locale, instructor.nameAr, instructor.nameEn)}</p>
                <p className="text-[13px] text-ink-soft">{localized(locale, instructor.titleAr, instructor.titleEn)}</p>
                <p className="mt-1 text-[14.5px] leading-relaxed text-ink-soft">
                  {localized(locale, instructor.bioAr, instructor.bioEn)}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-12">
          <Link className="btn btn-primary" href="/contact">
            {t("home.contact.cta")}
          </Link>
        </p>
      </main>
      <SiteFooter locale={locale} t={t} />
    </>
  );
}
