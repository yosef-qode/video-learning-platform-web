import Link from "next/link";
import { redirect } from "next/navigation";
import { canAccess, requireUser } from "@/lib/auth";
import { listAdminCourses } from "@/lib/data";
import { formatDate, formatPrice, localized } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function DashboardCourses() {
  const user = await requireUser("/dashboard/courses");
  if (!canAccess(user.role, "courses")) redirect("/dashboard");
  const courses = await listAdminCourses();
  const drafts = courses.filter((item) => item.course.isPublished === false).length;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">الكورسات</h1>
        <Link href="/dashboard/courses/new" className="btn btn-primary btn-sm">
          كورس جديد
        </Link>
      </div>
      <p className="mt-1 text-[14px] text-ink-soft">
        <span className="num">{courses.length}</span> كورس، منهم <span className="num">{drafts}</span> مسودة. الكورس
        اللي مش «ظاهر على الموقع» مش بيبان للطلاب.
      </p>

      {courses.length === 0 ? (
        <p className="mt-6 border-t border-line pt-6 text-[14px] text-ink-soft">لا يوجد كورسات بعد.</p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full border-collapse text-[13.5px]">
            <thead>
              <tr className="border-b border-line text-[12.5px] text-ink-soft">
                <th scope="col" className="py-2 pe-4 text-start font-semibold">الكورس</th>
                <th scope="col" className="py-2 pe-4 text-start font-semibold">المادة</th>
                <th scope="col" className="py-2 pe-4 text-start font-semibold">السنة</th>
                <th scope="col" className="py-2 pe-4 text-start font-semibold">الحالة</th>
                <th scope="col" className="py-2 pe-4 text-start font-semibold">محاضرات</th>
                <th scope="col" className="py-2 pe-4 text-start font-semibold">السعر</th>
                <th scope="col" className="py-2 pe-4 text-start font-semibold">آخر تحديث</th>
                <th scope="col" className="py-2 text-start font-semibold">تعديل</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((item) => (
                <tr key={item.course.id} className="border-b border-line align-top">
                  <td className="py-2.5 pe-4">
                    <span className="font-semibold">{localized("ar", item.course.titleAr, item.course.titleEn)}</span>
                    <span className="block text-[12px] text-ink-soft" dir="ltr">
                      /{item.course.slug}
                    </span>
                  </td>
                  <td className="py-2.5 pe-4">{localized("ar", item.subject.nameAr, item.subject.nameEn)}</td>
                  <td className="num py-2.5 pe-4">{item.course.year}</td>
                  <td className="py-2.5 pe-4">
                    {item.course.isPublished === false ? (
                      <span className="text-gold-deep">مسودة</span>
                    ) : (
                      <span className="text-jade">ظاهر</span>
                    )}
                  </td>
                  <td className="num py-2.5 pe-4">{item.lectureCount}</td>
                  <td className="num py-2.5 pe-4">
                    {item.course.isFree ? "مجاني" : formatPrice(item.course.priceEgp, "ar")}
                  </td>
                  <td className="num py-2.5 pe-4">{formatDate(item.course.updatedAt, "ar")}</td>
                  <td className="py-2.5">
                    <Link href={`/dashboard/courses/${item.course.id}`} className="link text-[13px] font-semibold">
                      تعديل
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
