create schema if not exists voyage;
revoke all on schema voyage from public;
create table voyage.participants (
 id uuid primary key default gen_random_uuid(),
 name text not null check(length(trim(name)) between 1 and 60),
 country text check(country ~ '^[A-Z]{2}$'),
 confirmed boolean not null default false,
 organizer boolean not null default false,
 invite_hash text unique,
 check(not confirmed or country is not null)
);
create unique index single_organizer on voyage.participants(organizer) where organizer;
create table voyage.sessions (
 digest text primary key,
 participant_id uuid not null references voyage.participants on delete cascade,
 expires_at timestamptz not null
);
create index on voyage.sessions(participant_id);
