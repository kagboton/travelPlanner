begin;

create table voyage.trip_polls (
 id text primary key check (id in ('package', 'sosua')),
 closed boolean not null default false
);
insert into voyage.trip_polls (id) values ('package'), ('sosua');

create table voyage.trip_poll_votes (
 poll_id text references voyage.trip_polls(id) on delete cascade,
 participant_id uuid references voyage.participants(id) on delete cascade,
 choice text not null,
 primary key (poll_id, participant_id),
 check (
   (poll_id = 'package' and choice in ('5', '7'))
   or (poll_id = 'sosua' and choice in ('two-nights', 'one-night-354', 'one-night-705', 'none'))
 )
);
create index trip_poll_votes_participant_idx on voyage.trip_poll_votes(participant_id);

alter table voyage.trip_polls enable row level security;
alter table voyage.trip_poll_votes enable row level security;

commit;
