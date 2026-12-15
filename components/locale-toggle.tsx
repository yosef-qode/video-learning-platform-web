"use client";

import { usePathname } from "next/navigation";
import { setLocaleAction } from "@/app/auth-actions";

export function LocaleToggle({ label, target, current }: { label: string; target: "ar" | "en"; current: "ar" | "en" }) {
  const pathname = usePathname() ?? "/";
  return (
    <form action={setLocaleAction}>
      <input type="hidden" name="locale" value={target} />
      <input type="hidden" name="next" value={pathname} />
      <button
        type="submit"
        className="rounded-[2px] px-2 py-1 text-sm font-semibold text-ink-soft hover:text-ink"
        aria-label={label}
        lang={target}
        dir={target === "ar" ? "rtl" : "ltr"}
        data-current={current}
      >
        {label}
      </button>
    </form>
  );
}
