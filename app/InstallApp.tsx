"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "./Language";

type InstallPromptEvent = Event & {
  prompt(): Promise<unknown>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const seenKey = "voyage_install_banner_seen";

export default function InstallApp() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const [platform, setPlatform] = useState<"apple" | "browser" | null>(null);
  const [offer, setOffer] = useState<InstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const displayed = useRef(false);

  useEffect(() => {
    const browser = navigator as Navigator & { standalone?: boolean };
    if (browser.standalone || window.matchMedia("(display-mode: standalone)").matches) return;
    try {
      if (localStorage.getItem(seenKey)) return;
    } catch {
      // The invitation still works when browser storage is disabled.
    }

    const agent = browser.userAgent;
    const appleMobile = /iPhone|iPad|iPod/.test(agent) || (agent.includes("Macintosh") && browser.maxTouchPoints > 1);
    if (appleMobile) setPlatform("apple");
    else if (/Android|Chrome\/|Chromium\/|Edg\//.test(agent)) setPlatform("browser");

    function capture(event: Event) {
      event.preventDefault();
      setOffer(event as InstallPromptEvent);
    }
    function installed() {
      setOffer(null);
      setPlatform(null);
      setVisible(false);
    }

    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);

  const eligible = platform !== null || offer !== null;
  useEffect(() => {
    if (pathname !== "/" || !eligible || displayed.current) return;
    displayed.current = true;
    setVisible(true);
    try {
      localStorage.setItem(seenKey, "1");
    } catch {
      // Persistence is optional in private browsing.
    }
  }, [pathname, eligible]);

  async function install() {
    if (!offer) return;
    setOffer(null);
    try {
      await offer.prompt();
      await offer.userChoice;
      setVisible(false);
    } catch {
      setPlatform("browser");
    }
  }

  if (pathname !== "/" || !visible) return null;

  return (
    <aside className="install-banner" aria-labelledby="install-banner-title">
      <div>
        <h2 id="install-banner-title">{t("Ajouter VamosPlata à l’écran d’accueil")}</h2>
        <p>
          {offer ? t("Retrouve le voyage en un toucher, comme une application.")
            : platform === "apple" ? t("Dans Safari, touche Partager, puis Ajouter à l’écran d’accueil.")
            : t("Dans le menu du navigateur, choisis Installer l’application ou Ajouter à l’écran d’accueil.")}
        </p>
      </div>
      <div className="install-banner-actions">
        {offer && <button type="button" className="planning-button" onClick={install}>{t("Installer l’application")}</button>}
        <button type="button" className="install-dismiss" onClick={() => setVisible(false)}>{t("Plus tard")}</button>
      </div>
    </aside>
  );
}
