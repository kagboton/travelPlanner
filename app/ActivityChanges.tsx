"use client";

import { useLanguage } from "./Language";
import { currency } from "../lib/locale";
import type { Message } from "../lib/messages";
import { useState, useTransition, type ReactNode } from "react";
import type { Change } from "../lib/planning";
import { updatePlanning } from "./planning-actions";

const labels = {
  title: "Titre",
  description: "Description",
  place: "Lieu",
  budget: "Budget par personne",
  website: "Lien",
} as const;

export default function ActivityChanges({
  id,
  revision,
  changes,
  status,
  reaction,
}: {
  id: string;
  revision: number;
  changes: Change[][];
  status: ReactNode;
  reaction: ReactNode;
}) {
  const { locale, t } = useLanguage();
  function display(value: string | null, field: Change["field"]) {
    if (!value) return t("Non renseigné");
    return field === "budget" ? currency(locale, Number(value), true) : value;
  }
  const [visible, setVisible] = useState<Change[][] | null>(null);
  const [error, setError] = useState<Message | "">("");
  const [pending, startTransition] = useTransition();

  function showChanges() {
    setVisible(changes);
    const form = new FormData();
    form.set("operation", "seen");
    form.set("id", id);
    form.set("revision", String(revision));
    startTransition(async () => {
      setError(await updatePlanning("", form));
    });
  }

  return (
    <>
      <div className="activity-footer">
        <div className="activity-status">
          {status}
          {changes.length > 0 && (
            <button type="button" className="planning-badge changed activity-change" onClick={showChanges} disabled={pending}>
              {t("Modifiée")}
            </button>
          )}
        </div>
        {reaction && <div className="activity-reaction">{reaction}</div>}
      </div>
      {visible && (
        <section className="planning-changes" aria-label={t("Modifications de l’activité")}>
          <ul>
            {visible.flat().map(({ field, before, after }, index) => (
              <li key={index}>
                <strong>{t(labels[field])}</strong> · {display(before, field)} → {display(after, field)}
              </li>
            ))}
          </ul>
          {error && <p role="alert">{t(error)}</p>}
          <button type="button" className="planning-button" onClick={() => setVisible(null)}>{t("Fermer")}</button>
        </section>
      )}
    </>
  );
}
