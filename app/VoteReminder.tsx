"use client";

import { useLanguage } from "./Language";
import { useState } from "react";

export default function VoteReminder({ title, deadline }: { title: string; deadline: string }) {
  const { locale, t } = useLanguage();
  const [status, setStatus] = useState("");

  async function copy() {
    const date = new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "America/Santo_Domingo",
    }).format(new Date(deadline));
    const link = new URL("/?vue=activites", window.location.origin);
    const message = t("On vote pour « {title} » jusqu’au {date} (heure de Puerto Plata).", { title, date }) + " " + link.href;

    try {
      await navigator.clipboard.writeText(message);
      setStatus(t("Rappel copié."));
    } catch {
      setStatus(message);
    }
  }

  return (
    <>
      <button className="planning-button" type="button" onClick={copy}>{t("Copier un rappel")}</button>
      {status && <p className="break-all" role="status">{status}</p>}
    </>
  );
}
