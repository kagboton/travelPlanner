import { getLocale } from "../lib/request-locale";
import { translator } from "../lib/messages";
import { currency, formatTime } from "../lib/locale";
import type { Person } from "../lib/db";
import { readTripPolls } from "../lib/trip-polls";
import TripPoll from "./TripPoll";

const stays = [
  {
    id: "two-nights", date: "2 nuits · 12 au 14 mars", total: 933, perPerson: 117,
    link: "https://www.airbnb.ca/rooms/757864863032093558?check_in=2027-03-12&check_out=2027-03-14&adults=6&s=67&unique_share_id=dd00aa05-e47c-4a38-8b7b-60c8f6425b20",
  },
  {
    id: "one-night-354", date: "1 nuit · 13 au 14 mars", total: 354, perPerson: 44,
    link: "https://www.airbnb.ca/rooms/37830951?check_in=2027-03-13&check_out=2027-03-14&adults=8",
  },
  {
    id: "one-night-705", date: "1 nuit · 13 au 14 mars", total: 705, perPerson: 88,
    link: "https://www.airbnb.ca/rooms/1572751815882398571?check_in=2027-03-13&check_out=2027-03-14&adults=8",
  },
] as const;

export default async function Voyage({ action, me }: { action: { href: string; label: string }; me: Person }) {
  const [locale, polls] = await Promise.all([getLocale(), readTripPolls(me.id)]);
  const t = translator(locale);
  return (
    <main className="trip-home">
      <section className="trip-cover" aria-labelledby="trip-title">
        <div>
          <p className="trip-date">{t("Mars 2027 · République dominicaine")}</p>
          <h1 id="trip-title">Puerto Plata <em>{t("entre amis")}</em></h1>
          <p className="trip-meta">{t("Départ de Montréal · 8 à 10 amis")}</p>
          <a className="trip-join" href={action.href}>
            {action.label} <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className="trip-horizon" aria-hidden="true">
          <span className="trip-sun" />
          <span className="trip-water" />
          <span className="trip-water" />
        </div>
      </section>
      <section className="trip-section trip-offer-polls" aria-labelledby="hotel">
        <h2 id="hotel">Senator Puerto Plata</h2>
        <p className="intro">{t("Tout inclus · Prix en CAD par personne, en occupation double.")}</p>
        <TripPoll poll={polls.package} confirmed={me.confirmed} organizer={me.organizer} title={t("Sondage sur le forfait")}
          options={[
            {
              id: "5",
              title: t("5 nuits"),
              details: <><p className="trip-meta">{t("10 au 15 mars")}</p><p className="amount">{currency(locale, 1339)}</p></>,
            },
            {
              id: "7",
              title: t("7 nuits"),
              details: <><p className="trip-meta">{t("10 au 17 mars")}</p><p className="amount">{currency(locale, 1579)}</p></>,
            },
          ]}
        />
        <p className="intro">{t("Le choix final du forfait est confirmé par l’organisateur dans le Programme.")}</p>
      </section>
      <section className="trip-section" aria-labelledby="flights">
        <h2 id="flights">{t("Vols Air Transat")}</h2>
        <div className="trip-flights">
          <p><b>{t("Aller")}</b> · YUL {formatTime(locale, "06:45")} → POP {formatTime(locale, "11:55")}</p>
          <p><b>{t("Retour")}</b> · POP {formatTime(locale, "12:15")} → YUL {formatTime(locale, "16:30")}</p>
        </div>
        <p className="intro">{t("Heures locales. Premier bagage enregistré et transfert inclus. Horaires du forfait 5 nuits à confirmer.")}</p>
      </section>
      <section className="trip-section" aria-labelledby="sosua">
        <h2 id="sosua">{t("Escapade facultative à Sosúa")}</h2>
        <p className="intro">{t("En supplément au forfait hôtel. Coût partagé entre 8 adultes.")}</p>
        <TripPoll poll={polls.sosua} confirmed={me.confirmed} organizer={me.organizer} title={t("Sondage sur Sosúa")}
          options={[
            ...stays.map((stay) => ({
              id: stay.id,
              title: `${t(stay.date)} · ${t("≈ {amount}/pers.", { amount: currency(locale, stay.perPerson) })}`,
              details: (
                <>
                  <p className="trip-meta">{t("{amount} au total", { amount: currency(locale, stay.total) })}</p>
                  <a className="link" href={stay.link}>{t("Voir le logement")}</a>
                </>
              ),
            })),
            { id: "none", title: t("Aucune escapade") },
          ]}
        />
      </section>
      <footer>
        {t("Tarifs et horaires relevés le 5 décembre 2026, à reconfirmer avant la réservation.")}
      </footer>
    </main>
  );
}
