import type { Viewport } from "next";
import { cookies } from "next/headers";
import { isLocale } from "../lib/locale";
import { getLocale, localeCookie } from "../lib/request-locale";
import { translator } from "../lib/messages";
import { LanguageProvider } from "./Language";
import InstallApp from "./InstallApp";
import "./globals.css";

export const viewport: Viewport = { themeColor: "#faf7ee" };

export const metadata = {
  title: "VamosPlata",
  appleWebApp: { capable: true, title: "VamosPlata", statusBarStyle: "default" as const },
  icons: {
    icon: [{ url: "/pwa/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/pwa/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};

async function setLanguage(form: FormData) {
  "use server";
  const locale = form.get("locale");
  if (isLocale(locale)) {
    (await cookies()).set(localeCookie, locale, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
}

export default async function Layout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const t = translator(locale);

  return (
    <html lang={locale}>
      <body>
        <LanguageProvider locale={locale}>
          <form className="language-switch" action={setLanguage} aria-label={t("Langue de l’interface")}>
            <button name="locale" value="fr-CA" lang="fr" aria-label="Français" aria-pressed={locale === "fr-CA"}>FR</button>
            <button name="locale" value="en-CA" lang="en" aria-label="English" aria-pressed={locale === "en-CA"}>EN</button>
          </form>
          <InstallApp />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
