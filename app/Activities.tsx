import { getLocale } from "../lib/request-locale";
import { translator } from "../lib/messages";
import { currency, type Locale } from "../lib/locale";
import type { Person } from "../lib/db";
import type { Activity, TripPlan } from "../lib/planning";
import ActivityChanges from "./ActivityChanges";
import VoteReminder from "./VoteReminder";
import PlanningForm from "./PlanningForm";

function ActivityFields({ idea, t }: { idea?: Activity; t: ReturnType<typeof translator> }) {
  return (
    <>
      <label>{t("Titre")}<input name="title" required maxLength={100} defaultValue={idea?.title} /></label>
      <details>
        <summary>{idea ? t("Détails") : t("Ajouter des détails")}</summary>
        <label>{t("Lieu")}<input name="place" maxLength={160} defaultValue={idea?.place} /></label>
        <label>{t("Budget par personne ($ CA)")}<input name="budget" inputMode="decimal" maxLength={9} defaultValue={idea?.budget ?? ""} /></label>
        <label>{t("Description")}<textarea name="description" maxLength={1200} defaultValue={idea?.description} /></label>
        <label>{t("Lien")}<input name="website" type="url" maxLength={2048} defaultValue={idea?.website} /></label>
      </details>
      <button className="planning-button">{idea ? t("Enregistrer") : t("Ajouter l’activité")}</button>
    </>
  );
}

function ActivityCard({ idea, me, plan, now, locale }: { idea: Activity; me: Person; plan: TripPlan; now: number; locale: Locale }) {
  const t = translator(locale);
  const remaining = idea.closes_at ? idea.closes_at.getTime() - now : 0;
  const closed = plan.voting_closed || Boolean(idea.closes_at && remaining <= 0);
  const open = Boolean(idea.closes_at && !closed);
  const draft = !idea.closes_at && !closed;
  const mine = me.confirmed && idea.author_id === me.id;
  const minutes = Math.max(0, Math.ceil(remaining / 60000));
  const count = idea.votes === 1 ? t("1 voix") : t("{count} voix", { count: idea.votes });
  const urgent = remaining <= 6 * 3600000;

  return (
    <article className="activity-post">
      <div className="activity-byline">
        <span className="activity-avatar" aria-hidden="true">{Array.from(idea.author?.trim() || "?")[0].toLocaleUpperCase("fr-CA")}</span>
        <p>{idea.author ?? t("Ancien participant")}{idea.author_id === me.id && <span> · {t("Moi")}</span>}</p>
      </div>
      <details className="activity-content">
        <summary className="planning-title">{idea.title}</summary>
        <div className="planning-details">
          {idea.place && <p>{idea.place}</p>}
          {idea.budget !== null && <p>{t("{amount} / pers.", { amount: currency(locale, Number(idea.budget), true) })}</p>}
          {idea.description && <p className="whitespace-pre-wrap">{idea.description}</p>}
          {idea.website && <a className="link break-all" href={idea.website} target="_blank" rel="noreferrer">{t("Voir le lien")}</a>}
          {!idea.place && idea.budget === null && !idea.description && !idea.website && <p>{t("Aucun détail ajouté.")}</p>}
        </div>
      </details>
      <ActivityChanges
        id={idea.id}
        revision={idea.revision}
        changes={idea.unread}
        status={
          <>
            {idea.retained && <span className="planning-badge">{t("Retenue")}</span>}
            {closed && <span className="planning-badge neutral">{t("Terminé")}</span>}
            {open && (
              <span className={urgent ? "planning-badge changed" : "planning-badge"}>
                {urgent ? t("Bientôt clos") : t("Ouvert")} · {t("{hours} h {minutes}", { hours: Math.floor(minutes / 60), minutes: String(minutes % 60).padStart(2, "0") })}
              </span>
            )}
          </>
        }
        reaction={open && me.confirmed ? (
          <PlanningForm operation="vote" id={idea.id}>
            <input type="hidden" name="vote" value={idea.voted ? "remove" : "add"} />
            <button className="activity-vote" aria-pressed={idea.voted} aria-label={`${idea.voted ? t("Retirer ma voix") : t("Soutenir")} · ${idea.title} · ${count}`}>
              <span aria-hidden="true">{idea.voted ? "♥" : "♡"}</span> {idea.votes}
            </button>
          </PlanningForm>
        ) : !draft && <span className="activity-vote-count">{count}</span>}
      />
      {(me.organizer || (mine && !idea.retained)) && (
        <details className="planning-editor">
          <summary>{t(me.organizer ? "Modifier l’activité" : "Modifier mon idée")}</summary>
          <PlanningForm key={idea.revision} operation="edit" id={idea.id} revision={idea.revision}>
            <ActivityFields idea={idea} t={t} />
          </PlanningForm>
        </details>
      )}
      <div className="planning-tools activity-actions">
        {mine && draft && (
          <PlanningForm operation="open" id={idea.id}><button className="planning-button">{t("Ouvrir le vote")}</button></PlanningForm>
        )}
        {(me.organizer || (mine && draft)) && (
          <details className="planning-editor">
            <summary>{t(me.organizer ? "Supprimer l’activité" : "Supprimer mon idée")}</summary>
            {idea.scheduled_day !== null && <p>{t("L’activité sera aussi retirée du programme.")}</p>}
            <PlanningForm operation="delete" id={idea.id}><button className="planning-button">{t("Confirmer la suppression")}</button></PlanningForm>
          </details>
        )}
        {me.organizer && idea.closes_at && !plan.voting_closed && !idea.extended && !idea.retained && (
          <PlanningForm operation="extend" id={idea.id}><button className="planning-button">{t("Prolonger de 24 h")}</button></PlanningForm>
        )}
        {me.organizer && open && idea.closes_at && (
          <>
            <VoteReminder title={idea.title} deadline={idea.closes_at.toISOString()} />
            <details className="planning-editor">
              <summary>{t("Clôturer ce vote")}</summary>
              <PlanningForm operation="close-vote" id={idea.id}>
                <button className="planning-button">{t("Confirmer la clôture")}</button>
              </PlanningForm>
            </details>
          </>
        )}
        {me.organizer && closed && (
          <PlanningForm operation={idea.retained ? "reopen" : "retain"} id={idea.id} revision={idea.revision}>
            <button className="planning-button">{idea.retained ? t("Rouvrir pour correction") : t("Retenir")}</button>
          </PlanningForm>
        )}
      </div>
    </article>
  );
}

export default async function Activities({ me, plan, ideas }: { me: Person; plan: TripPlan; ideas: Activity[] }) {
  const locale = await getLocale();
  const t = translator(locale);
  const now = Date.now();
  return (
    <main className="planning activity-feed">
      <h1>{t("Activités")}</h1>
      {!me.confirmed && (
        <p className="intro"><a className="link" href="/?vue=participants#profil">{t("Confirme ta présence pour proposer et voter.")}</a></p>
      )}
      {me.confirmed && (
        <details className="planning-editor activity-compose">
          <summary>{t("Proposer une activité")}</summary>
          <PlanningForm operation="create"><ActivityFields t={t} /></PlanningForm>
        </details>
      )}
      {ideas.length ? (
        <div className="activity-posts">
          {ideas.map((idea) => <ActivityCard key={idea.id} idea={idea} me={me} plan={plan} now={now} locale={locale} />)}
        </div>
      ) : <p className="intro">{t("Aucune activité proposée.")}</p>}
    </main>
  );
}
