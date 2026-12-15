import Link from "next/link";
import type { CourseSummary } from "@/lib/data/types";
import type { Locale } from "@/lib/data/types";
import { formatDuration, formatPrice, localized } from "@/lib/i18n";
import type { Translate } from "@/lib/i18n";
import { CourseCover } from "./course-cover";

export function CourseCard({
  item,
  locale,
  t,
}: {
  item: CourseSummary;
  locale: Locale;
  t: Translate;
}) {
  const title = localized(locale, item.course.titleAr, item.course.titleEn);
  const subject = localized(locale, item.subject.nameAr, item.subject.nameEn);
  const level = localized(locale, item.course.levelAr, item.course.levelEn);
  const instructor = localized(locale, item.instructor.nameAr, item.instructor.nameEn);

  return (
    <article>
      <Link href={`/courses/${item.course.slug}`} className="block">
        <CourseCover
          seed={item.course.slug}
          subjectName={subject}
          title={title}
          className="aspect-[4/3] w-full rounded-[4px]"
        />
      </Link>
      <div className="mt-3 flex items-baseline justify-between gap-4">
        <h3 className="text-[17px] font-semibold leading-snug">
          <Link href={`/courses/${item.course.slug}`} className="link decoration-transparent hover:decoration-current">
            {title}
          </Link>
        </h3>
        <p className="num shrink-0 text-sm font-semibold">
          {item.course.isFree ? t("course.free") : formatPrice(item.course.priceEgp, locale)}
        </p>
      </div>
      <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-soft">
        {localized(locale, item.course.summaryAr, item.course.summaryEn)}
      </p>
      <ul className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-soft">
        <li>{level}</li>
        <li className="num">{t("courses.lectureCount", { n: item.lectureCount })}</li>
        <li className="num">{formatDuration(item.totalMinutes, locale)}</li>
        <li>{instructor}</li>
      </ul>
    </article>
  );
}
