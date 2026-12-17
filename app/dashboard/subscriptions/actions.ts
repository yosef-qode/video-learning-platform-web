"use server";

import { revalidatePath } from "next/cache";
import { canAccess, requireUser } from "@/lib/auth";
import { activateSubscription, cancelSubscription, extendSubscription, setSubscriptionExpiry } from "@/lib/data";

export type SubscriptionState = { status: "idle" | "saved" | "error"; message?: string };

const ERROR_TEXT: Record<string, string> = {
  staff_only: "الاشتراكات لصاحب المنصة والدعم بس.",
  unknown_plan: "الخطة مش موجودة.",
  invalid_email: "إيميل الطالب غير صحيح.",
  invalid_days: "عدد الأيام غير صحيح.",
  expiry_in_past: "تاريخ النهاية لازم يكون في المستقبل. لو عايز توقف الاشتراك استخدم إلغاء.",
  no_active_subscription: "الطالب مش عنده اشتراك ساري. فعّل خطة الأول.",
  subject_required: "خطة المادة محتاجة تحدد المادة.",
  unknown_subject: "المادة مش موجودة.",
  invalid_expiry: "اختار تاريخ نهاية.",
  migration_missing: "تعديل الاشتراكات محتاج تشغيل ملف SQL الجديد (0004) في Supabase الأول.",
};

const DONE_TEXT: Record<string, string> = {
  activate: "تم تفعيل الخطة.",
  extend: "تم تمديد الاشتراك.",
  set_expiry: "تم تحديث تاريخ النهاية.",
  cancel: "تم إلغاء الاشتراك.",
};

function fail(error: unknown): SubscriptionState {
  const raw = error instanceof Error ? error.message : "";
  // PostgREST answers with this when the function is not in the database yet.
  if (raw.includes("Could not find the function") || raw.includes("PGRST202")) {
    return { status: "error", message: ERROR_TEXT.migration_missing };
  }
  const key = Object.keys(ERROR_TEXT).find((name) => raw.includes(name));
  return { status: "error", message: key ? ERROR_TEXT[key] : "لم يتم الحفظ. جرّب مرة أخرى." };
}

export async function changeSubscriptionAction(
  _prev: SubscriptionState,
  formData: FormData,
): Promise<SubscriptionState> {
  const user = await requireUser("/dashboard/students");
  if (!canAccess(user.role, "subscriptions") && !canAccess(user.role, "students")) {
    return { status: "error", message: ERROR_TEXT.staff_only };
  }

  const email = String(formData.get("email") ?? "").trim();
  const intent = String(formData.get("intent") ?? "");
  const planSlug = String(formData.get("plan") ?? "").trim();
  const subjectId = String(formData.get("subject") ?? "").trim() || null;
  const expiresOn = String(formData.get("expires_on") ?? "").trim() || null;
  const days = Number(formData.get("days") ?? "0");

  if (!email) return { status: "error", message: ERROR_TEXT.invalid_email };

  try {
    switch (intent) {
      case "activate":
        if (!planSlug) return { status: "error", message: ERROR_TEXT.unknown_plan };
        await activateSubscription(user.id, email, planSlug, expiresOn, subjectId);
        break;
      case "extend":
        await extendSubscription(user.id, email, days);
        break;
      case "set_expiry":
        if (!expiresOn) return { status: "error", message: ERROR_TEXT.invalid_expiry };
        await setSubscriptionExpiry(user.id, email, expiresOn);
        break;
      case "cancel":
        await cancelSubscription(user.id, email);
        break;
      default:
        return { status: "error", message: "لم يتم الحفظ. جرّب مرة أخرى." };
    }
  } catch (error) {
    return fail(error);
  }

  revalidatePath("/dashboard/students");
  revalidatePath("/dashboard/subscriptions");
  return { status: "saved", message: DONE_TEXT[intent] };
}
