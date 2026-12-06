"use client";

import { useLanguage } from "../Language";

import { useEffect, useState } from "react";
import { activate } from "../actions";
export default function Invitation() {
  const { t } = useLanguage();
  const [secret, setSecret] = useState("");
  useEffect(() => setSecret(location.hash.slice(1)), []);
  return (
    <main>
      <h1>{t("Ton invitation")}</h1>
      {/^[a-f0-9]{64}$/.test(secret) ? (
        <form action={activate}>
          <input type="hidden" name="invitation" value={secret} />
          <button className="join">{t("Accéder au voyage")}</button>
        </form>
      ) : (
        <p>{t("Demande un nouveau lien individuel à l’organisateur.")}</p>
      )}
    </main>
  );
}
