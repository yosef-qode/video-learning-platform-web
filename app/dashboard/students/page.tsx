import { redirect } from "next/navigation";
import { canAccess, requireUser } from "@/lib/auth";
import { listStudents } from "@/lib/data";
import { formatDate } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function DashboardStudents() {
  const user = await requireUser("/dashboard/students");
  if (!canAccess(user.role, "students")) redirect("/dashboard");
  const students = await listStudents();

  return (
    <div>
      <h1 className="text-2xl font-extrabold">الطلاب</h1>
      <p className="num mt-1 text-[14px] text-ink-soft">{students.length} حساب</p>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full border-collapse text-[13.5px]">
          <thead>
            <tr className="border-b border-line text-[12.5px] text-ink-soft">
              <th scope="col" className="py-2 pe-4 text-start font-semibold">الاسم</th>
              <th scope="col" className="py-2 pe-4 text-start font-semibold">الإيميل</th>
              <th scope="col" className="py-2 pe-4 text-start font-semibold">الموبايل</th>
              <th scope="col" className="py-2 pe-4 text-start font-semibold">الخطة</th>
              <th scope="col" className="py-2 pe-4 text-start font-semibold">الحالة</th>
              <th scope="col" className="py-2 text-start font-semibold">تاريخ التسجيل</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id} className="border-b border-line">
                <td className="py-2.5 pe-4 font-semibold">{student.name}</td>
                <td className="py-2.5 pe-4 text-ink-soft" dir="ltr">
                  {student.email}
                </td>
                <td className="num py-2.5 pe-4 text-ink-soft" dir="ltr">
                  {student.phone || "—"}
                </td>
                <td className="py-2.5 pe-4">{student.planSlug === "year" ? "السنة" : student.planSlug === "subject" ? "المادة" : "—"}</td>
                <td className="py-2.5 pe-4">{student.status === "active" ? "مفعّل" : "منتظر"}</td>
                <td className="num py-2.5">{formatDate(student.createdAt, "ar")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
