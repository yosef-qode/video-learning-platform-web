import { redirect } from "next/navigation";
import { canAccess, requireUser } from "@/lib/auth";
import { listPlans, listStudents, listSubjects } from "@/lib/data";
import { planName } from "@/lib/plans";
import { formatDate } from "@/lib/i18n";
import type { Student, Subject } from "@/lib/data/types";
import { SubscriptionEditor } from "@/components/dashboard/subscription-editor";

export const dynamic = "force-dynamic";

const STATUS_TEXT: Record<string, string> = { active: "ساري", pending: "منتظر", expired: "منتهي" };

function summaryFor(student: Student, subjects: Subject[]): string {
  const subscription = student.subscription;
  if (!subscription) return "مفيش اشتراك مسجّل.";
  const from = formatDate(subscription.startedAt, "ar");
  const to = formatDate(subscription.expiresAt, "ar");
  const subject = subjects.find((item) => item.id === subscription.subjectId)?.nameAr;
  const scope = subscription.planSlug === "subject" && subject ? ` · ${subject}` : "";
  return `${STATUS_TEXT[subscription.status] ?? subscription.status}${scope} · من ${from} إلى ${to}`;
}

export default async function DashboardStudents() {
  const user = await requireUser("/dashboard/students");
  if (!canAccess(user.role, "students")) redirect("/dashboard");
  const [students, plans, subjects] = await Promise.all([listStudents(), listPlans(), listSubjects()]);
  const activeCount = students.filter((student) => student.subscription?.status === "active").length;

  return (
    <div>
      <h1 className="text-2xl font-extrabold">الطلاب</h1>
      <p className="num mt-1 text-[14px] text-ink-soft">
        {students.length} حساب · {activeCount} مشترك
      </p>
      <div className="mt-6 hidden gap-4 border-b border-line pb-2 text-[12.5px] text-ink-soft sm:grid sm:grid-cols-[minmax(0,1fr)_8rem_11rem_5rem]">
        <span className="font-semibold">الطالب</span>
        <span className="font-semibold">الخطة</span>
        <span className="font-semibold">تنتهي في</span>
        <span className="font-semibold">الحالة</span>
      </div>
      <ul>
        {students.map((student) => {
          const subscription = student.subscription;
          const active = subscription?.status === "active";
          return (
            <li key={student.email} className="border-b border-line py-3">
              <div className="grid gap-x-4 gap-y-1 text-[13.5px] sm:grid-cols-[minmax(0,1fr)_8rem_11rem_5rem] sm:items-baseline">
                <div className="min-w-0">
                  <p className="font-semibold">{student.name || "بدون اسم"}</p>
                  <p className="truncate text-[12.5px] text-ink-soft" dir="ltr">
                    {student.email}
                    {student.phone ? ` · ${student.phone}` : ""}
                  </p>
                </div>
                <p className="whitespace-nowrap">
                  {planName(plans, active ? subscription?.planSlug : null)}
                  {active && subscription?.planSlug === "subject" && subscription.subjectId
                    ? ` · ${subjects.find((item) => item.id === subscription.subjectId)?.nameAr ?? ""}`
                    : ""}
                </p>
                <p className="num whitespace-nowrap text-ink-soft">
                  {active && subscription ? formatDate(subscription.expiresAt, "ar") : "—"}
                </p>
                <p className="whitespace-nowrap">
                  {active ? (
                    <span className="text-jade">مفعّل</span>
                  ) : subscription?.status === "expired" ? (
                    <span className="text-ink-soft">منتهي</span>
                  ) : (
                    <span className="text-ink-soft">منتظر</span>
                  )}
                </p>
              </div>
              <div className="mt-1">
                <SubscriptionEditor
                  student={student}
                  plans={plans}
                  subjects={subjects}
                  summary={summaryFor(student, subjects)}
                />
              </div>
            </li>
          );
        })}
      </ul>
      {students.length === 0 ? (
        <p className="mt-6 border-s-2 border-line bg-white px-3 py-2 text-[13.5px] text-ink-soft">
          مفيش حسابات طلبة لسه. أول ما حد يسجّل من الموقع هيظهر هنا.
        </p>
      ) : null}
    </div>
  );
}
