import type { Role } from "@/lib/data/types";

export const ROLE_ORDER: Role[] = ["owner", "assistant", "support", "student"];

export const ROLE_LABELS: Record<Role, { ar: string; en: string }> = {
  owner: { ar: "صاحب المنصة", en: "Owner" },
  assistant: { ar: "مساعد محتوى", en: "Content assistant" },
  support: { ar: "دعم", en: "Support" },
  student: { ar: "طالب", en: "Student" },
};
