create table public.research_auction_snapshots (
  owner_id uuid not null references auth.users(id) on delete cascade,
  event_key text not null check (event_key ~ '^wa-[a-z0-9.-]+$' and char_length(event_key) <= 180),
  county_key text not null check (county_key ~ '^[a-z]+(-[a-z]+)*$'),
  parcel_key text not null check (char_length(parcel_key) between 1 and 80),
  as_of timestamptz not null,
  inserted_at timestamptz not null default now(),
  payload jsonb not null,
  primary key (owner_id, event_key, as_of),
  check ((jsonb_typeof(payload) = 'object'
    and payload->>'mode' = 'auction'
    and payload->>'id' = event_key
    and payload->>'parcel' = parcel_key
    and lower(payload->>'county') = county_key
    and jsonb_typeof(payload->'notice') = 'object'
    and jsonb_typeof(payload->'notice'->'observations') = 'array') is true)
);

-- Latest snapshot per event, not per parcel. History remains append-only.
alter table public.research_auction_snapshots enable row level security;
revoke all on public.research_auction_snapshots from public, anon, authenticated, service_role;
grant select on public.research_auction_snapshots to authenticated;
grant select, insert on public.research_auction_snapshots to service_role;
create policy "research_snapshot_read_own"
on public.research_auction_snapshots for select to authenticated
using ((select auth.uid()) = owner_id and coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false) = false);

create index research_auction_snapshots_by_parcel
on public.research_auction_snapshots (owner_id, county_key, parcel_key, as_of desc);
create view public.research_auction_latest with (security_invoker=true) as
select distinct on (owner_id, event_key)
  owner_id, event_key, county_key, parcel_key, as_of, payload
from public.research_auction_snapshots
order by owner_id, event_key, as_of desc;
revoke all on public.research_auction_latest from public, anon, authenticated, service_role;
grant select on public.research_auction_latest to authenticated, service_role;
