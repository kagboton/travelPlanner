export default function Voyage({ confirmed }: { confirmed: boolean }) {
  return (
    <main>
      <div className="hero">
        <div className="art" aria-hidden="true"></div>
        <h1>
          Puerto Plata <em>entre amis</em>
        </h1>
        <p>Mars 2027 · Départ de Montréal · 8 à 10 amis</p>
      </div>
      <section aria-labelledby="hotel">
        <h2 id="hotel">Senator Puerto Plata All Inclusive</h2>
        <section className="flights" aria-labelledby="flights">
          <h3 id="flights">Vols Air Transat</h3>
          <p>
            <b>Aller</b> · YUL 06 h 45 → POP 11 h 55
          </p>
          <p>
            <b>Retour</b> · POP 12 h 15 → YUL 16 h 30
          </p>
          <p className="flight-note">
            Heures locales. Premier bagage enregistré et transfert inclus.
          </p>
          <p className="flight-note">
            <b>5 nuits</b> · Horaires à confirmer.
          </p>
        </section>
        <p className="intro">Prix en CAD par personne, en occupation double.</p>
        <div className="cards">
          <article className="card">
            <div>
              <h3 className="nights">5 nuits</h3>
              <p className="date">10 au 15 mars 2027</p>
            </div>
            <p className="price">
              <small>Dès</small>
              <strong className="amount">1 339 $</strong>
              <small>/ personne</small>
            </p>
          </article>
          <article className="card long">
            <div>
              <h3 className="nights">7 nuits</h3>
              <p className="date">10 au 17 mars 2027</p>
            </div>
            <p className="price">
              <small>Dès</small>
              <strong className="amount">1 579 $</strong>
              <small>/ personne</small>
            </p>
          </article>
        </div>
        <p className="compare">2 nuits de plus pour 240 $/pers.</p>
        <a className="join block text-center" href="/?vue=participants#profil">
          {confirmed ? "Mon profil" : "Je participe"}
        </a>
      </section>
      <section className="more">
        <h2>Escapade facultative à Sosúa</h2>
        <p className="intro">
          En supplément au forfait hôtel. Coût partagé entre 8 adultes.
        </p>
        <div className="stays">
          <article className="stay">
            <h3>2 nuits · 12 au 14 mars</h3>
            <p>
              933 $ au total
              <br />≈ 117 $/pers.
            </p>
          </article>
          <article className="stay">
            <h3>1 nuit · 13 au 14 mars</h3>
            <p>
              354 $ au total
              <br />≈ 44 $/pers.
            </p>
            <a
              className="link"
              href="https://www.airbnb.ca/rooms/37830951?check_in=2027-03-13&amp;check_out=2027-03-14&amp;adults=8"
            >
              Voir le logement
            </a>
          </article>
          <article className="stay">
            <h3>1 nuit · 13 au 14 mars</h3>
            <p>
              705 $ au total
              <br />≈ 88 $/pers.
            </p>
            <a
              className="link"
              href="https://www.airbnb.ca/rooms/1572751815882398571?check_in=2027-03-13&amp;check_out=2027-03-14&amp;adults=8"
            >
              Voir le logement
            </a>
          </article>
        </div>
      </section>
      <footer>
        Tarifs et horaires relevés le 5 décembre 2026, à reconfirmer avant la
        réservation.
      </footer>
    </main>
  );
}
