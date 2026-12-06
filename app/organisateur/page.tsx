import { getLocale } from "../../lib/request-locale";
import { translator } from "../../lib/messages";
import { redirect } from "next/navigation";
import { auth } from "../../lib/auth";
async function send(form: FormData) {
  "use server";
  if (
    String(form.get("email")).trim().toLowerCase() ===
    process.env.ORGANIZER_EMAIL?.toLowerCase()
  ) {
    const { error } = await auth().signInWithOtp({
      email: process.env.ORGANIZER_EMAIL!,
      options: {
        shouldCreateUser: false,
        emailRedirectTo: new URL("/organisateur/connexion", process.env.APP_URL).href,
      },
    });
    if (error) redirect("/organisateur?erreur=1");
  }
  redirect("/organisateur?envoye=1");
}
export default async function Organizer({
  searchParams,
}: {
  searchParams: Promise<{ envoye?: string; erreur?: string }>;
}) {
  const t = translator(await getLocale());
  const q = await searchParams;
  return (
    <main>
      <h1>{t("Accès organisateur")}</h1>
      {q.envoye ? (
        <p>
          {t("Si cette adresse est autorisée, un lien de connexion a été envoyé.")}
        </p>
      ) : (
        <form action={send}>
          <label>
            {t("Ton courriel")}
            <input name="email" type="email" required />
          </label>
          <button className="join">{t("Recevoir mon lien")}</button>
        </form>
      )}
      {q.erreur && (
        <p>{t("Lien expiré ou service indisponible. Demande un nouveau lien.")}</p>
      )}
    </main>
  );
}
