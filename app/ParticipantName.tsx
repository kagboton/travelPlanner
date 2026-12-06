import type { Locale } from "../lib/locale";
import { translator } from "../lib/messages";
import type { Person } from "../lib/db";

export default function ParticipantName({ person, own, locale }: { person: Person; own: boolean; locale: Locale }) {
  const t = translator(locale);
  const regions = new Intl.DisplayNames([locale], { type: "region" });
  return (
    <span className="participant-name">
      {person.country && (
        <span role="img" aria-label={regions.of(person.country)} title={regions.of(person.country)}>
          {String.fromCodePoint(...Array.from(person.country, (letter) => 127397 + letter.charCodeAt(0)))}
        </span>
      )}
      <strong>{person.name}</strong>
      {own && <span className="participant-meta">{t("Moi")}</span>}
      {!person.confirmed && <span className="participant-meta">{t("En attente")}</span>}
    </span>
  );
}
