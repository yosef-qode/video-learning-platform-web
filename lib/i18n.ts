import { cookies } from "next/headers";
import { getTextOverrides } from "./data";
import type { Locale } from "./data/types";
import { SITE_TEXT_DEFAULTS } from "./site-texts";

export const LOCALE_COOKIE = "minhaj_lang";

export function normalizeLocale(value: string | undefined | null): Locale {
  return value === "en" ? "en" : "ar";
}

export function dirFor(locale: Locale): "rtl" | "ltr" {
  return locale === "ar" ? "rtl" : "ltr";
}

export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  return normalizeLocale(store.get(LOCALE_COOKIE)?.value);
}

export type Translate = (key: string, vars?: Record<string, string | number>) => string;

export async function getSiteContext(): Promise<{ locale: Locale; dir: "rtl" | "ltr"; t: Translate }> {
  const locale = await getLocale();
  let overrides: Record<string, { ar: string; en: string }> = {};
  try {
    overrides = await getTextOverrides();
  } catch {
    overrides = {};
  }
  const t: Translate = (key, vars) => {
    const base = overrides[key]?.[locale] ?? SITE_TEXT_DEFAULTS[key]?.[locale] ?? key;
    if (!vars) return base;
    return base.replace(/\{(\w+)\}/g, (_match, name: string) =>
      name in vars ? String(vars[name]) : `{${name}}`,
    );
  };
  return { locale, dir: dirFor(locale), t };
}

export function localized<T>(locale: Locale, ar: T, en: T): T {
  return locale === "ar" ? ar : en;
}

function hoursLabel(hours: number, locale: Locale): string {
  if (locale === "en") return `${hours} ${hours === 1 ? "hour" : "hours"}`;
  if (hours === 1) return "ساعة";
  if (hours === 2) return "ساعتان";
  if (hours <= 10) return `${hours} ساعات`;
  return `${hours} ساعة`;
}

export function formatDuration(minutes: number, locale: Locale): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (locale === "en") {
    if (!hours) return `${rest} min`;
    return rest ? `${hours}h ${rest}m` : `${hours}h`;
  }
  if (!hours) return `${rest} دقيقة`;
  return rest ? `${hoursLabel(hours, locale)} و${rest} دقيقة` : hoursLabel(hours, locale);
}

export function formatPrice(egp: number, locale: Locale): string {
  const amount = egp.toLocaleString("en-US");
  return locale === "ar" ? `${amount} ج.م` : `EGP ${amount}`;
}

export function formatDate(iso: string, locale: Locale): string {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
