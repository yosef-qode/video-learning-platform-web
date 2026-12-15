import { redirect } from "next/navigation";
import { canAccess, requireUser } from "@/lib/auth";
import { listPlans } from "@/lib/data";
import { formatPrice, localized } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function DashboardPlans() {
  const user = await requireUser("/dashboard/plans");
  if (!canAccess(user.role, "plans")) redirect("/dashboard");
  const plans = await listPlans();

  return (
    <div>
      <h1 className="text-2xl font-extrabold">الخطط</h1>
      <p className="mt-1 text-[14px] text-ink-soft">{plans.length} خطة معروضة على الموقع. تعديل الأسعار في المرحلة الجاية.</p>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {plans.map((plan) => (
          <li key={plan.id} className="py-4">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <p className="text-[15px] font-semibold">{localized("ar", plan.nameAr, plan.nameEn)}</p>
              <p className="num text-[14px]">
                {formatPrice(plan.priceEgp, "ar")} / {plan.period === "year" ? "السنة" : "الترم"}
              </p>
            </div>
            <p className="mt-1 text-[13px] text-ink-soft">{localized("ar", plan.descriptionAr, plan.descriptionEn)}</p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-ink-soft">
              {localized("ar", plan.featuresAr, plan.featuresEn).map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
