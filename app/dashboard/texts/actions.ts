"use server";

import { revalidatePath } from "next/cache";
import { canAccess, requireUser } from "@/lib/auth";
import { saveText } from "@/lib/data";

export type TextState = { status: "idle" | "saved" | "error"; reset?: boolean; message?: string };

export async function saveTextAction(_prev: TextState, formData: FormData): Promise<TextState> {
  const user = await requireUser("/dashboard/texts");
  if (!canAccess(user.role, "texts")) {
    return { status: "error", message: "ليس لديك صلاحية لتعديل النصوص." };
  }

  const key = String(formData.get("key") ?? "");
  if (!key) return { status: "error", message: "لم يتم تحديد النص." };

  const reset = formData.get("reset") === "1";
  const ar = String(formData.get("ar") ?? "");
  const en = String(formData.get("en") ?? "");

  if (!reset && (!ar.trim() || !en.trim())) {
    return { status: "error", message: "النسختان العربية والإنجليزية مطلوبتان." };
  }

  try {
    await saveText(key, reset ? null : { ar, en });
    revalidatePath("/", "layout");
    return { status: "saved", reset };
  } catch {
    return { status: "error", message: "لم يتم الحفظ. جرّب مرة أخرى." };
  }
}
