import { redirect } from "next/navigation";
import { canAccess, requireUser, ROLE_LABELS, SECTION_ACCESS } from "@/lib/auth";

export const dynamic = "force-dynamic";

const SECTION_NAMES: Record<string, string> = {
  overview: "نظرة عامة",
  texts: "نصوص الموقع",
  courses: "الكورسات",
  plans: "الخطط",
  students: "الطلاب",
  subscriptions: "الاشتراكات",
  messages: "الرسائل",
  team: "الفريق",
};

export default async function DashboardTeam() {
  const user = await requireUser("/dashboard/team");
  if (!canAccess(user.role, "team")) redirect("/dashboard");

  const roles: Array<"owner" | "assistant" | "support"> = ["owner", "assistant", "support"];

  return (
    <div>
      <h1 className="text-2xl font-extrabold">الفريق والصلاحيات</h1>
      <p className="mt-1 max-w-xl text-[14px] leading-relaxed text-ink-soft">
        الصلاحيات مربوطة بالدور في قاعدة البيانات. إضافة أعضاء الفريق ودعوتهم بالإيميل في المرحلة الجاية.
      </p>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full border-collapse text-[13.5px]">
          <thead>
            <tr className="border-b border-line text-[12.5px] text-ink-soft">
              <th scope="col" className="py-2 pe-4 text-start font-semibold">القسم</th>
              {roles.map((role) => (
                <th key={role} scope="col" className="py-2 pe-4 text-start font-semibold">
                  {ROLE_LABELS[role].ar}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.keys(SECTION_ACCESS).map((section) => (
              <tr key={section} className="border-b border-line">
                <td className="py-2.5 pe-4 font-semibold">{SECTION_NAMES[section]}</td>
                {roles.map((role) => (
                  <td key={role} className="py-2.5 pe-4">
                    {SECTION_ACCESS[section as keyof typeof SECTION_ACCESS].includes(role) ? "نعم" : "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
