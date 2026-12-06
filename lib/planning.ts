import { db } from "./db";

export type ActivityFields = {
  title: string;
  description: string;
  place: string;
  budget: string | null;
  website: string;
};

export type Change = {
  field: keyof ActivityFields;
  before: string | null;
  after: string | null;
};

export type Activity = ActivityFields & {
  id: string;
  author_id: string | null;
  author: string | null;
  closes_at: Date | null;
  extended: boolean;
  retained: boolean;
  revision: number;
  votes: number;
  voted: boolean;
  unread: Change[][];
  scheduled_day: number | null;
  scheduled_time: string | null;
  meeting: string;
  price: string | null;
  transport: string;
  note: string;
};

export type TripPlan = { nights: number | null; voting_closed: boolean };

export async function hasActivityChanges(personId: string) {
  const [row] = await db()<[{ unread: boolean }]>`
    select exists (
      select 1 from voyage.activities a
      left join voyage.activity_reads r on r.activity_id = a.id and r.participant_id = ${personId}
      where a.author_id is distinct from ${personId}::uuid
        and a.revision > coalesce(r.revision, 0)
    ) as unread
  `;
  return row.unread;
}

export async function readActivities(personId: string) {
  return db()<Activity[]>`
    select a.*, p.name as author, v.votes, v.voted, c.unread
    from voyage.activities a
    left join voyage.participants p on p.id = a.author_id
    left join voyage.activity_reads r on r.activity_id = a.id and r.participant_id = ${personId}
    cross join lateral (
      select count(*)::int as votes, coalesce(bool_or(participant_id = ${personId}), false) as voted
      from voyage.activity_votes where activity_id = a.id
    ) v
    cross join lateral (
      select coalesce(jsonb_agg(changes order by revision), '[]'::jsonb) as unread
      from voyage.activity_changes
      where activity_id = a.id and a.author_id is distinct from ${personId}::uuid
        and revision > coalesce(r.revision, 0)
    ) c
    order by v.votes desc, lower(a.title), a.id
  `;
}

export async function readTripPlan() {
  const [plan] = await db()<[TripPlan]>`select nights, voting_closed from voyage.trip_plan`;
  return plan;
}
