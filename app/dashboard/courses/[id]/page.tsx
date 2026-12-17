import { notFound, redirect } from "next/navigation";
import { updateCourseAction } from "@/app/dashboard/courses/actions";
import { CourseForm } from "@/components/dashboard/course-form";
import { CourseSections } from "@/components/dashboard/course-sections";
import { Flash } from "@/components/dashboard/flash";
import { canAccess, requireUser } from "@/lib/auth";
import { getAdminCourse, listInstructors, listSubjects } from "@/lib/data";
import type { CourseInput } from "@/lib/data/types";

export const dynamic = "force-dynamic";

export default async function EditCoursePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const user = await requireUser("/dashboard/courses");
  if (!canAccess(user.role, "courses")) redirect("/dashboard");

  const { id } = await params;
  const [course, subjects, instructors, query] = await Promise.all([
    getAdminCourse(id),
    listSubjects(),
    listInstructors(),
    searchParams,
  ]);
  if (!course) notFound();

  const values: CourseInput = {
    titleAr: course.course.titleAr,
    titleEn: course.course.titleEn,
    subjectId: course.course.subjectId,
    instructorId: course.course.instructorId,
    year: course.course.year,
    levelAr: course.course.levelAr,
    levelEn: course.course.levelEn,
    summaryAr: course.course.summaryAr,
    summaryEn: course.course.summaryEn,
    descriptionAr: course.course.descriptionAr,
    descriptionEn: course.course.descriptionEn,
    priceEgp: course.course.priceEgp,
    isFree: course.course.isFree,
    isPublished: course.course.isPublished ?? true,
  };

  return (
    <div>
      <h1 className="text-2xl font-extrabold">{course.course.titleAr}</h1>
      <p className="mt-1 text-[14px] text-ink-soft">
        {course.sections.length} قسم · {course.lectureCount} محاضرة ·{" "}
        {course.course.isPublished === false ? "مسودة، مش ظاهر على الموقع" : "ظاهر على الموقع"}
      </p>
      <Flash saved={query.saved === "1"} error={query.error} />

      <CourseForm
        action={updateCourseAction}
        subjects={subjects}
        instructors={instructors}
        values={values}
        courseId={course.course.id}
        slug={course.course.slug}
        submitLabel="حفظ الكورس"
      />

      <CourseSections course={course} />
    </div>
  );
}
