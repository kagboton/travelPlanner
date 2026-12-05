"use client";
import { useEffect, useState } from "react";
import { login } from "./verify";
export default function Connexion() {
  const [hash, setHash] = useState("");
  useEffect(() => setHash(location.hash.slice(1)), []);
  return (
    <main>
      <h1>Connexion organisateur</h1>
      <form action={login}>
        <input type="hidden" name="hash" value={hash} />
        <button className="join" disabled={!hash}>
          Ouvrir mon espace
        </button>
      </form>
    </main>
  );
}
