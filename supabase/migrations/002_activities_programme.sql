begin;

create table voyage.trip_plan (
 singleton boolean primary key default true check (singleton),
 nights smallint check (nights in (5, 7)),
 voting_closed boolean not null default false
);
insert into voyage.trip_plan default values;

create table voyage.activities (
 id uuid primary key default gen_random_uuid(),
 author_id uuid references voyage.participants on delete set null,
 title text not null check (char_length(btrim(title)) between 1 and 100),
 description text not null default '' check (char_length(description) <= 1200),
 place text not null default '' check (char_length(place) <= 160),
 budget numeric(8,2) check (budget >= 0),
 website text not null default '' check (char_length(website) <= 2048),
 closes_at timestamptz,
 extended boolean not null default false,
 retained boolean not null default false,
 revision integer not null default 0 check (revision >= 0),
 scheduled_day smallint check (scheduled_day between 10 and 17),
 scheduled_time time(0),
 meeting text not null default '' check (char_length(meeting) <= 160),
 price numeric(8,2) check (price >= 0),
 transport text not null default '' check (char_length(transport) <= 160),
 note text not null default '' check (char_length(note) <= 1200),
 check ((scheduled_day is null) = (scheduled_time is null))
);
create index activities_author_idx on voyage.activities(author_id);

create table voyage.activity_votes (
 activity_id uuid references voyage.activities on delete cascade,
 participant_id uuid references voyage.participants on delete cascade,
 primary key (activity_id, participant_id)
);
create index activity_votes_participant_idx on voyage.activity_votes(participant_id);

create table voyage.activity_changes (
 activity_id uuid references voyage.activities on delete cascade,
 revision integer check (revision > 0),
 changes jsonb not null check (jsonb_typeof(changes) = 'array'),
 primary key (activity_id, revision)
);

create table voyage.activity_reads (
 activity_id uuid references voyage.activities on delete cascade,
 participant_id uuid references voyage.participants on delete cascade,
 revision integer not null check (revision > 0),
 primary key (activity_id, participant_id)
);
create index activity_reads_participant_idx on voyage.activity_reads(participant_id);

alter table voyage.trip_plan enable row level security;
alter table voyage.activities enable row level security;
alter table voyage.activity_votes enable row level security;
alter table voyage.activity_changes enable row level security;
alter table voyage.activity_reads enable row level security;

commit;
