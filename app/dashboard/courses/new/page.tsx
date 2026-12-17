import { redirect } from "next/navigation";
import { createCourseAction } from "@/app/dashboard/courses/actions";
import { CourseForm } from "@/components/dashboard/course-form";
import { Flash } from "@/components/dashboard/flash";
import { canAccess, requireUser } from "@/lib/auth";
import { listInstructors, listSubjects } from "@/lib/data";
import type { CourseInput } from "@/lib/data/types";

export const dynamic = "force-dynamic";

const EMPTY: CourseInput = {
  titleAr: "",
  titleEn: "",
  subjectId: "",
  instructorId: "",
  year: 1,
  levelAr: "",
  levelEn: "",
  summaryAr: "",
  summaryEn: "",
  descriptionAr: "",
  descriptionEn: "",
  priceEgp: 0,
  isFree: false,
  isPublished: true,
};

export default async function NewCoursePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireUser("/dashboard/courses/new");
  if (!canAccess(user.role, "courses")) redirect("/dashboard");
  const [subjects, instructors, params] = await Promise.all([listSubjects(), listInstructors(), searchParams]);

  return (
    <div>
      <h1 className="text-2xl font-extrabold">كورس جديد</h1>
      <p className="mt-1 max-w-2xl text-[14px] leading-relaxed text-ink-soft">
        اكتب العنوان بالعربي والإنجليزي، واختار المادة والمدرّس. المسار (slug) بيتعمل من العنوان الإنجليزي لوحده.
        بعد الحفظ تقدر تضيف الأقسام والمحاضرات.
      </p>
      <Flash error={params.error} />
      <CourseForm
        action={createCourseAction}
        subjects={subjects}
        instructors={instructors}
        values={EMPTY}
        submitLabel="إنشاء الكورس"
      />
    </div>
  );
}
