"use client";

import { startTransition, useActionState, type FormEvent, type ReactNode } from "react";
import type { TripPoll as Poll } from "../lib/trip-polls";
import { useLanguage } from "./Language";
import { updatePoll } from "./poll-actions";

export type PollOption = { id: string; title: string; details?: ReactNode };

export default function TripPoll({ poll, options, confirmed, organizer, title }: {
  poll: Poll;
  options: PollOption[];
  confirmed: boolean;
  organizer: boolean;
  title: string;
}) {
  const { t } = useLanguage();
  const [error, action, pending] = useActionState(updatePoll, "");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    if (!submitter) return;
    const data = new FormData(event.currentTarget, submitter);
    startTransition(() => action(data));
  }

  return (
    <form className="trip-poll" onSubmit={submit} aria-label={title}>
      <input type="hidden" name="poll" value={poll.id} />
      <fieldset disabled={pending}>
        <div className="trip-poll-options" data-poll={poll.id}>
          {options.map((option) => {
            const votes = poll.votes.filter((vote) => vote.choice === option.id);
            const own = votes.some((vote) => vote.own);
            return (
              <article className="trip-poll-option" data-selected={own} key={option.id}>
                <h3>{option.title}</h3>
                {option.details}
                <p className="trip-poll-count">
                  {votes.length === 1 ? t("1 voix") : t("{count} voix", { count: votes.length })}
                  {own && <span className="planning-badge">{t("Ton choix")}</span>}
                </p>
                {votes.length > 0 && <p className="trip-poll-names">{votes.map(({ name }) => name).join(", ")}</p>}
                {confirmed && !poll.closed && (
                  <button className="planning-button trip-poll-choose" name="choice" value={option.id} type="submit"
                    disabled={own} aria-label={t("Choisir {option}", { option: option.title })}>
                    {own ? t("Choix enregistré") : t("Choisir cette option")}
                  </button>
                )}
              </article>
            );
          })}
        </div>
        <div className="trip-poll-footer">
          <p className="intro" aria-live="polite">
            {poll.closed && <>{t("Ce sondage est clôturé.")}{" "}</>}
            {poll.unanswered === 0 && poll.votes.length > 0
              ? t("Tout le monde a voté.")
              : t(poll.unanswered === 1 ? "1 personne n’a pas encore voté" : "{count} personnes n’ont pas encore voté", { count: poll.unanswered })}
          </p>
          {!confirmed && !poll.closed && (
            <a className="link" href="/?vue=participants#profil">{t("Confirme ta présence pour répondre au sondage.")}</a>
          )}
          {organizer && !poll.closed && (
            <details className="planning-editor">
              <summary>{t("Clôturer le sondage")}</summary>
              <button className="planning-button" name="operation" value="close" type="submit">{t("Confirmer la clôture")}</button>
            </details>
          )}
          {error && <p className="planning-error" role="alert">{t(error)}</p>}
        </div>
      </fieldset>
    </form>
  );
}
