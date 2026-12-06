"use client";
import { useEffect, useState } from "react";
import { login } from "./verify";
export default function Connexion() {
  const [hash, setHash] = useState("");
  const [accessToken, setAccessToken] = useState("");
  useEffect(() => {
    const fragment = location.hash.slice(1);
    const params = new URLSearchParams(fragment);
    setAccessToken(params.get("access_token") ?? "");
    if (/^[a-f0-9]{64}$/i.test(fragment)) setHash(fragment);
    if (fragment) history.replaceState(null, "", location.pathname);
  }, []);
  return (
    <main>
      <h1>Connexion organisateur</h1>
      <form action={login}>
        <input type="hidden" name="hash" value={hash} />
        <input type="hidden" name="access_token" value={accessToken} />
        <button className="join" disabled={!hash && !accessToken}>
          Ouvrir mon espace
        </button>
      </form>
      {!hash && !accessToken && <p><a href="/organisateur">Demander un nouveau lien</a></p>}
    </main>
  );
}
