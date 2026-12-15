import { redirect } from "next/navigation";
import { canAccess, requireUser } from "@/lib/auth";
import { listSubscriptions } from "@/lib/data";
import { formatDate } from "@/lib/i18n";

export const dynamic = "force-dynamic";

const STATUS: Record<string, string> = { active: "ساري", pending: "منتظر", expired: "منتهي" };

export default async function DashboardSubscriptions() {
  const user = await requireUser("/dashboard/subscriptions");
  if (!canAccess(user.role, "subscriptions")) redirect("/dashboard");
  const subscriptions = await listSubscriptions();

  return (
    <div>
      <h1 className="text-2xl font-extrabold">الاشتراكات</h1>
      <p className="num mt-1 text-[14px] text-ink-soft">{subscriptions.length} اشتراك</p>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full border-collapse text-[13.5px]">
          <thead>
            <tr className="border-b border-line text-[12.5px] text-ink-soft">
              <th scope="col" className="py-2 pe-4 text-start font-semibold">الطالب</th>
              <th scope="col" className="py-2 pe-4 text-start font-semibold">الخطة</th>
              <th scope="col" className="py-2 pe-4 text-start font-semibold">البداية</th>
              <th scope="col" className="py-2 pe-4 text-start font-semibold">النهاية</th>
              <th scope="col" className="py-2 text-start font-semibold">الحالة</th>
            </tr>
          </thead>
          <tbody>
            {subscriptions.map((subscription) => (
              <tr key={subscription.id} className="border-b border-line">
                <td className="py-2.5 pe-4" dir="ltr">
                  {subscription.studentEmail}
                </td>
                <td className="py-2.5 pe-4">{subscription.planSlug === "year" ? "السنة" : "المادة"}</td>
                <td className="num py-2.5 pe-4">{formatDate(subscription.startedAt, "ar")}</td>
                <td className="num py-2.5 pe-4">{formatDate(subscription.expiresAt, "ar")}</td>
                <td className="py-2.5">{STATUS[subscription.status] ?? subscription.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
