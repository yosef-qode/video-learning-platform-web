"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { encodeSession, SESSION_COOKIE } from "@/lib/auth";
import { localCreateStudent, localUserByEmail } from "@/lib/data/local";
import { hashPassword, verifyPassword } from "@/lib/password";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AuthState = { error?: "invalid" | "exists" | "weak" | "generic" };

function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}

export async function signInAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));

  if (!email || !password) return { error: "invalid" };

  if (isSupabaseConfigured) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: "invalid" };
    redirect(next);
  }

  const user = await localUserByEmail(email);
  if (!user || !verifyPassword(password, user.passwordHash)) return { error: "invalid" };

  const store = await cookies();
  store.set(SESSION_COOKIE, encodeSession({ id: user.id, name: user.name, email: user.email, role: user.role }), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  redirect(next);
}

export async function signUpAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!name || !email) return { error: "invalid" };
  if (password.length < 8) return { error: "weak" };

  if (isSupabaseConfigured) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });
    if (error) {
      return { error: error.message.toLowerCase().includes("registered") ? "exists" : "generic" };
    }
    redirect("/dashboard");
  }

  try {
    await localCreateStudent(name, email, hashPassword(password));
  } catch (error) {
    return { error: error instanceof Error && error.message === "EMAIL_TAKEN" ? "exists" : "generic" };
  }
  redirect("/login?created=1");
}

export async function signOutAction(): Promise<void> {
  if (isSupabaseConfigured) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/");
}

export async function setLocaleAction(formData: FormData): Promise<void> {
  const locale = String(formData.get("locale") ?? "ar") === "en" ? "en" : "ar";
  const rawNext = String(formData.get("next") ?? "/");
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/";
  const store = await cookies();
  store.set("minhaj_lang", locale, { sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  redirect(next);
}
