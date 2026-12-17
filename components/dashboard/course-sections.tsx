import {
  createLectureAction,
  createSectionAction,
  moveLectureAction,
  moveSectionAction,
  removeLectureFileAction,
  updateLectureAction,
  updateSectionAction,
  uploadLectureFileAction,
} from "@/app/dashboard/courses/actions";
import type { CourseWithDetails } from "@/lib/data/types";

const KINDS = [
  { value: "video", label: "فيديو" },
  { value: "pdf", label: "ملف PDF" },
  { value: "exam", label: "امتحان" },
];

function fileSize(bytes: number | null | undefined): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} بايت`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} ك.ب`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} م.ب`;
}

function MoveForm({
  action,
  courseId,
  sectionId,
  id,
  direction,
  label,
}: {
  action: (formData: FormData) => Promise<void>;
  courseId: string;
  sectionId?: string;
  id: string;
  direction: "-1" | "1";
  label: string;
}) {
  return (
    <form action={action}>
      <input type="hidden" name="courseId" value={courseId} />
      {sectionId ? <input type="hidden" name="sectionId" value={sectionId} /> : null}
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="direction" value={direction} />
      <button type="submit" className="btn btn-quiet btn-sm">
        {label}
      </button>
    </form>
  );
}

export function CourseSections({ course }: { course: CourseWithDetails }) {
  const courseId = course.course.id;
  return (
    <section id="sections" className="mt-10">
      <h2 className="text-lg font-bold">الأقسام والمحاضرات</h2>
      <p className="mt-1 max-w-2xl text-[14px] leading-relaxed text-ink-soft">
        ترتيب الأقسام والمحاضرات هو اللي الطالب بيشوفه. ملف المحاضرة (PDF) بيترفع هنا على تخزين خاص، والطالب
        بيفتحه من تطبيق الموبايل بلينك موقّع قصير الأجل. مفيش أي رابط عام للملف.
      </p>

      {course.sections.length === 0 ? (
        <p className="mt-4 border-t border-line pt-4 text-[14px] text-ink-soft">لا يوجد أقسام بعد.</p>
      ) : (
        <ul className="mt-4 border-t border-line">
          {course.sections.map((section) => (
            <li key={section.id} className="border-b border-line py-5">
              <form action={updateSectionAction} className="grid gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-center">
                <input type="hidden" name="courseId" value={courseId} />
                <input type="hidden" name="id" value={section.id} />
                <input
                  name="titleAr"
                  defaultValue={section.titleAr}
                  aria-label="عنوان القسم بالعربي"
                  className="field-input font-semibold"
                  required
                />
                <input
                  name="titleEn"
                  defaultValue={section.titleEn}
                  aria-label="Section title in English"
                  dir="ltr"
                  className="field-input"
                />
                <div className="flex flex-wrap gap-2">
                  <button type="submit" className="btn btn-quiet btn-sm">
                    حفظ
                  </button>
                </div>
              </form>

              <div className="mt-2 flex flex-wrap gap-2">
                <MoveForm action={moveSectionAction} courseId={courseId} id={section.id} direction="-1" label="لأعلى" />
                <MoveForm action={moveSectionAction} courseId={courseId} id={section.id} direction="1" label="لأسفل" />
              </div>

              <ul className="mt-3 space-y-2">
                {section.lectures.map((lecture) => (
                  <li key={lecture.id} className="border border-line bg-white p-3">
                    <form action={updateLectureAction} className="space-y-2">
                      <input type="hidden" name="courseId" value={courseId} />
                      <input type="hidden" name="sectionId" value={section.id} />
                      <input type="hidden" name="id" value={lecture.id} />
                      <div className="grid gap-2 md:grid-cols-2">
                        <input
                          name="titleAr"
                          defaultValue={lecture.titleAr}
                          aria-label="عنوان المحاضرة بالعربي"
                          className="field-input"
                          required
                        />
                        <input
                          name="titleEn"
                          defaultValue={lecture.titleEn}
                          aria-label="Lecture title in English"
                          dir="ltr"
                          className="field-input"
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <select name="kind" defaultValue={lecture.kind} aria-label="نوع المحاضرة" className="field-input w-auto">
                          {KINDS.map((kind) => (
                            <option key={kind.value} value={kind.value}>
                              {kind.label}
                            </option>
                          ))}
                        </select>
                        <label className="flex items-center gap-2 text-[13px] text-ink-soft">
                          المدة (دقيقة)
                          <input
                            name="durationMinutes"
                            type="number"
                            min={0}
                            defaultValue={lecture.durationMinutes}
                            className="field-input num w-24"
                          />
                        </label>
                        <label className="flex items-center gap-2 text-[13px]">
                          <input type="checkbox" name="isPreview" defaultChecked={lecture.isPreview} className="size-4 accent-ink" />
                          معاينة مجانية
                        </label>
                        <input type="hidden" name="storagePath" value={lecture.storagePath ?? ""} />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button type="submit" className="btn btn-quiet btn-sm">
                          حفظ
                        </button>
                      </div>
                    </form>

                    <div className="mt-2 border-t border-line pt-2">
                      <p className="text-[12.5px] text-ink-soft">
                        {lecture.storagePath ? (
                          <>
                            الملف: <span className="font-semibold text-ink">{lecture.fileName ?? "بدون اسم"}</span>
                            {lecture.fileSize ? <span className="num"> · {fileSize(lecture.fileSize)}</span> : null}
                          </>
                        ) : (
                          "مفيش ملف مرفوع على المحاضرة دي."
                        )}
                      </p>
                      <div className="mt-2 flex flex-wrap items-end gap-2">
                        <form action={uploadLectureFileAction} className="flex flex-wrap items-end gap-2">
                          <input type="hidden" name="courseId" value={courseId} />
                          <input type="hidden" name="lectureId" value={lecture.id} />
                          <label className="text-[12.5px] text-ink-soft">
                            {lecture.storagePath ? "استبدال الملف" : "رفع ملف PDF"}
                            <input
                              type="file"
                              name="file"
                              accept="application/pdf,.pdf"
                              required
                              className="mt-1 block text-[12.5px]"
                            />
                          </label>
                          <button type="submit" className="btn btn-quiet btn-sm">
                            رفع
                          </button>
                        </form>
                        {lecture.storagePath ? (
                          <form action={removeLectureFileAction}>
                            <input type="hidden" name="courseId" value={courseId} />
                            <input type="hidden" name="lectureId" value={lecture.id} />
                            <button type="submit" className="btn btn-quiet btn-sm text-[#8a2b18]">
                              إزالة الملف
                            </button>
                          </form>
                        ) : null}
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-2">
                      <MoveForm
                        action={moveLectureAction}
                        courseId={courseId}
                        sectionId={section.id}
                        id={lecture.id}
                        direction="-1"
                        label="لأعلى"
                      />
                      <MoveForm
                        action={moveLectureAction}
                        courseId={courseId}
                        sectionId={section.id}
                        id={lecture.id}
                        direction="1"
                        label="لأسفل"
                      />
                    </div>
                  </li>
                ))}
              </ul>

              <details className="mt-3">
                <summary className="cursor-pointer text-[13.5px] font-semibold text-ink-soft">إضافة محاضرة للقسم</summary>
                <form action={createLectureAction} className="mt-3 space-y-2 border-s-2 border-line ps-3">
                  <input type="hidden" name="courseId" value={courseId} />
                  <input type="hidden" name="sectionId" value={section.id} />
                  <div className="grid gap-2 md:grid-cols-2">
                    <input name="titleAr" placeholder="عنوان المحاضرة بالعربي" aria-label="عنوان المحاضرة بالعربي" className="field-input" required />
                    <input
                      name="titleEn"
                      placeholder="Lecture title in English"
                      aria-label="Lecture title in English"
                      dir="ltr"
                      className="field-input"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <select name="kind" defaultValue="video" aria-label="نوع المحاضرة" className="field-input w-auto">
                      {KINDS.map((kind) => (
                        <option key={kind.value} value={kind.value}>
                          {kind.label}
                        </option>
                      ))}
                    </select>
                    <label className="flex items-center gap-2 text-[13px] text-ink-soft">
                      المدة (دقيقة)
                      <input name="durationMinutes" type="number" min={0} defaultValue={0} className="field-input num w-24" />
                    </label>
                    <label className="flex items-center gap-2 text-[13px]">
                      <input type="checkbox" name="isPreview" className="size-4 accent-ink" />
                      معاينة مجانية
                    </label>
                    <button type="submit" className="btn btn-secondary btn-sm">
                      إضافة محاضرة
                    </button>
                  </div>
                </form>
              </details>
            </li>
          ))}
        </ul>
      )}

      <form action={createSectionAction} className="mt-6 grid gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end">
        <input type="hidden" name="courseId" value={courseId} />
        <div>
          <label className="field-label" htmlFor="new-section-ar">
            قسم جديد: العنوان بالعربي
          </label>
          <input id="new-section-ar" name="titleAr" className="field-input" required />
        </div>
        <div>
          <label className="field-label" htmlFor="new-section-en">
            العنوان بالإنجليزي
          </label>
          <input id="new-section-en" name="titleEn" dir="ltr" className="field-input" />
        </div>
        <button type="submit" className="btn btn-secondary">
          إضافة قسم
        </button>
      </form>
    </section>
  );
}
