"use client";

import { useLanguage } from "../../Language";
import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { login } from "./verify";

function OpenSpace() {
  const { t } = useLanguage();
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="join" disabled={pending}>
      {pending ? t("Connexion en cours…") : t("Ouvrir mon espace")}
    </button>
  );
}

export default function ConnectionForm() {
  const { t } = useLanguage();
  const [fragment, setFragment] = useState<string | null>(null);

  useEffect(() => {
    function readFragment() {
      setFragment(window.location.hash.slice(1));
    }

    // Keep the link usable if the page reloads before the form is submitted.
    readFragment();
    window.addEventListener("hashchange", readFragment);
    return () => window.removeEventListener("hashchange", readFragment);
  }, []);

  const hash = /^[a-f0-9]{64}$/i.test(fragment ?? "") ? fragment : "";
  const accessToken = new URLSearchParams(fragment ?? "").get("access_token") ?? "";

  return (
    <main>
      <h1>{t("Connexion organisateur")}</h1>
      {fragment === null ? (
        <p role="status">{t("Lecture du lien…")}</p>
      ) : hash || accessToken ? (
        <form action={login}>
          <input type="hidden" name="hash" value={hash} />
          <input type="hidden" name="access_token" value={accessToken} />
          <OpenSpace />
        </form>
      ) : (
        <>
          <p>{t("Ce lien est incomplet, expiré ou déjà utilisé. Demande un nouveau lien.")}</p>
          <a href="/organisateur">{t("Demander un nouveau lien")}</a>
        </>
      )}
    </main>
  );
}
