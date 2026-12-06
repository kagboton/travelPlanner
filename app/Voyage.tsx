import { getLocale } from "../lib/request-locale";
import { translator } from "../lib/messages";
import { currency, formatTime } from "../lib/locale";
export default async function Voyage({ confirmed }: { confirmed: boolean }) {
  const locale = await getLocale();
  const t = translator(locale);
  return (
    <main className="trip-home">
      <section className="trip-cover" aria-labelledby="trip-title">
        <div>
          <p className="trip-date">{t("Mars 2027 · République dominicaine")}</p>
          <h1 id="trip-title">Puerto Plata <em>{t("entre amis")}</em></h1>
          <p className="trip-meta">{t("Départ de Montréal · 8 à 10 amis")}</p>
          <a className="trip-join" href="/?vue=participants#profil">
            {confirmed ? t("Mon profil") : t("Je participe")} <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className="trip-horizon" aria-hidden="true">
          <span className="trip-sun" />
          <span className="trip-water" />
          <span className="trip-water" />
        </div>
      </section>
      <section className="trip-offers" aria-labelledby="hotel">
        <div>
          <h2 id="hotel">Senator Puerto Plata</h2>
          <p className="intro">{t("Tout inclus · Prix en CAD par personne, en occupation double.")}</p>
        </div>
        <div>
          <h3 className="nights">{t("5 nuits")}</h3>
          <p className="trip-meta">{t("10 au 15 mars")}</p>
          <p className="amount">{currency(locale, 1339)}</p>
        </div>
        <div>
          <h3 className="nights">{t("7 nuits")}</h3>
          <p className="trip-meta">{t("10 au 17 mars")}</p>
          <p className="amount">{currency(locale, 1579)}</p>
        </div>
      </section>
      <section className="trip-section" aria-labelledby="flights">
        <h2 id="flights">{t("Vols Air Transat")}</h2>
        <div className="trip-flights">
          <p><b>{t("Aller")}</b> · YUL {formatTime(locale, "06:45")} → POP {formatTime(locale, "11:55")}</p>
          <p><b>{t("Retour")}</b> · POP {formatTime(locale, "12:15")} → YUL {formatTime(locale, "16:30")}</p>
        </div>
        <p className="intro">{t("Heures locales. Premier bagage enregistré et transfert inclus. Horaires du forfait 5 nuits à confirmer.")}</p>
      </section>
      <details className="trip-section">
        <summary>{t("Escapade facultative à Sosúa")}</summary>
        <p className="intro">{t("En supplément au forfait hôtel. Coût partagé entre 8 adultes.")}</p>
        <div className="stays">
          <article className="stay">
            <h3>{t("2 nuits · 12 au 14 mars")}</h3>
            <p>
              {t("{amount} au total", { amount: currency(locale, 933) })}
              <br />{t("≈ {amount}/pers.", { amount: currency(locale, 117) })}
            </p>
          </article>
          <article className="stay">
            <h3>{t("1 nuit · 13 au 14 mars")}</h3>
            <p>
              {t("{amount} au total", { amount: currency(locale, 354) })}
              <br />{t("≈ {amount}/pers.", { amount: currency(locale, 44) })}
            </p>
            <a
              className="link"
              href="https://www.airbnb.ca/rooms/37830951?check_in=2027-03-13&amp;check_out=2027-03-14&amp;adults=8"
            >
              {t("Voir le logement")}
            </a>
          </article>
          <article className="stay">
            <h3>{t("1 nuit · 13 au 14 mars")}</h3>
            <p>
              {t("{amount} au total", { amount: currency(locale, 705) })}
              <br />{t("≈ {amount}/pers.", { amount: currency(locale, 88) })}
            </p>
            <a
              className="link"
              href="https://www.airbnb.ca/rooms/1572751815882398571?check_in=2027-03-13&amp;check_out=2027-03-14&amp;adults=8"
            >
              {t("Voir le logement")}
            </a>
          </article>
        </div>
      </details>
      <footer>
        {t("Tarifs et horaires relevés le 5 décembre 2026, à reconfirmer avant la réservation.")}
      </footer>
    </main>
  );
}
