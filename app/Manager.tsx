"use client";

import { useLanguage } from "./Language";
import { useActionState, useRef, useState } from "react";
import { manage } from "./actions";
import type { Person } from "../lib/db";
import ParticipantName from "./ParticipantName";

const icons = {
  renew: "M20 7v5h-5M4 17v-5h5m-4.1-3a7.5 7.5 0 0 1 12.4-2.3L20 12M4 12l2.7 5.3A7.5 7.5 0 0 0 19.1 15",
  replace: "M4 7h15l-4-4m4 4-4 4M20 17H5l4-4m-4 4 4 4",
  remove: "M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5",
};

function ActionIcon({ kind }: { kind: keyof typeof icons }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[kind]} />
    </svg>
  );
}

export default function Manager({ people, ownId }: { people: (Person & { invitation_pending: boolean })[]; ownId: string }) {
  const { locale, t } = useLanguage();
  const [result, action, pending] = useActionState(manage, "");
  const [replacement, setReplacement] = useState<string | null>(null);
  const linkInput = useRef<HTMLInputElement>(null);
  const [copyFeedback, setCopyFeedback] = useState<{ link: string; copied: boolean } | null>(null);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(result);
      setCopyFeedback({ link: result, copied: true });
    } catch {
      linkInput.current?.focus();
      linkInput.current?.select();
      setCopyFeedback({ link: result, copied: false });
    }
  }

  return (
    <section aria-label={t("Gérer les invitations")}>
      <details className="participant-add">
        <summary>{t("Ajouter un ami")}</summary>
        <form action={action}>
          <label>{t("Prénom ou surnom")}<input required name="name" maxLength={60} /></label>
          <button className="planning-button" name="action" value="add" disabled={pending}>{t("Créer le lien")}</button>
        </form>
      </details>
      {result.startsWith("http") ? (
        <div className="invitation-link">
          <label>
            {t("Lien individuel à copier")}
            <input ref={linkInput} readOnly value={result} onFocus={(event) => event.target.select()} />
          </label>
          <button type="button" className="planning-button" onClick={copyLink}>{t("Copier le lien")}</button>
          <p role="status">
            {copyFeedback?.link === result && t(copyFeedback.copied ? "Lien copié." : "Le lien est sélectionné. Tu peux le copier manuellement.")}
          </p>
        </div>
      ) : result && <p role="status">{t("Invitation supprimée.")}</p>}
      <ul className="participant-list">
        {people.map((person) => {
          const replacing = replacement === person.id;
          return (
            <li key={person.id}>
              <div className="participant-row">
                <div className="invitation-person">
                  <ParticipantName person={person} own={person.id === ownId} locale={locale} />
                  {!person.organizer && (
                    <div className="invitation-status">
                      {person.confirmed && <span className="planning-badge">{t("Présence confirmée")}</span>}
                      {(person.invitation_pending || !person.confirmed) && (
                        <span className="planning-badge neutral">{t(person.invitation_pending ? "Lien créé" : "Lien ouvert")}</span>
                      )}
                    </div>
                  )}
                </div>
                {!person.organizer && (
                  <div className="participant-actions">
                    <form action={action}>
                      <input type="hidden" name="id" value={person.id} />
                      <button className="participant-icon" name="action" value="renew" disabled={pending}
                        aria-label={t("Renouveler le lien de {name}", { name: person.name })} title={t("Renouveler le lien")}>
                        <ActionIcon kind="renew" />
                      </button>
                    </form>
                    <button className="participant-icon" type="button" aria-expanded={replacing}
                      aria-label={t("Remplacer {name}", { name: person.name })} title={t("Remplacer cet ami")}
                      disabled={pending} onClick={() => setReplacement(replacing ? null : person.id)}>
                      <ActionIcon kind="replace" />
                    </button>
                    <form action={action} onSubmit={(event) => {
                      if (!window.confirm(t("Supprimer {name} du groupe ?", { name: person.name }))) event.preventDefault();
                    }}>
                      <input type="hidden" name="id" value={person.id} />
                      <button className="participant-icon" name="action" value="remove" disabled={pending}
                        aria-label={t("Supprimer {name}", { name: person.name })} title={t("Supprimer cet ami")}>
                        <ActionIcon kind="remove" />
                      </button>
                    </form>
                  </div>
                )}
              </div>
              {replacing && !person.organizer && (
                <form action={action} className="participant-replace">
                  <input type="hidden" name="id" value={person.id} />
                  <label>{t("Prénom du remplaçant")}<input required name="name" maxLength={60} /></label>
                  <button className="planning-button" name="action" value="replace" disabled={pending}>{t("Remplacer cet ami")}</button>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
