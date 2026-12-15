import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { DEMO_PASSWORD } from "@/lib/data/seed";
import { getSiteContext } from "@/lib/i18n";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getSiteContext();
  return { title: t("auth.signin.title") };
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; created?: string }>;
}) {
  const { locale, t } = await getSiteContext();
  const params = await searchParams;
  const next = params.next?.startsWith("/") ? params.next : "/dashboard";

  return (
    <>
      <SiteHeader locale={locale} t={t} />
      <main id="main" className="wrap-narrow py-14">
        <div className="mx-auto max-w-md">
          <h1 className="text-[28px] font-extrabold">{t("auth.signin.title")}</h1>
          {params.created ? (
            <p className="mt-3 border-s-2 border-jade bg-white px-3 py-2 text-sm">{t("auth.signup.note")}</p>
          ) : null}
          <LoginForm
            next={next}
            labels={{
              email: t("auth.email"),
              password: t("auth.password"),
              submit: t("auth.submit.signin"),
              pending: t("auth.submit.pending"),
              errors: {
                invalid: t("auth.error.invalid"),
                exists: t("auth.error.exists"),
                weak: t("auth.error.weak"),
                generic: t("auth.error.generic"),
              },
              switchText: t("auth.switch.toSignup"),
              switchHref: "/signup",
            }}
          />

          {!isSupabaseConfigured ? (
            <section className="mt-10 border-t border-line pt-5">
              <h2 className="text-sm font-semibold">حسابات النسخة المحلية</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
                الاتصال بـSupabase غير مضبوط، فالحسابات دي محلية على الجهاز فقط. كلمة السر لكل الحسابات:{" "}
                <code className="num rounded-[2px] bg-paper-deep px-1.5 py-0.5 text-[12.5px]" dir="ltr">
                  {DEMO_PASSWORD}
                </code>
              </p>
              <ul className="mt-3 space-y-1 text-[13px]" dir="ltr">
                <li>owner@minhaj.example: owner</li>
                <li>assistant@minhaj.example: assistant</li>
                <li>support@minhaj.example: support</li>
                <li>student@minhaj.example: student</li>
              </ul>
            </section>
          ) : null}
        </div>
      </main>
      <SiteFooter locale={locale} t={t} />
    </>
  );
}
