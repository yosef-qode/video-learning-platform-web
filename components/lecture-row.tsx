import type { Locale, Lecture } from "@/lib/data/types";
import { formatDuration, localized } from "@/lib/i18n";
import type { Translate } from "@/lib/i18n";
import { ExamIcon, FileIcon, LockIcon, PlayIcon } from "./icons";

const KIND_LABEL: Record<Lecture["kind"], { ar: string; en: string }> = {
  video: { ar: "محاضرة", en: "Lecture" },
  pdf: { ar: "ملف", en: "File" },
  exam: { ar: "امتحان", en: "Exam" },
};

export function LectureRow({ lecture, locale, t }: { lecture: Lecture; locale: Locale; t: Translate }) {
  const title = localized(locale, lecture.titleAr, lecture.titleEn);
  const kind = localized(locale, KIND_LABEL[lecture.kind].ar, KIND_LABEL[lecture.kind].en);
  const Icon = lecture.kind === "pdf" ? FileIcon : lecture.kind === "exam" ? ExamIcon : PlayIcon;

  return (
    <li className="flex items-start gap-3 border-t border-line py-3 first:border-t-0">
      <Icon className="mt-1.5 shrink-0 text-ink-soft" />
      <div className="min-w-0 flex-1">
        <p className="text-[15px] leading-relaxed">{title}</p>
        <p className="mt-0.5 flex flex-wrap gap-x-3 text-[12.5px] text-ink-soft">
          <span>{kind}</span>
          <span className="num">{formatDuration(lecture.durationMinutes, locale)}</span>
        </p>
      </div>
      {lecture.isPreview ? (
        <span className="mt-0.5 shrink-0 rounded-[2px] border border-jade/40 px-2 py-0.5 text-[12px] text-jade">
          {t("course.preview")}
        </span>
      ) : (
        <span className="mt-0.5 flex shrink-0 items-center gap-1.5 text-[12px] text-ink-soft">
          <LockIcon className="size-3.5" />
          {t("course.locked")}
        </span>
      )}
    </li>
  );
}
