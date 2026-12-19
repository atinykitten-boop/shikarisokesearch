begin;

-- Owner-only unsent drafts. No outbound delivery, approval or signing state.
create table public.property_chat_drafts (
  owner_id uuid not null references auth.users(id) on delete cascade,
  property_key text not null check (property_key ~ '^PRACTICE(-[2-7])?$'),
  message text not null check (char_length(message) between 1 and 4000 and btrim(message) <> ''),
  amount text not null default '' check (amount = '' or amount ~ '^[0-9]{1,12}(\.[0-9]{0,2})?$' or amount ~ '^\.[0-9]{1,2}$'),
  recipient text not null default '' check (char_length(recipient) <= 160),
  updated_at timestamptz not null default now(),
  primary key (owner_id, property_key)
);

alter table public.property_chat_drafts enable row level security;
revoke all on table public.property_chat_drafts from public, anon, authenticated;
grant select, insert, update on table public.property_chat_drafts to authenticated;

create policy "Read own drafts"
  on public.property_chat_drafts for select to authenticated
  using ((select auth.uid()) = owner_id and not coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false));

create policy "Insert own drafts"
  on public.property_chat_drafts for insert to authenticated
  with check ((select auth.uid()) = owner_id and not coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false));

create policy "Update own drafts"
  on public.property_chat_drafts for update to authenticated
  using ((select auth.uid()) = owner_id and not coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false))
  with check ((select auth.uid()) = owner_id and not coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false));

commit;
