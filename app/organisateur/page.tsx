import { getLocale } from "../../lib/request-locale";
import { translator } from "../../lib/messages";
import { redirect } from "next/navigation";
import { auth } from "../../lib/auth";
import { current } from "../../lib/db";

// Allow same-origin form submissions before React hydrates the page.
export const metadata = { referrer: "same-origin" as const };

async function send(form: FormData) {
  "use server";
  if ((await current())?.organizer) redirect("/?vue=participants");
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
    if (error) {
      redirect(error.status === 429 ? "/organisateur?erreur=limite" : "/organisateur?erreur=envoi");
    }
  }
  redirect("/organisateur?envoye=1");
}
export default async function Organizer({
  searchParams,
}: {
  searchParams: Promise<{ envoye?: string; erreur?: string }>;
}) {
  if ((await current())?.organizer) redirect("/?vue=participants");
  const t = translator(await getLocale());
  const q = await searchParams;
  const error = q.erreur === "limite"
    ? t("Attends un moment avant de demander un nouveau lien.")
    : q.erreur === "envoi"
      ? t("Impossible d’envoyer le lien pour le moment. Réessaie plus tard.")
      : q.erreur && t("Ce lien est incomplet, expiré ou déjà utilisé. Demande un nouveau lien.");

  return (
    <main>
      <h1>{t("Accès organisateur")}</h1>
      {error && <p role="alert">{error}</p>}
      {q.envoye && (
        <p role="status">{t("Si cette adresse est autorisée, un lien de connexion a été envoyé.")}</p>
      )}
      <form action={send}>
        <label>
          {t("Ton courriel")}
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <button className="join">{t(q.envoye || q.erreur ? "Demander un nouveau lien" : "Recevoir mon lien")}</button>
      </form>
    </main>
  );
}
