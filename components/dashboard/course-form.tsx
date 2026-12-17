import Link from "next/link";
import type { CourseInput, Instructor, Subject } from "@/lib/data/types";

type Props = {
  action: (formData: FormData) => Promise<void>;
  subjects: Subject[];
  instructors: Instructor[];
  values: CourseInput;
  courseId?: string;
  slug?: string;
  submitLabel: string;
};

function TextField({
  name,
  label,
  defaultValue,
  type = "text",
  dir,
  lang,
  required,
  min,
  max,
  step,
}: {
  name: string;
  label: string;
  defaultValue: string;
  type?: string;
  dir?: "ltr" | "rtl";
  lang?: string;
  required?: boolean;
  min?: number;
  max?: number;
  step?: string;
}) {
  return (
    <div>
      <label className="field-label" htmlFor={name}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        dir={dir}
        lang={lang}
        required={required}
        min={min}
        max={max}
        step={step}
        className="field-input"
      />
    </div>
  );
}

function TextArea({
  name,
  label,
  defaultValue,
  rows,
  dir,
  lang,
}: {
  name: string;
  label: string;
  defaultValue: string;
  rows: number;
  dir?: "ltr" | "rtl";
  lang?: string;
}) {
  return (
    <div>
      <label className="field-label" htmlFor={name}>
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        rows={rows}
        defaultValue={defaultValue}
        dir={dir}
        lang={lang}
        className="field-input resize-y"
      />
    </div>
  );
}

export function CourseForm({ action, subjects, instructors, values, courseId, slug, submitLabel }: Props) {
  return (
    <form action={action} className="mt-6 space-y-8">
      {courseId ? <input type="hidden" name="id" value={courseId} /> : null}

      <fieldset className="space-y-4">
        <legend className="text-[15px] font-bold">البيانات الأساسية</legend>
        <div className="grid gap-4 md:grid-cols-2">
          <TextField name="titleAr" label="العنوان بالعربي" defaultValue={values.titleAr} required lang="ar" />
          <TextField name="titleEn" label="العنوان بالإنجليزي" defaultValue={values.titleEn} required dir="ltr" lang="en" />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="field-label" htmlFor="subjectId">
              المادة
            </label>
            <select id="subjectId" name="subjectId" defaultValue={values.subjectId} required className="field-input">
              <option value="">اختر المادة</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.nameAr} · سنة {subject.year}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="instructorId">
              المدرّس
            </label>
            <select id="instructorId" name="instructorId" defaultValue={values.instructorId} required className="field-input">
              <option value="">اختر المدرّس</option>
              {instructors.map((instructor) => (
                <option key={instructor.id} value={instructor.id}>
                  {instructor.nameAr}
                </option>
              ))}
            </select>
          </div>
          <TextField name="year" label="السنة الدراسية" defaultValue={String(values.year)} type="number" min={1} max={7} />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <TextField
            name="priceEgp"
            label="السعر بالجنيه"
            defaultValue={String(values.priceEgp)}
            type="number"
            min={0}
            step="0.01"
          />
          <TextField name="levelAr" label="المستوى بالعربي" defaultValue={values.levelAr} />
          <TextField name="levelEn" label="المستوى بالإنجليزي" defaultValue={values.levelEn} dir="ltr" lang="en" />
        </div>
        <div className="flex flex-wrap gap-6 pt-1">
          <label className="flex items-center gap-2 text-[14px]">
            <input type="checkbox" name="isFree" defaultChecked={values.isFree} className="size-4 accent-ink" />
            كورس مجاني
          </label>
          <label className="flex items-center gap-2 text-[14px]">
            <input type="checkbox" name="isPublished" defaultChecked={values.isPublished} className="size-4 accent-ink" />
            ظاهر على الموقع
          </label>
        </div>
      </fieldset>

      <fieldset className="space-y-4 border-t border-line pt-6">
        <legend className="text-[15px] font-bold">الوصف</legend>
        <div className="grid gap-4 md:grid-cols-2">
          <TextArea name="summaryAr" label="ملخص قصير بالعربي" defaultValue={values.summaryAr} rows={2} lang="ar" />
          <TextArea name="summaryEn" label="ملخص قصير بالإنجليزي" defaultValue={values.summaryEn} rows={2} dir="ltr" lang="en" />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <TextArea name="descriptionAr" label="الوصف الكامل بالعربي" defaultValue={values.descriptionAr} rows={5} lang="ar" />
          <TextArea
            name="descriptionEn"
            label="الوصف الكامل بالإنجليزي"
            defaultValue={values.descriptionEn}
            rows={5}
            dir="ltr"
            lang="en"
          />
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-4 border-t border-line pt-6">
        <button type="submit" className="btn btn-primary">
          {submitLabel}
        </button>
        <Link href="/dashboard/courses" className="link text-[13.5px] text-ink-soft">
          رجوع للكورسات
        </Link>
        {slug ? (
          <span className="num text-[12.5px] text-ink-soft" dir="ltr">
            /{slug}
          </span>
        ) : null}
      </div>
    </form>
  );
}
