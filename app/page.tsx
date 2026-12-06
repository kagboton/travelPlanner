import { getLocale } from "../lib/request-locale";
import { translator } from "../lib/messages";
import { current, db, type Person } from "../lib/db";
import { countries } from "../lib/countries";
import { profile, withdraw } from "./actions";
import Manager from "./Manager";
import ParticipantName from "./ParticipantName";
import Refresh from "./Refresh";
import Voyage from "./Voyage";
import Activities from "./Activities";
import Programme from "./Programme";
import { hasActivityChanges, readActivities, readTripPlan } from "../lib/planning";
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ vue?: string }>;
}) {
  const locale = await getLocale();
  const t = translator(locale);
  const me = await current();
  if (!me)
    return (
      <main>
        <h1>{t("Voyage privé")}</h1>
        <p>
          {t("Ouvre le lien individuel envoyé par l’organisateur pour rejoindre le groupe.")}
        </p>
        <a href="/organisateur">{t("Accès organisateur")}</a>
      </main>
    );
  const { vue } = await searchParams;
  const planning = vue === "activites" || vue === "programme";
  const [unread, ideas, plan] = await Promise.all([
    hasActivityChanges(me.id),
    planning ? readActivities(me.id) : null,
    planning ? readTripPlan() : null,
  ]);
  const nav = (
    <header className="trip-header">
      <Refresh />
      <a className="route" href="/" aria-label={t("Voyage, de Montréal à Puerto Plata")}>YUL → POP</a>
      <nav aria-label={t("Voyage")}>
        <a href="/" aria-current={!vue ? "page" : undefined}>{t("Voyage")}</a>
        <a href="/?vue=participants" aria-current={vue === "participants" ? "page" : undefined}>{t("Participants")}</a>
        <a href="/?vue=activites" aria-current={vue === "activites" ? "page" : undefined}>
          {t("Activités")}{unread && <><span aria-hidden="true" className="activity-dot" /><span className="sr-only">{t(", modifications à consulter")}</span></>}
        </a>
        <a href="/?vue=programme" aria-current={vue === "programme" ? "page" : undefined}>{t("Programme")}</a>
      </nav>
    </header>
  );
  if (ideas && plan) {
    return (
      <>
        {nav}
        {vue === "activites" ? <Activities me={me} ideas={ideas} plan={plan} /> :
          <Programme plan={plan} ideas={ideas} organizer={me.organizer} />}
      </>
    );
  }
  if (vue !== "participants")
    return (
      <>
        {nav}
        <Voyage confirmed={me.confirmed} />
      </>
    );
  const people = await db()<
    Person[]
  >`select id,name,country,confirmed,organizer from voyage.participants where confirmed or ${me.organizer} order by lower(name),id`;
  const confirmed = people.filter((p) => p.confirmed);
  const labels = new Intl.DisplayNames([locale], { type: "region" });
  return (
    <>
      {nav}
      <main className="planning">
        <h1>{t("Participants")}</h1>
        <p>
          {t(confirmed.length === 1 ? "{count} participant confirmé" : "{count} participants confirmés", { count: confirmed.length })}
        </p>
        {me.organizer ? (
          <Manager people={people} ownId={me.id} />
        ) : (
          <ul className="participant-list">
            {confirmed.map((person) => (
              <li key={person.id} className="participant-row">
                <ParticipantName person={person} own={person.id === me.id} locale={locale} />
              </li>
            ))}
          </ul>
        )}
        <details id="profil" open={!me.confirmed}>
          <summary>
            {me.confirmed ? t("Modifier mon profil") : t("Je participe")}
          </summary>
          <form action={profile}>
            <label>
              {t("Prénom ou surnom")}
              <input
                required
                name="name"
                maxLength={60}
                defaultValue={me.name}
              />
            </label>
            <label>
              {t("Pays de résidence")}
              <select required name="country" defaultValue={me.country ?? ""}>
                <option value="">{t("Choisir mon pays")}</option>
                {[...countries]
                  .sort((a, b) =>
                    labels.of(a)!.localeCompare(labels.of(b)!, locale),
                  )
                  .map((c) => (
                    <option key={c} value={c}>
                      {labels.of(c)}
                    </option>
                  ))}
              </select>
            </label>
            <button className="join">
              {me.confirmed ? t("Enregistrer") : t("Confirmer ma présence")}
            </button>
          </form>
          {me.confirmed && (
            <form action={withdraw}>
              <button>{t("Retirer ma confirmation")}</button>
            </form>
          )}
        </details>
      </main>
    </>
  );
}
