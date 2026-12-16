"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { canAccess, encodeSession, requireUser, SESSION_COOKIE } from "@/lib/auth";
import { setMemberRole } from "@/lib/data";
import type { Role } from "@/lib/data/types";
import { ROLE_ORDER } from "@/lib/roles";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export type RoleState = { status: "idle" | "saved" | "error"; role?: Role; message?: string };

const ERROR_TEXT: Record<string, string> = {
  owner_only: "تغيير الأدوار لصاحب المنصة بس.",
  last_owner: "مينفعش المنصة تفضل من غير صاحب. رقّي حد تاني الأول.",
  invalid_role: "الدور غير معروف.",
  profile_not_found: "العضو مش موجود.",
};

export async function changeRoleAction(_prev: RoleState, formData: FormData): Promise<RoleState> {
  const user = await requireUser("/dashboard/team");
  if (!canAccess(user.role, "team")) return { status: "error", message: ERROR_TEXT.owner_only };

  const id = String(formData.get("id") ?? "");
  const role = String(formData.get("role") ?? "") as Role;
  if (!id || !ROLE_ORDER.includes(role)) return { status: "error", message: ERROR_TEXT.invalid_role };

  try {
    await setMemberRole(id, role);
  } catch (error) {
    const raw = error instanceof Error ? error.message : "";
    const key = Object.keys(ERROR_TEXT).find((name) => raw.includes(name));
    return { status: "error", message: key ? ERROR_TEXT[key] : "لم يتم الحفظ. جرّب مرة أخرى." };
  }

  if (!isSupabaseConfigured && id === user.id) {
    const store = await cookies();
    store.set(SESSION_COOKIE, encodeSession({ ...user, role }), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  }

  revalidatePath("/dashboard/team");
  return { status: "saved", role };
}
