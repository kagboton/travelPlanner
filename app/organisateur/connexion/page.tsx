"use client";

import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { login } from "./verify";

function OpenSpace() {
  const { pending } = useFormStatus();
  return (
    <button className="join" disabled={pending}>
      {pending ? "Connexion en cours…" : "Ouvrir mon espace"}
    </button>
  );
}

export default function Connexion() {
  const [fragment, setFragment] = useState<string | null>(null);

  useEffect(() => {
    const incoming = location.hash.slice(1);
    // React may run this effect twice in development. Keep the captured link.
    setFragment((captured) => captured ?? incoming);
    if (incoming) history.replaceState(null, "", location.pathname);
  }, []);

  const hash = /^[a-f0-9]{64}$/i.test(fragment ?? "") ? fragment : "";
  const accessToken = new URLSearchParams(fragment ?? "").get("access_token") ?? "";

  return (
    <main>
      <h1>Connexion organisateur</h1>
      {fragment === null ? (
        <p role="status">Lecture du lien…</p>
      ) : hash || accessToken ? (
        <form action={login}>
          <input type="hidden" name="hash" value={hash ?? ""} />
          <input type="hidden" name="access_token" value={accessToken} />
          <OpenSpace />
        </form>
      ) : (
        <>
          <p>Le lien est incomplet ou expiré. Demande un nouveau courriel.</p>
          <a href="/organisateur">Demander un nouveau lien</a>
        </>
      )}
    </main>
  );
}
