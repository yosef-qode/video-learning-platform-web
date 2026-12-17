import type { Plan } from "@/lib/data/types";

/// Plan names come from the plans table, so a plan added later shows up everywhere
/// without touching the pages that display it.
export function planName(plans: Plan[], slug: string | null | undefined): string {
  if (!slug) return "—";
  return plans.find((plan) => plan.slug === slug)?.nameAr ?? slug;
}
