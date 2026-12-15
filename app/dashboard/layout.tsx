import Link from "next/link";
import { redirect } from "next/navigation";
import { signOutAction } from "@/app/auth-actions";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { dashboardSectionsFor, requireUser, ROLE_LABELS, type DashboardSection } from "@/lib/auth";
import { dataSource } from "@/lib/data";

const SECTION_LABELS: Record<DashboardSection, string> = {
  overview: "نظرة عامة",
  texts: "نصوص الموقع",
  courses: "الكورسات",
  plans: "الخطط",
  students: "الطلاب",
  subscriptions: "الاشتراكات",
  messages: "الرسائل",
  team: "الفريق",
};

const SECTION_PATHS: Record<DashboardSection, string> = {
  overview: "/dashboard",
  texts: "/dashboard/texts",
  courses: "/dashboard/courses",
  plans: "/dashboard/plans",
  students: "/dashboard/students",
  subscriptions: "/dashboard/subscriptions",
  messages: "/dashboard/messages",
  team: "/dashboard/team",
};

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/dashboard");
  if (user.role === "student") redirect("/");

  const items = dashboardSectionsFor(user.role).map((section) => ({
    href: SECTION_PATHS[section],
    label: SECTION_LABELS[section],
  }));

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-line bg-white">
        <div className="wrap flex flex-wrap items-center gap-4 py-3">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="text-[18px] font-extrabold leading-none">مِنهاج</span>
            <span className="text-[11px] font-semibold text-ink-soft">لوحة التحكم</span>
          </Link>
          <div className="ms-auto flex flex-wrap items-center gap-3 text-[13px] text-ink-soft">
            <span
              className={`rounded-[2px] px-2 py-0.5 text-[12px] ${
                dataSource === "supabase" ? "bg-[#e8f1ee] text-jade" : "bg-[#f6efd8] text-gold-deep"
              }`}
            >
              {dataSource === "supabase" ? "Supabase" : "بيانات محلية تجريبية"}
            </span>
            <span className="text-ink">
              {user.name} · {ROLE_LABELS[user.role].ar}
            </span>
            <Link href="/" className="link">
              الموقع
            </Link>
            <form action={signOutAction}>
              <button type="submit" className="link">
                خروج
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="wrap flex flex-col gap-8 py-8 md:flex-row">
        <aside className="md:w-52 md:shrink-0">
          <DashboardNav items={items} />
        </aside>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
