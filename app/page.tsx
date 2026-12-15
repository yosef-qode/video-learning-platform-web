import Link from "next/link";
import { CourseCard } from "@/components/course-card";
import { LectureRow } from "@/components/lecture-row";
import { PlanCard } from "@/components/plan-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCourse, listCourseSummaries, listPlans } from "@/lib/data";
import { formatDuration, getSiteContext, localized } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { locale, t } = await getSiteContext();
  const [summaries, plans, panelCourse] = await Promise.all([
    listCourseSummaries(),
    listPlans(),
    getCourse("anatomy-upper-limb"),
  ]);

  const featured = [...summaries]
    .sort((a, b) => Number(b.course.isFree) - Number(a.course.isFree) || b.course.updatedAt.localeCompare(a.course.updatedAt))
    .slice(0, 3);

  const lectureTotal = summaries.reduce((total, item) => total + item.lectureCount, 0);
  const subjectTotal = new Set(summaries.map((item) => item.subject.id)).size;
  const firstSection = panelCourse?.sections[0];

  const steps = [
    { title: t("home.how.step1.title"), body: t("home.how.step1.body") },
    { title: t("home.how.step2.title"), body: t("home.how.step2.body") },
    { title: t("home.how.step3.title"), body: t("home.how.step3.body") },
  ];

  return (
    <>
      <SiteHeader locale={locale} t={t} />
      <main id="main">
        <section className="border-b border-line">
          <div className="wrap grid gap-12 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-16">
            <div>
              <h1 className="text-[clamp(2.1rem,4.4vw,3.3rem)] font-extrabold leading-[1.25]">{t("home.hero.title")}</h1>
              <p className="mt-5 max-w-xl text-[17px] leading-[1.85] text-ink-soft">{t("home.hero.body")}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link className="btn btn-primary" href="/courses">
                  {t("home.hero.cta")}
                </Link>
                <Link className="btn btn-secondary" href="/plans">
                  {t("home.hero.ctaSecondary")}
                </Link>
              </div>
              <p className="mt-5 max-w-md text-[13.5px] leading-relaxed text-ink-soft">{t("home.hero.note")}</p>
              <p className="num mt-8 border-t border-line pt-4 text-sm text-ink-soft">
                {t("home.hero.stats", { courses: summaries.length, lectures: lectureTotal, subjects: subjectTotal })}
              </p>
            </div>

            {panelCourse && firstSection ? (
              <aside className="rounded-[4px] border border-line bg-white">
                <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3.5">
                  <p className="text-sm font-semibold">{t("home.hero.panelLabel")}</p>
                  <p className="text-[12.5px] text-ink-soft">
                    {localized(locale, panelCourse.subject.nameAr, panelCourse.subject.nameEn)}
                  </p>
                </div>
                <div className="px-5 py-4">
                  <p className="text-[17px] font-semibold leading-snug">
                    {localized(locale, panelCourse.course.titleAr, panelCourse.course.titleEn)}
                  </p>
                  <p className="mt-1 text-[13px] text-ink-soft">
                    {localized(locale, firstSection.titleAr, firstSection.titleEn)}
                    <span className="num ms-2">{formatDuration(panelCourse.totalMinutes, locale)}</span>
                  </p>
                  <ul className="mt-3">
                    {firstSection.lectures.slice(0, 3).map((lecture) => (
                      <LectureRow key={lecture.id} lecture={lecture} locale={locale} t={t} />
                    ))}
                  </ul>
                </div>
                <p className="border-t border-line px-5 py-3 text-[12.5px] text-ink-soft">{t("course.appNote")}</p>
              </aside>
            ) : null}
          </div>
        </section>

        <section className="wrap py-14">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
            <h2 className="text-[26px] font-bold">{t("home.featured.title")}</h2>
            <Link className="link text-sm font-semibold" href="/courses">
              {t("home.featured.all")}
            </Link>
          </div>
          <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((item) => (
              <CourseCard key={item.course.id} item={item} locale={locale} t={t} />
            ))}
          </div>
        </section>

        <section className="wrap py-6">
          <h2 className="text-[26px] font-bold">{t("home.how.title")}</h2>
          <ol className="mt-8 grid gap-8 sm:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="border-t-2 border-gold pt-4">
                <p className="num text-sm font-semibold text-ink-soft">{index + 1}</p>
                <h3 className="mt-1 text-lg font-semibold">{step.title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-ink-soft">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-16 bg-navy text-paper">
          <div className="wrap grid gap-10 py-14 lg:grid-cols-[1fr_1fr] lg:items-center">
            <div>
              <h2 className="text-[26px] font-bold leading-snug">{t("home.appOnly.title")}</h2>
              <p className="mt-4 max-w-lg text-[15.5px] leading-[1.85] text-paper/80">{t("home.appOnly.body")}</p>
            </div>
            <ul className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 lg:gap-5">
              {[t("home.appOnly.point1"), t("home.appOnly.point2"), t("home.appOnly.point3")].map((point) => (
                <li key={point} className="border-t border-white/20 pt-3 text-[15px] leading-relaxed">
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="wrap py-16">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
            <h2 className="text-[26px] font-bold">{t("home.plans.title")}</h2>
            <Link className="link text-sm font-semibold" href="/plans">
              {t("home.plans.all")}
            </Link>
          </div>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-ink-soft">{t("home.plans.body")}</p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {plans.map((plan) => (
              <PlanCard key={plan.id} plan={plan} locale={locale} t={t} />
            ))}
          </div>
        </section>

        <section className="wrap">
          <div className="flex flex-wrap items-center justify-between gap-6 border-t border-line py-10">
            <div>
              <h2 className="text-xl font-bold">{t("home.contact.title")}</h2>
              <p className="mt-1 max-w-xl text-[15px] leading-relaxed text-ink-soft">{t("home.contact.body")}</p>
            </div>
            <Link className="btn btn-secondary" href="/contact">
              {t("home.contact.cta")}
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} t={t} />
    </>
  );
}
