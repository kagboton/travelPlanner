import { getLocale } from "../lib/request-locale";
import { translator } from "../lib/messages";
import { currency, formatTime, type Locale } from "../lib/locale";
import { isTripDay, tripClock } from "../lib/trip-clock";
import type { Activity, TripPlan } from "../lib/planning";
import PlanningForm from "./PlanningForm";
import ProgrammeViews from "./ProgrammeViews";

function dayLabel(day: number, locale: Locale) {
  return new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2027, 2, day)));
}

function MeetingMap({ meeting, label }: { meeting: string; label: string }) {
  if (!meeting.trim()) return null;
  const map = new URL("https://www.google.com/maps/search/");
  map.search = new URLSearchParams({ api: "1", query: meeting }).toString();
  return <a className="link" href={map.href} target="_blank" rel="noreferrer">{label}</a>;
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
  const schedule = retained
    .flatMap((idea) => {
      const { scheduled_day, scheduled_time } = idea;
      return isTripDay(scheduled_day, nights) && scheduled_time
        ? [{ ...idea, scheduled_day, scheduled_time }]
        : [];
    })
    .sort((first, second) => first.scheduled_day - second.scheduled_day ||
      first.scheduled_time.localeCompare(second.scheduled_time) ||
      first.title.localeCompare(second.title, locale));
  const clock = tripClock(new Date());
  const today = isTripDay(clock.marchDay, nights) ? clock.marchDay : null;
  const next = today === null ? undefined : schedule.find(({ scheduled_day, scheduled_time }) =>
    scheduled_day > today || (scheduled_day === today && scheduled_time >= clock.time),
  );

  function entryDetails(idea: Activity) {
    const details = [
      [t("Rendez-vous"), idea.meeting],
      [t("Prix par personne"), idea.price ? currency(locale, Number(idea.price), true) : null],
      [t("Transport"), idea.transport],
      [t("Note"), idea.note],
    ].filter(([, value]) => value);
    return (
      <>
        {details.map(([label, value]) => <p className="whitespace-pre-wrap" key={label}><strong>{label}</strong> · {value}</p>)}
        {!details.length && <p>{t("Aucun détail ajouté.")}</p>}
        <MeetingMap meeting={idea.meeting} label={t("Chercher sur la carte")} />
      </>
    );
  }

  const nextCard = next && (
    <div className="programme-next">
      <p className="intro">{t("Prochaine activité")} · {t("Heure locale à Puerto Plata")}</p>
      <h2>{next.title}</h2>
      <p>{next.scheduled_day !== today && `${dayLabel(next.scheduled_day, locale)} · `}{formatTime(locale, next.scheduled_time)}</p>
      {next.meeting && <p><strong>{t("Rendez-vous")}</strong> · {next.meeting}</p>}
      <MeetingMap meeting={next.meeting} label={t("Chercher sur la carte")} />
    </div>
  );

  function renderDay(day: number) {
    const entries = schedule.filter((idea) => idea.scheduled_day === day);
    return (
      <section className="planning-card" key={day}>
        <h2 className="capitalize">{dayLabel(day, locale)}</h2>
        {entries.length === 0 && <p className="intro">{t("Temps libre")}</p>}
        {entries.map((idea) => (
          <details className="planning-editor" key={idea.id}>
            <summary>{formatTime(locale, idea.scheduled_time)} · {idea.title}</summary>
            {entryDetails(idea)}
            <details className="planning-editor">
              <summary>{t("Modifier")}</summary>
              <ScheduleForm idea={idea} days={days} locale={locale} />
            </details>
          </details>
        ))}
      </section>
    );
  }

  const dateRange = nights ? t("10 au {day} mars 2027 · {nights} nuits", { day: 10 + nights, nights }) : t("Dates à confirmer");

  if (!organizer) {
    const shortDay = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
    return (
      <main className="planning">
        <h1>{t("Programme")}</h1>
        <p className="intro">{dateRange}</p>
        <ProgrammeViews
          days={days.map((day) => ({ day, short: shortDay.format(new Date(Date.UTC(2027, 2, day))), label: dayLabel(day, locale) }))}
          today={today}
          entries={schedule.map((idea) => ({
            id: idea.id,
            day: idea.scheduled_day,
            title: idea.title,
            time: idea.scheduled_time,
            details: entryDetails(idea),
          }))}
          nextId={next?.id}
          upcoming={next?.scheduled_day !== today ? nextCard : null}
        />
      </main>
    );
  }

  return (
    <main className="planning">
      <h1>{t("Programme")}</h1>
      <p className="intro">{dateRange}</p>
      {today !== null && (
        <section className="programme-today" id="aujourdhui" aria-label={t("Aujourd’hui")}>
          <p className="trip-date">{t("Aujourd’hui")}</p>
          {nextCard}
          {renderDay(today)}
        </section>
      )}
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
      {nights && (pending.length > 0 || retained.length === 0) && (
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
      {today === null ? (
        <div className="planning-list">{days.map(renderDay)}</div>
      ) : (
        <details className="planning-editor programme-other-days">
          <summary>{t("Tous les autres jours")}</summary>
          <div className="planning-list">{days.filter((day) => day !== today).map(renderDay)}</div>
        </details>
      )}
    </main>
  );
}
