import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowIcon, CheckIcon, ChevronIcon } from "@/components/icons";
import { LectureRow } from "@/components/lecture-row";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCourse } from "@/lib/data";
import { formatDate, formatDuration, formatPrice, getSiteContext, localized } from "@/lib/i18n";

export const dynamic = "force-dynamic";

type Params = { slug: string };
type Search = { tab?: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const { locale } = await getSiteContext();
  const detail = await getCourse(slug);
  if (!detail) return { title: "404" };
  return {
    title: localized(locale, detail.course.titleAr, detail.course.titleEn),
    description: localized(locale, detail.course.summaryAr, detail.course.summaryEn),
  };
}

export default async function CoursePage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<Search>;
}) {
  const { locale, t } = await getSiteContext();
  const { slug } = await params;
  const { tab } = await searchParams;
  const detail = await getCourse(slug);
  if (!detail) notFound();

  const activeTab = tab === "about" || tab === "instructor" ? tab : "content";
  const title = localized(locale, detail.course.titleAr, detail.course.titleEn);
  const subject = localized(locale, detail.subject.nameAr, detail.subject.nameEn);
  const level = localized(locale, detail.course.levelAr, detail.course.levelEn);
  const instructorName = localized(locale, detail.instructor.nameAr, detail.instructor.nameEn);
  const tabs = [
    { id: "content", label: t("course.tab.content") },
    { id: "about", label: t("course.tab.about") },
    { id: "instructor", label: t("course.tab.instructor") },
  ];

  return (
    <>
      <SiteHeader locale={locale} t={t} />
      <main id="main">
        <div className="border-b border-line bg-paper-deep">
          <div className="wrap py-10">
            <Link href="/courses" className="link inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-soft">
              <ArrowIcon className="size-3.5 rtl:rotate-180" />
              {t("course.back")}
            </Link>
            <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-semibold text-gold-deep">
              <span>{subject}</span>
              <span className="text-ink-soft">{level}</span>
              <span className="num text-ink-soft">{detail.course.year}</span>
            </p>
            <h1 className="mt-2 text-[clamp(1.9rem,3.6vw,2.8rem)] font-extrabold leading-tight">{title}</h1>
            <p className="mt-3 max-w-2xl text-[16px] leading-[1.85] text-ink-soft">
              {localized(locale, detail.course.summaryAr, detail.course.summaryEn)}
            </p>
            <dl className="num mt-6 flex flex-wrap gap-x-10 gap-y-3 text-[14px]">
              <div>
                <dt className="text-[12px] text-ink-soft">{t("course.stats.lessons")}</dt>
                <dd className="text-lg font-semibold">{detail.lectureCount}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-ink-soft">{t("course.stats.duration")}</dt>
                <dd className="text-lg font-semibold">{formatDuration(detail.totalMinutes, locale)}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-ink-soft">{t("course.stats.sections")}</dt>
                <dd className="text-lg font-semibold">{detail.sections.length}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-ink-soft">{t("course.updated")}</dt>
                <dd className="text-lg font-semibold">{formatDate(detail.course.updatedAt, locale)}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="wrap grid gap-12 py-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <div>
            <div className="border-b border-line">
              <ul className="flex flex-wrap gap-6">
                {tabs.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={item.id === "content" ? `/courses/${slug}` : `/courses/${slug}?tab=${item.id}`}
                      aria-current={activeTab === item.id ? "page" : undefined}
                      className={`-mb-px inline-block border-b-2 pb-3 text-[15px] ${
                        activeTab === item.id
                          ? "border-gold font-semibold text-ink"
                          : "border-transparent text-ink-soft hover:text-ink"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {activeTab === "content" ? (
              <div className="mt-8">
                <h2 className="text-lg font-bold">{t("course.sections.title")}</h2>
                <div className="mt-4 divide-y divide-line border-y border-line">
                  {detail.sections.map((section, index) => (
                    <details key={section.id} open={index === 0} className="group py-1">
                      <summary className="flex cursor-pointer list-none items-center gap-3 py-3 [&::-webkit-details-marker]:hidden">
                        <ChevronIcon className="size-4 shrink-0 text-ink-soft transition-transform duration-150 group-open:rotate-180" />
                        <span className="flex-1 text-[15.5px] font-semibold">
                          <span className="num text-ink-soft">{index + 1}. </span>
                          {localized(locale, section.titleAr, section.titleEn)}
                        </span>
                        <span className="num shrink-0 text-[12.5px] text-ink-soft">
                          {t("courses.lectureCount", { n: section.lectures.length })}
                        </span>
                      </summary>
                      <ul className="pb-3 ps-7">
                        {section.lectures.map((lecture) => (
                          <LectureRow key={lecture.id} lecture={lecture} locale={locale} t={t} />
                        ))}
                      </ul>
                    </details>
                  ))}
                </div>
                <p className="mt-5 text-[13.5px] text-ink-soft">{t("course.appNote")}</p>
              </div>
            ) : null}

            {activeTab === "about" ? (
              <section className="mt-8">
                <h2 className="text-lg font-bold">{t("course.about.title")}</h2>
                <p className="mt-3 text-[16px] leading-[1.9] text-ink-soft">
                  {localized(locale, detail.course.descriptionAr, detail.course.descriptionEn)}
                </p>
              </section>
            ) : null}

            {activeTab === "instructor" ? (
              <section className="mt-8">
                <h2 className="text-lg font-bold">{t("course.instructor.title")}</h2>
                <p className="mt-3 text-[16px] font-semibold">{instructorName}</p>
                <p className="text-[13px] text-ink-soft">
                  {localized(locale, detail.instructor.titleAr, detail.instructor.titleEn)}
                </p>
                <p className="mt-2 text-[15.5px] leading-[1.9] text-ink-soft">
                  {localized(locale, detail.instructor.bioAr, detail.instructor.bioEn)}
                </p>
              </section>
            ) : null}
          </div>

          <aside className="card-frame p-6 lg:sticky lg:top-6">
            <p className="num text-[26px] font-bold leading-none">
              {detail.course.isFree ? t("course.free") : formatPrice(detail.course.priceEgp, locale)}
            </p>
            <p className="mt-1 text-[13px] text-ink-soft">{t("plans.period.term")}</p>
            <Link className="btn btn-primary mt-5 w-full" href={`/contact?course=${detail.course.slug}`}>
              {t("course.cta")}
            </Link>
            <p className="mt-3 text-[12.5px] leading-relaxed text-ink-soft">{t("course.cta.note")}</p>
            <hr className="my-5 border-line" />
            <h2 className="text-sm font-semibold">{t("course.includes.title")}</h2>
            <ul className="mt-3 space-y-2">
              {[t("course.includes.1"), t("course.includes.2"), t("course.includes.3"), t("course.includes.4")].map(
                (item) => (
                  <li key={item} className="flex items-start gap-2 text-[14px] leading-relaxed">
                    <CheckIcon className="mt-1 shrink-0 text-jade" />
                    <span>{item}</span>
                  </li>
                ),
              )}
            </ul>
            <p className="mt-5 border-t border-line pt-4 text-[12.5px] text-ink-soft">{t("course.appNote")}</p>
          </aside>
        </div>
      </main>
      <SiteFooter locale={locale} t={t} />
    </>
  );
}
