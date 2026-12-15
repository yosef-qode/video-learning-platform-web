import Link from "next/link";
import { canAccess, requireUser } from "@/lib/auth";
import {
  dataSource,
  listCourseSummaries,
  listMessages,
  listPlans,
  listStudents,
  listSubscriptions,
  listSubjects,
} from "@/lib/data";
import { formatDate } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function DashboardOverview() {
  const user = await requireUser("/dashboard");
  const [summaries, subjects, plans, students, subscriptions, messages] = await Promise.all([
    listCourseSummaries(),
    listSubjects(),
    listPlans(),
    canAccess(user.role, "students") ? listStudents() : Promise.resolve([]),
    canAccess(user.role, "subscriptions") ? listSubscriptions() : Promise.resolve([]),
    canAccess(user.role, "messages") ? listMessages() : Promise.resolve([]),
  ]);

  const lectureTotal = summaries.reduce((total, item) => total + item.lectureCount, 0);
  const newMessages = messages.filter((message) => message.status === "new").length;
  const counts = [
    { label: "كورسات", value: summaries.length, href: "/dashboard/courses" as string | null },
    { label: "مواد", value: subjects.length, href: null },
    { label: "محاضرات", value: lectureTotal, href: null },
    { label: "خطط", value: plans.length, href: canAccess(user.role, "plans") ? "/dashboard/plans" : null },
    { label: "طلاب", value: students.length, href: canAccess(user.role, "students") ? "/dashboard/students" : null },
    {
      label: "اشتراكات",
      value: subscriptions.length,
      href: canAccess(user.role, "subscriptions") ? "/dashboard/subscriptions" : null,
    },
    {
      label: "رسائل جديدة",
      value: newMessages,
      href: canAccess(user.role, "messages") ? "/dashboard/messages" : null,
    },
  ].filter((item) => canAccess(user.role, "courses") || item.label === "محاضرات" || item.href !== null);

  return (
    <div>
      <h1 className="text-2xl font-extrabold">نظرة عامة</h1>
      <p className="mt-1 text-[14px] text-ink-soft">
        {dataSource === "supabase"
          ? "البيانات مقروءة من مشروع Supabase."
          : "البيانات من ملف محلي (.data/store.json) لأن Supabase غير مضبوط بعد."}
      </p>

      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-line py-5 sm:grid-cols-4">
        {counts.map((item) => (
          <div key={item.label}>
            <dt className="text-[12.5px] text-ink-soft">{item.label}</dt>
            <dd className="num text-[22px] font-bold leading-tight">
              {item.href ? (
                <Link className="link decoration-transparent hover:decoration-current" href={item.href}>
                  {item.value}
                </Link>
              ) : (
                item.value
              )}
            </dd>
          </div>
        ))}
      </dl>

      {canAccess(user.role, "messages") ? (
        <section className="mt-8">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-lg font-bold">آخر الرسائل</h2>
            <Link href="/dashboard/messages" className="link text-[13px] font-semibold">
              كل الرسائل
            </Link>
          </div>
          {messages.length === 0 ? (
            <p className="mt-3 text-[14px] text-ink-soft">لا توجد رسائل بعد.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {messages.slice(0, 4).map((message) => (
                <li key={message.id} className="py-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-[14.5px] font-semibold">{message.name}</p>
                    <p className="num text-[12.5px] text-ink-soft">{formatDate(message.createdAt, "ar")}</p>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[13.5px] leading-relaxed text-ink-soft">{message.body}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {canAccess(user.role, "texts") ? (
        <section className="mt-8 border-t border-line pt-6">
          <h2 className="text-lg font-bold">تعديل نصوص الموقع</h2>
          <p className="mt-1 max-w-xl text-[14px] leading-relaxed text-ink-soft">
            كل نص في الصفحات العامة (العناوين، الأزرار، التذييل، بيانات التواصل) بيتعدل من هنا، والتغيير يظهر على
            الموقع بعد الحفظ.
          </p>
          <Link className="btn btn-secondary btn-sm mt-4" href="/dashboard/texts">
            افتح محرر النصوص
          </Link>
        </section>
      ) : null}
    </div>
  );
}
