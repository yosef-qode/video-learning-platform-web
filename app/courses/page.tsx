import type { Metadata } from "next";
import Link from "next/link";
import { CourseCard } from "@/components/course-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { listCourseSummaries } from "@/lib/data";
import type { CourseSummary } from "@/lib/data/types";
import { getSiteContext, localized } from "@/lib/i18n";

export const dynamic = "force-dynamic";

type Search = { q?: string; year?: string; sort?: string };

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getSiteContext();
  return { title: t("courses.title"), description: t("courses.body") };
}

function hrefFor(params: { q: string; year: string; sort: string }): string {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.year) query.set("year", params.year);
  if (params.sort && params.sort !== "updated") query.set("sort", params.sort);
  const suffix = query.toString();
  return suffix ? `/courses?${suffix}` : "/courses";
}

function matches(item: CourseSummary, query: string): boolean {
  if (!query) return true;
  const needle = query.toLowerCase();
  return [item.course.titleAr, item.course.titleEn, item.subject.nameAr, item.subject.nameEn].some((value) =>
    value.toLowerCase().includes(needle),
  );
}

export default async function CoursesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const { locale, t } = await getSiteContext();
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const year = params.year ?? "";
  const sort = params.sort ?? "updated";

  const summaries = await listCourseSummaries();
  const years = [...new Set(summaries.map((item) => item.course.year))].sort((a, b) => a - b);

  const filtered = summaries
    .filter((item) => matches(item, q))
    .filter((item) => (year ? String(item.course.year) === year : true))
    .sort((a, b) => {
      if (sort === "price") return a.course.priceEgp - b.course.priceEgp;
      if (sort === "lessons") return b.lectureCount - a.lectureCount;
      return b.course.updatedAt.localeCompare(a.course.updatedAt);
    });

  const groups = new Map<string, { name: string; year: number; items: CourseSummary[] }>();
  for (const item of filtered) {
    const key = item.subject.id;
    if (!groups.has(key)) {
      groups.set(key, {
        name: localized(locale, item.subject.nameAr, item.subject.nameEn),
        year: item.subject.year,
        items: [],
      });
    }
    groups.get(key)?.items.push(item);
  }
  const grouped = [...groups.values()].sort((a, b) => a.year - b.year || a.name.localeCompare(b.name, "ar"));

  const sorts: { id: string; label: string }[] = [
    { id: "updated", label: t("courses.sort.updated") },
    { id: "price", label: t("courses.sort.price") },
    { id: "lessons", label: t("courses.sort.lessons") },
  ];

  return (
    <>
      <SiteHeader locale={locale} t={t} />
      <main id="main" className="wrap py-12">
        <h1 className="text-[clamp(1.9rem,3.4vw,2.6rem)] font-extrabold">{t("courses.title")}</h1>
        <p className="mt-3 max-w-2xl text-[15.5px] leading-[1.85] text-ink-soft">{t("courses.body")}</p>

        <div className="mt-8 border-y border-line py-5">
          <form action="/courses" method="get" role="search" className="flex flex-wrap items-end gap-3">
            <div className="min-w-[220px] flex-1">
              <label className="field-label" htmlFor="q">
                {t("courses.search.label")}
              </label>
              <input
                id="q"
                name="q"
                type="search"
                defaultValue={q}
                placeholder={t("courses.search.placeholder")}
                className="field-input"
              />
            </div>
            {year ? <input type="hidden" name="year" value={year} /> : null}
            {sort !== "updated" ? <input type="hidden" name="sort" value={sort} /> : null}
            <button type="submit" className="btn btn-secondary">
              {t("courses.search.submit")}
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-start gap-x-8 gap-y-4">
            <div>
              <p className="text-[13px] font-semibold text-ink-soft">{t("courses.filter.year")}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                <li>
                  <Link
                    href={hrefFor({ q, year: "", sort })}
                    aria-current={year === "" ? "true" : undefined}
                    className={`inline-block rounded-[2px] border px-3 py-1 text-sm ${
                      year === ""
                        ? "border-ink bg-ink text-paper"
                        : "border-line-strong text-ink-soft hover:border-ink hover:text-ink"
                    }`}
                  >
                    {t("courses.filter.all")}
                  </Link>
                </li>
                {years.map((value) => (
                  <li key={value}>
                    <Link
                      href={hrefFor({ q, year: String(value), sort })}
                      aria-current={year === String(value) ? "true" : undefined}
                      className={`num inline-block rounded-[2px] border px-3 py-1 text-sm ${
                        year === String(value)
                          ? "border-ink bg-ink text-paper"
                          : "border-line-strong text-ink-soft hover:border-ink hover:text-ink"
                      }`}
                    >
                      {value}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[13px] font-semibold text-ink-soft">{t("courses.sort.label")}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {sorts.map((option) => (
                  <li key={option.id}>
                    <Link
                      href={hrefFor({ q, year, sort: option.id })}
                      aria-current={sort === option.id ? "true" : undefined}
                      className={`inline-block rounded-[2px] border px-3 py-1 text-sm ${
                        sort === option.id
                          ? "border-ink bg-ink text-paper"
                          : "border-line-strong text-ink-soft hover:border-ink hover:text-ink"
                      }`}
                    >
                      {option.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <p className="mt-5 flex flex-wrap gap-x-3 text-sm text-ink-soft">
          {q ? <span>{t("courses.resultFor", { q })}</span> : null}
          <span className="num">{t("courses.count", { n: filtered.length })}</span>
        </p>

        {grouped.length === 0 ? (
          <div className="mt-12 border border-line bg-white p-8">
            <h2 className="text-lg font-bold">{t("courses.empty.title")}</h2>
            <p className="mt-1 text-[15px] text-ink-soft">{t("courses.empty.body")}</p>
            <Link className="btn btn-quiet mt-5" href="/courses">
              {t("courses.empty.reset")}
            </Link>
          </div>
        ) : (
          <div className="mt-10 space-y-14">
            {grouped.map((group) => (
              <section key={group.name}>
                <div className="flex items-baseline justify-between gap-4 border-b border-line pb-2">
                  <h2 className="text-xl font-bold">{group.name}</h2>
                  <p className="num text-[13px] text-ink-soft">{t("courses.subjectCount", { n: group.items.length })}</p>
                </div>
                <div className="mt-7 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                  {group.items.map((item) => (
                    <CourseCard key={item.course.id} item={item} locale={locale} t={t} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>
      <SiteFooter locale={locale} t={t} />
    </>
  );
}
