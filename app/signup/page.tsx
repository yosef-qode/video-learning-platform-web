import type { Metadata } from "next";
import { SignupForm } from "@/components/signup-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSiteContext } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getSiteContext();
  return { title: t("auth.signup.title") };
}

export default async function SignupPage() {
  const { locale, t } = await getSiteContext();

  return (
    <>
      <SiteHeader locale={locale} t={t} />
      <main id="main" className="wrap-narrow py-14">
        <div className="mx-auto max-w-md">
          <h1 className="text-[28px] font-extrabold">{t("auth.signup.title")}</h1>
          <SignupForm
            labels={{
              name: t("auth.name"),
              email: t("auth.email"),
              password: t("auth.password"),
              submit: t("auth.submit.signup"),
              pending: t("auth.submit.pending"),
              errors: {
                invalid: t("auth.error.generic"),
                exists: t("auth.error.exists"),
                weak: t("auth.error.weak"),
                generic: t("auth.error.generic"),
              },
              switchText: t("auth.switch.toSignin"),
              switchHref: "/login",
              note: t("auth.error.weak"),
            }}
          />
          <p className="mt-6 text-[13px] leading-relaxed text-ink-soft">{t("auth.signup.note")}</p>
        </div>
      </main>
      <SiteFooter locale={locale} t={t} />
    </>
  );
}
