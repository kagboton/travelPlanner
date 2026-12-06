"use client";

import { useEffect, useState, type ReactNode } from "react";
import { formatTime, type Locale } from "../lib/locale";
import { translator } from "../lib/messages";
import { useLanguage } from "./Language";

export type ProgrammeEntry = {
  id: string;
  day: number;
  title: string;
  time: string;
  details: ReactNode;
};

const views = {
  carnet: "Carnet",
  timeline: "Frise",
  moments: "Par moments",
} as const;
type View = keyof typeof views;
const viewKey = "voyage_programme_view";

const moments = [
  { id: "morning", label: "Matin", start: 0, end: 12 },
  { id: "afternoon", label: "Après-midi", start: 12, end: 18 },
  { id: "evening", label: "Soir", start: 18, end: 24 },
] as const;

function EntryList({ entries, nextId, locale }: {
  entries: ProgrammeEntry[];
  nextId?: string;
  locale: Locale;
}) {
  const t = translator(locale);
  if (!entries.length) return <p className="intro">{t("Temps libre")}</p>;

  return (
    <ol className="programme-entries">
      {entries.map((entry) => {
        const isNext = entry.id === nextId;
        return (
          <li key={entry.id} className={isNext ? "programme-entry programme-entry-next" : "programme-entry"}>
            <details open={isNext || undefined}>
              <summary>
                <time dateTime={entry.time}>{formatTime(locale, entry.time)}</time>
                <span>{entry.title}</span>
                {isNext && <span className="programme-up-next">{t("Prochaine activité")}</span>}
              </summary>
              <div className="programme-entry-details">{entry.details}</div>
            </details>
          </li>
        );
      })}
    </ol>
  );
}

export default function ProgrammeViews({ days, today, entries, nextId, upcoming }: {
  days: { day: number; short: string; label: string }[];
  today: number | null;
  entries: ProgrammeEntry[];
  nextId?: string;
  upcoming?: ReactNode;
}) {
  const { locale, t } = useLanguage();
  const [view, setView] = useState<View>("carnet");
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(viewKey);
      if (saved === "carnet" || saved === "timeline" || saved === "moments") setView(saved);
    } catch {
      // View switching remains available when the browser blocks storage.
    }
  }, []);

  function chooseView(value: View) {
    setView(value);
    try {
      window.localStorage.setItem(viewKey, value);
    } catch {
      // The selection still applies to this visit.
    }
  }

  const day = days.find((date) => date.day === selected) ?? days.find((date) => date.day === today) ?? days[0];
  if (!day) return null;
  const dayEntries = entries.filter((entry) => entry.day === day.day);

  return (
    <section className="programme-browser" data-view={view} id="aujourdhui" aria-label={t("Programme")}>
      <div className="programme-view-picker" role="group" aria-label={t("Vue du programme")}>
        {(Object.keys(views) as View[]).map((value) => (
          <button type="button" key={value} aria-pressed={view === value} onClick={() => chooseView(value)}>
            {t(views[value])}
          </button>
        ))}
      </div>
      <div className="programme-date-picker" data-days={days.length} role="group" aria-label={t("Date du programme")}>
        {days.map((date) => (
          <button type="button" key={date.day} aria-label={date.day === today ? `${date.label} · ${t("Aujourd’hui")}` : date.label}
            aria-pressed={date.day === day.day} onClick={() => setSelected(date.day === today ? null : date.day)}>
            <span>{date.short}</span>
            <strong>{date.day}</strong>
            {date.day === today && <span className="programme-today-dot" aria-hidden="true" />}
          </button>
        ))}
      </div>
      <div className="programme-day-heading">
        <div aria-live="polite">
          {day.day === today && <p className="trip-date">{t("Aujourd’hui")}</p>}
          <h2 className="capitalize">{day.label}</h2>
        </div>
        {today !== null && today !== day.day && (
          <button type="button" className="planning-button" onClick={() => setSelected(null)}>{t("Aujourd’hui")}</button>
        )}
      </div>
      {day.day === today && upcoming}
      <div className={`programme-view programme-view-${view}`} key={day.day}>
        {view === "moments" ? moments.map(({ id, label, start, end }) => (
          <section className="programme-moment" data-moment={id} key={id}>
            <h3>{t(label)}</h3>
            <EntryList locale={locale} nextId={nextId} entries={dayEntries.filter(({ time }) => {
              const hour = Number(time.slice(0, 2));
              return hour >= start && hour < end;
            })} />
          </section>
        )) : <EntryList locale={locale} nextId={nextId} entries={dayEntries} />}
      </div>
    </section>
  );
}
