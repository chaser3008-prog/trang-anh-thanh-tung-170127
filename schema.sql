-- Run once in the SQL Editor of your own Supabase project.
create table public.wedding_rsvp (
  id bigint generated always as identity primary key,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  created_at timestamptz not null default now()
);
create table public.wedding_wishes (
  id bigint generated always as identity primary key,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  message text not null check (char_length(btrim(message)) between 1 and 500),
  created_at timestamptz not null default now()
);

alter table public.wedding_rsvp enable row level security;
alter table public.wedding_wishes enable row level security;
revoke all on public.wedding_rsvp, public.wedding_wishes from anon, authenticated;
grant insert (name) on public.wedding_rsvp to anon;
grant insert (name, message) on public.wedding_wishes to anon;
grant select (id, name, message) on public.wedding_wishes to anon;
grant usage on sequence public.wedding_rsvp_id_seq, public.wedding_wishes_id_seq to anon;

create policy rsvp_insert on public.wedding_rsvp for insert to anon with check (true);
create policy wishes_insert on public.wedding_wishes for insert to anon with check (true);
create policy wishes_read on public.wedding_wishes for select to anon using (true);
