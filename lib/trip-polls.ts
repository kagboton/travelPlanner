import { db } from "./db";

export const pollChoices = {
  package: ["5", "7"],
  sosua: ["two-nights", "one-night-354", "one-night-705", "none"],
} as const;
export type PollId = keyof typeof pollChoices;

export type TripPoll = {
  id: PollId;
  closed: boolean;
  unanswered: number;
  votes: { choice: string; name: string; own: boolean }[];
};

export async function readTripPolls(personId: string) {
  const rows = await db()<TripPoll[]>`
    with confirmed as (
      select id, name from voyage.participants where confirmed
    )
    select poll.id, poll.closed,
      ((select count(*) from confirmed) - count(vote.participant_id))::int as unanswered,
      coalesce(jsonb_agg(
        jsonb_build_object('choice', vote.choice, 'name', person.name, 'own', person.id = ${personId}::uuid)
        order by lower(person.name), person.id
      ) filter (where vote.participant_id is not null), '[]'::jsonb) as votes
    from voyage.trip_polls poll
    left join (voyage.trip_poll_votes vote join confirmed person on person.id = vote.participant_id)
      on vote.poll_id = poll.id
    group by poll.id, poll.closed
  `;
  return Object.fromEntries(rows.map((poll) => [poll.id, poll])) as Record<PollId, TripPoll>;
}
