import { getLocale } from "../lib/request-locale";
import { translator } from "../lib/messages";
import { currency, formatTime, type Locale } from "../lib/locale";
import type { Activity, TripPlan } from "../lib/planning";
import PlanningForm from "./PlanningForm";

function dayLabel(day: number, locale: Locale) {
  return new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2027, 2, day)));
}

function ScheduleForm({ idea, days, locale }: { idea: Activity; days: number[]; locale: Locale }) {
  const t = translator(locale);
  const day = idea.scheduled_day ?? days[0];
  return (
    <PlanningForm operation="schedule" id={idea.id}>
      <label>{t("Jour")}
        <select name="day" defaultValue={days.includes(day) ? day : days[0]}>
          {days.map((value) => <option value={value} key={value}>{dayLabel(value, locale)}</option>)}
        </select>
      </label>
      <label>{t("Heure locale à Puerto Plata")}<input name="time" type="time" required defaultValue={idea.scheduled_time?.slice(0, 5)} /></label>
      <label>{t("Rendez-vous")}<input name="meeting" maxLength={160} defaultValue={idea.scheduled_day === null ? idea.place : idea.meeting} /></label>
      <label>{t("Prix par personne ($ CA)")}<input name="price" inputMode="decimal" maxLength={9} defaultValue={idea.scheduled_day === null ? idea.budget ?? "" : idea.price ?? ""} /></label>
      <label>{t("Transport")}<input name="transport" maxLength={160} defaultValue={idea.transport} /></label>
      <label>{t("Note")}<textarea name="note" maxLength={1200} defaultValue={idea.note} /></label>
      <button className="planning-button">{t("Enregistrer")}</button>
    </PlanningForm>
  );
}

export default async function Programme({ plan, ideas, organizer }: { plan: TripPlan; ideas: Activity[]; organizer: boolean }) {
  const locale = await getLocale();
  const t = translator(locale);
  const nights = plan.nights;
  const days = nights ? Array.from({ length: nights + 1 }, (_, index) => index + 10) : [];
  const retained = ideas.filter((idea) => idea.retained);
  const pending = retained.filter((idea) => idea.scheduled_day === null || !days.includes(idea.scheduled_day));
  const schedule = retained.filter((idea) => idea.scheduled_time !== null)
    .sort((first, second) => (first.scheduled_time ?? "").localeCompare(second.scheduled_time ?? "") ||
      first.title.localeCompare(second.title, locale));

  return (
    <main className="planning">
      <h1>{t("Programme")}</h1>
      <p className="intro">{nights ? t("10 au {day} mars 2027 · {nights} nuits", { day: 10 + nights, nights }) : t("Dates à confirmer")}</p>
      {organizer && (
        <PlanningForm key={nights} operation="package">
          <label>{t("Forfait")}
            <select name="nights" defaultValue={nights ?? ""} required>
              <option value="" disabled>{t("Choisir le forfait")}</option>
              <option value="5">{t("5 nuits · 10 au 15 mars")}</option>
              <option value="7">{t("7 nuits · 10 au 17 mars")}</option>
            </select>
          </label>
          <button className="planning-button">{t("Enregistrer le forfait")}</button>
        </PlanningForm>
      )}
      {organizer && nights && (pending.length > 0 || retained.length === 0) && (
        <section className="planning-card">
          <h2>{t("À planifier")}</h2>
          {!pending.length && <a className="link" href="/?vue=activites">{t("Choisir une activité dans Activités")}</a>}
          {pending.map((idea) => (
            <details className="planning-editor" key={idea.id}>
              <summary>{t("Planifier")} · {idea.title}</summary>
              <ScheduleForm idea={idea} days={days} locale={locale} />
            </details>
          ))}
        </section>
      )}
      <div className="planning-list">
        {days.map((day) => {
          const entries = schedule.filter((idea) => idea.scheduled_day === day);
          return (
            <section className="planning-card" key={day}>
              <h2 className="capitalize">{dayLabel(day, locale)}</h2>
              {entries.length === 0 && <p className="intro">{t("Temps libre")}</p>}
              {entries.map((idea) => {
                const details = [
                  [t("Rendez-vous"), idea.meeting],
                  [t("Prix par personne"), idea.price ? currency(locale, Number(idea.price), true) : null],
                  [t("Transport"), idea.transport],
                  [t("Note"), idea.note],
                ].filter(([, value]) => value);
                return (
                  <details className="planning-editor" key={idea.id}>
                    <summary>{formatTime(locale, idea.scheduled_time ?? "")} · {idea.title}</summary>
                    {details.map(([label, value]) => <p className="whitespace-pre-wrap" key={label}><strong>{label}</strong> · {value}</p>)}
                    {!details.length && <p>{t("Aucun détail ajouté.")}</p>}
                    {organizer && (
                      <details className="planning-editor">
                        <summary>{t("Modifier")}</summary>
                        <ScheduleForm idea={idea} days={days} locale={locale} />
                      </details>
                    )}
                  </details>
                );
              })}
            </section>
          );
        })}
      </div>
    </main>
  );
}
