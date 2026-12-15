import { redirect } from "next/navigation";
import { canAccess, requireUser } from "@/lib/auth";
import { listCourseSummaries } from "@/lib/data";
import { formatDate, formatDuration, formatPrice, localized } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function DashboardCourses() {
  const user = await requireUser("/dashboard/courses");
  if (!canAccess(user.role, "courses")) redirect("/dashboard");
  const summaries = await listCourseSummaries();

  return (
    <div>
      <h1 className="text-2xl font-extrabold">الكورسات</h1>
      <p className="mt-1 text-[14px] text-ink-soft">
        {summaries.length} كورس. التحرير الكامل (إضافة قسم أو محاضرة) في المرحلة الجاية.
      </p>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full border-collapse text-[13.5px]">
          <thead>
            <tr className="border-b border-line text-start text-[12.5px] text-ink-soft">
              <th scope="col" className="py-2 pe-4 text-start font-semibold">الكورس</th>
              <th scope="col" className="py-2 pe-4 text-start font-semibold">المادة</th>
              <th scope="col" className="py-2 pe-4 text-start font-semibold">السنة</th>
              <th scope="col" className="py-2 pe-4 text-start font-semibold">محاضرات</th>
              <th scope="col" className="py-2 pe-4 text-start font-semibold">المدة</th>
              <th scope="col" className="py-2 pe-4 text-start font-semibold">السعر</th>
              <th scope="col" className="py-2 text-start font-semibold">آخر تحديث</th>
            </tr>
          </thead>
          <tbody>
            {summaries.map((item) => (
              <tr key={item.course.id} className="border-b border-line align-top">
                <td className="py-2.5 pe-4">
                  <span className="font-semibold">{localized("ar", item.course.titleAr, item.course.titleEn)}</span>
                  <span className="block text-[12px] text-ink-soft" dir="ltr">
                    /{item.course.slug}
                  </span>
                </td>
                <td className="py-2.5 pe-4">{localized("ar", item.subject.nameAr, item.subject.nameEn)}</td>
                <td className="num py-2.5 pe-4">{item.course.year}</td>
                <td className="num py-2.5 pe-4">{item.lectureCount}</td>
                <td className="num py-2.5 pe-4">{formatDuration(item.totalMinutes, "ar")}</td>
                <td className="num py-2.5 pe-4">
                  {item.course.isFree ? "مجاني" : formatPrice(item.course.priceEgp, "ar")}
                </td>
                <td className="num py-2.5">{formatDate(item.course.updatedAt, "ar")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
