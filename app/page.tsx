import { current, db, type Person } from "../lib/db";
import { countries } from "../lib/countries";
import { profile, withdraw } from "./actions";
import Manager from "./Manager";
import Refresh from "./Refresh";
import Voyage from "./Voyage";
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ vue?: string }>;
}) {
  const me = await current();
  if (!me)
    return (
      <main>
        <h1>Voyage privé</h1>
        <p>
          Ouvre le lien individuel envoyé par l’organisateur pour rejoindre le
          groupe.
        </p>
        <a href="/organisateur">Accès organisateur</a>
      </main>
    );
  const participants = (await searchParams).vue === "participants";
  const nav = (
    <header>
      <nav>
        <a href="/">Voyage</a>
        <a href="/?vue=participants">Participants</a>
      </nav>
    </header>
  );
  if (!participants)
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
  const labels = new Intl.DisplayNames(["fr-CA"], { type: "region" });
  return (
    <>
      {nav}
      <main>
        <Refresh />
        <h1>Participants</h1>
        <p>
          {confirmed.length} participant
          {confirmed.length > 1 ? "s confirmés" : " confirmé"}
        </p>
        <ul className="my-4">
          {confirmed.map((p) => (
            <li key={p.id}>
              {p.name}{" "}
              {p.country && (
                <span title={labels.of(p.country)}>
                  {String.fromCodePoint(
                    ...Array.from(p.country, (c) => 127397 + c.charCodeAt(0)),
                  )}
                </span>
              )}{" "}
              {p.id === me.id ? "· Moi" : ""}
            </li>
          ))}
        </ul>
        <details id="profil" open={!me.confirmed}>
          <summary>
            {me.confirmed ? "Modifier mon profil" : "Je participe"}
          </summary>
          <form action={profile}>
            <label>
              Prénom ou surnom
              <input
                required
                name="name"
                maxLength={60}
                defaultValue={me.name}
              />
            </label>
            <label>
              Pays de résidence
              <select required name="country" defaultValue={me.country ?? ""}>
                <option value="">Choisir mon pays</option>
                {[...countries]
                  .sort((a, b) =>
                    labels.of(a)!.localeCompare(labels.of(b)!, "fr"),
                  )
                  .map((c) => (
                    <option key={c} value={c}>
                      {labels.of(c)}
                    </option>
                  ))}
              </select>
            </label>
            <button className="join">
              {me.confirmed ? "Enregistrer" : "Confirmer ma présence"}
            </button>
          </form>
          {me.confirmed && (
            <form action={withdraw}>
              <button>Retirer ma confirmation</button>
            </form>
          )}
        </details>
        {me.organizer && <Manager people={people} />}
      </main>
    </>
  );
}
