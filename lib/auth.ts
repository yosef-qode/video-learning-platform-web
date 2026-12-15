import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Role, SessionUser } from "@/lib/data/types";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const SESSION_COOKIE = "minhaj_session";

export type DashboardSection =
  | "overview"
  | "texts"
  | "courses"
  | "plans"
  | "students"
  | "subscriptions"
  | "messages"
  | "team";

export const SECTION_ACCESS: Record<DashboardSection, Role[]> = {
  overview: ["owner", "assistant", "support"],
  texts: ["owner", "assistant"],
  courses: ["owner", "assistant"],
  plans: ["owner", "assistant"],
  students: ["owner", "support"],
  subscriptions: ["owner", "support"],
  messages: ["owner", "support"],
  team: ["owner"],
};

export const ROLE_LABELS: Record<Role, { ar: string; en: string }> = {
  owner: { ar: "صاحب المنصة", en: "Owner" },
  assistant: { ar: "مساعد محتوى", en: "Content assistant" },
  support: { ar: "دعم", en: "Support" },
  student: { ar: "طالب", en: "Student" },
};

function sessionSecret(): string {
  return process.env.SESSION_SECRET ?? "local-demo-secret-not-for-production";
}

function sign(payload: string): string {
  return createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
}

export function encodeSession(user: SessionUser): string {
  const payload = Buffer.from(JSON.stringify(user), "utf8").toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function decodeSession(raw: string): SessionUser | null {
  const [payload, signature] = raw.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as SessionUser;
    if (!parsed?.email || !parsed?.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  if (isSupabaseConfigured) {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    let role = (user.app_metadata?.role ?? "student") as Role;
    const { data: profile } = await supabase.from("profiles").select("role, full_name").eq("id", user.id).maybeSingle();
    if (profile?.role) role = profile.role as Role;
    return {
      id: user.id,
      name: (profile?.full_name as string) ?? (user.user_metadata?.full_name as string) ?? user.email ?? "",
      email: user.email ?? "",
      role,
    };
  }
  const raw = (await cookies()).get(SESSION_COOKIE)?.value;
  return raw ? decodeSession(raw) : null;
}

export async function requireUser(nextPath: string): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return user;
}

export function canAccess(role: Role, section: DashboardSection): boolean {
  return SECTION_ACCESS[section].includes(role);
}

export function dashboardSectionsFor(role: Role): DashboardSection[] {
  return (Object.keys(SECTION_ACCESS) as DashboardSection[]).filter((section) => canAccess(role, section));
}
