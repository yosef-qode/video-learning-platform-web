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

export default async function DashboardSubscriptions() {
  const user = await requireUser("/dashboard/subscriptions");
  if (!canAccess(user.role, "subscriptions")) redirect("/dashboard");
  const [students, plans, subjects] = await Promise.all([listStudents(), listPlans(), listSubjects()]);
  const withSubscription = students.filter((student) => student.subscription);
  const activeCount = students.filter((student) => student.subscription?.status === "active").length;

  return (
    <div>
      <h1 className="text-2xl font-extrabold">الاشتراكات</h1>
      <p className="num mt-1 text-[14px] text-ink-soft">
        {withSubscription.length} اشتراك من {students.length} حساب · {activeCount} ساري
      </p>
      <div className="mt-6 hidden gap-4 border-b border-line pb-2 text-[12.5px] text-ink-soft sm:grid sm:grid-cols-[minmax(0,1fr)_8rem_10rem_10rem_5rem]">
        <span className="font-semibold">الطالب</span>
        <span className="font-semibold">الخطة</span>
        <span className="font-semibold">البداية</span>
        <span className="font-semibold">النهاية</span>
        <span className="font-semibold">الحالة</span>
      </div>
      <ul>
        {students.map((student) => {
          const subscription = student.subscription;
          return (
            <li key={student.email} className="border-b border-line py-3">
              <div className="grid gap-x-4 gap-y-1 text-[13.5px] sm:grid-cols-[minmax(0,1fr)_8rem_10rem_10rem_5rem] sm:items-baseline">
                <div className="min-w-0">
                  <p className="font-semibold">{student.name || "بدون اسم"}</p>
                  <p className="truncate text-[12.5px] text-ink-soft" dir="ltr">
                    {student.email}
                  </p>
                </div>
                <p className="whitespace-nowrap">
                  {planName(plans, subscription?.planSlug)}
                  {subscription?.planSlug === "subject" && subscription.subjectId
                    ? ` · ${subjects.find((item) => item.id === subscription.subjectId)?.nameAr ?? ""}`
                    : ""}
                </p>
                <p className="num whitespace-nowrap text-ink-soft">
                  {subscription ? formatDate(subscription.startedAt, "ar") : "—"}
                </p>
                <p className="num whitespace-nowrap text-ink-soft">
                  {subscription ? formatDate(subscription.expiresAt, "ar") : "—"}
                </p>
                <p className="whitespace-nowrap">
                  {subscription ? (
                    <span className={subscription.status === "active" ? "text-jade" : "text-ink-soft"}>
                      {STATUS_TEXT[subscription.status] ?? subscription.status}
                    </span>
                  ) : (
                    <span className="text-ink-soft">بدون اشتراك</span>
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
    </div>
  );
}
