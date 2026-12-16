import { redirect } from "next/navigation";
import { TeamMemberRow } from "@/components/dashboard/team-member-row";
import { canAccess, requireUser, SECTION_ACCESS } from "@/lib/auth";
import { listTeamMembers } from "@/lib/data";
import type { TeamMember } from "@/lib/data/types";
import { ROLE_LABELS } from "@/lib/roles";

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

const MATRIX_ROLES: Array<"owner" | "assistant" | "support"> = ["owner", "assistant", "support"];

export default async function DashboardTeam() {
  const user = await requireUser("/dashboard/team");
  if (!canAccess(user.role, "team")) redirect("/dashboard");

  let members: TeamMember[] = [];
  let loadFailed = false;
  try {
    members = await listTeamMembers();
  } catch {
    loadFailed = true;
  }
  const missingEmail = members.some((member) => !member.email);

  return (
    <div>
      <h1 className="text-2xl font-extrabold">الفريق والصلاحيات</h1>
      <p className="mt-1 max-w-2xl text-[14px] leading-relaxed text-ink-soft">
        الدور هنا بيتحفظ في قاعدة البيانات على طول، وبيحدد الأقسام اللي العضو بيشوفها في اللوحة. تغيير الأدوار
        لصاحب المنصة بس.
      </p>

      <section className="mt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold">الأعضاء</h2>
          <span className="num text-[13px] text-ink-soft">{members.length} عضو</span>
        </div>

        {loadFailed ? (
          <p className="mt-3 border-s-2 border-[#a3341f] bg-[#fdf3f0] px-3 py-2 text-[13.5px] text-[#8a2b18]">
            تعذّر تحميل الأعضاء من قاعدة البيانات. جرّب تحديث الصفحة.
          </p>
        ) : members.length === 0 ? (
          <p className="mt-3 text-[14px] text-ink-soft">لا يوجد أعضاء بعد.</p>
        ) : (
          <ul className="mt-3 border-t border-line">
            {members.map((member) => (
              <TeamMemberRow key={member.id} member={member} isSelf={member.id === user.id} />
            ))}
          </ul>
        )}

        <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">
          أي حد بيعمل حساب بيبدأ «طالب»، وبعدها ترفعه من هنا. دعوة الأعضاء بالإيميل لسه مش موجودة.
        </p>
        {missingEmail ? (
          <p className="mt-1 text-[13px] leading-relaxed text-gold-deep">
            الإيميل مش ظاهر لبعض الأعضاء لحد ما يتشغّل تحديث قاعدة البيانات (0002_team_roles.sql).
          </p>
        ) : null}
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-bold">الصلاحيات حسب الدور</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-[13.5px]">
            <thead>
              <tr className="border-b border-line text-[12.5px] text-ink-soft">
                <th scope="col" className="py-2 pe-4 text-start font-semibold">القسم</th>
                {MATRIX_ROLES.map((role) => (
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
                  {MATRIX_ROLES.map((role) => (
                    <td key={role} className="py-2.5 pe-4">
                      {SECTION_ACCESS[section as keyof typeof SECTION_ACCESS].includes(role) ? "نعم" : "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
