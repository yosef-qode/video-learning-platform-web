import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import { dirFor, getSiteContext } from "@/lib/i18n";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "600", "700", "800"],
  variable: "--font-cairo",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getSiteContext();
  return {
    title: {
      default: `${t("brand.name")} | ${t("footer.tagline")}`,
      template: `%s | ${t("brand.name")}`,
    },
    description: t("home.hero.body"),
    icons: {
      icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, t } = await getSiteContext();
  return (
    <html lang={locale} dir={dirFor(locale)} className={cairo.variable}>
      <body>
        <a className="skip-link" href="#main">
          {t("a11y.skip")}
        </a>
        {children}
      </body>
    </html>
  );
}
