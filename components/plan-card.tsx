import Link from "next/link";
import type { Locale, Plan } from "@/lib/data/types";
import { formatPrice, localized } from "@/lib/i18n";
import type { Translate } from "@/lib/i18n";
import { CheckIcon } from "./icons";

export function PlanCard({ plan, locale, t }: { plan: Plan; locale: Locale; t: Translate }) {
  const name = localized(locale, plan.nameAr, plan.nameEn);
  const description = localized(locale, plan.descriptionAr, plan.descriptionEn);
  const features = localized(locale, plan.featuresAr, plan.featuresEn);

  return (
    <section className="card-frame flex h-full flex-col p-6 sm:p-7">
      <h2 className="text-xl font-semibold">{name}</h2>
      <p className="mt-1 text-sm leading-relaxed text-ink-soft">{description}</p>
      <p className="mt-5 flex items-baseline gap-2">
        <span className="num text-[28px] font-bold leading-none">{formatPrice(plan.priceEgp, locale)}</span>
        <span className="text-sm text-ink-soft">{t(`plans.period.${plan.period}`)}</span>
      </p>
      <hr className="my-5 border-line" />
      <h3 className="text-sm font-semibold text-ink-soft">{t("plans.includes")}</h3>
      <ul className="mt-3 flex-1 space-y-2.5">
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5 text-[15px] leading-relaxed">
            <CheckIcon className="mt-1 shrink-0 text-jade" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      <Link className="btn btn-primary mt-6 w-full" href={`/contact?plan=${plan.slug}`}>
        {t("plans.cta")}
      </Link>
    </section>
  );
}
