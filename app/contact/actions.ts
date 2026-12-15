"use server";

import { createMessage } from "@/lib/data";

export type ContactState = { status: "idle" | "sent" | "error"; error?: "required" | "save" };

export async function submitContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const topic = String(formData.get("topic") ?? "other");
  const body = String(formData.get("body") ?? "").trim();
  const context = String(formData.get("context") ?? "").trim();

  if (!name || !phone || !body) return { status: "error", error: "required" };

  try {
    await createMessage({
      name,
      phone,
      email,
      topic,
      body: context ? `${body}\n\n${context}` : body,
    });
    return { status: "sent" };
  } catch {
    return { status: "error", error: "save" };
  }
}
