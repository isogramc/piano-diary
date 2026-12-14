-- =====================================================================
-- Piano Diary - Supabase database setup
-- Paste this whole file into Supabase > SQL Editor > New query, then Run.
-- It is safe to run again: it updates functions and rules in place.
-- =====================================================================

-- ---------- Tables ----------

-- One row per user, created automatically at signup.
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null default '' check (char_length(full_name) <= 100),
  avatar_url  text not null default '' check (char_length(avatar_url) <= 500),
  created_at  timestamptz not null default now()
);

-- A song is a folder for the tracks you record while learning it.
create table if not exists public.songs (
  id           bigint generated always as identity primary key,
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title        text not null check (char_length(title) between 1 and 120),
  description  text not null default '' check (char_length(description) <= 500),
  genre        text not null default '' check (char_length(genre) <= 60),
  image        text not null default '' check (char_length(image) <= 1000),
  created_at   timestamptz not null default now()
);
create index if not exists songs_user_id_idx on public.songs (user_id);

-- A recorded take: which notes, when each started and how long it was held (seconds).
create table if not exists public.tracks (
  id              bigint generated always as identity primary key,
  song_id         bigint not null references public.songs (id) on delete cascade,
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  instructions    text not null default '' check (char_length(instructions) <= 200),
  notes           text[] not null check (cardinality(notes) between 1 and 2000),
  times           double precision[] not null,
  durations       double precision[] not null,
  is_challenge    boolean not null default false,
  challenge_date  text check (char_length(challenge_date) <= 40),
  solution        text[] not null default '{}',
  solved          boolean not null default false,
  created_at      timestamptz not null default now(),
  constraint tracks_lengths_match check (
    cardinality(times) = cardinality(notes) and cardinality(durations) = cardinality(notes)
  )
);
create index if not exists tracks_song_id_idx on public.tracks (song_id);
create index if not exists tracks_user_id_idx on public.tracks (user_id);

-- ---------- Security rules (row level security) ----------
-- The app talks to the database directly, so these rules are what keep data safe.

alter table public.profiles enable row level security;
alter table public.songs    enable row level security;
alter table public.tracks   enable row level security;

grant select, update on public.profiles to authenticated;
grant select on public.songs to anon, authenticated;
grant insert, update, delete on public.songs to authenticated;
grant select, insert, update, delete on public.tracks to authenticated;

-- Profiles: you can see and edit only your own.
drop policy if exists "profiles: read own" on public.profiles;
create policy "profiles: read own" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Songs: everyone can browse them (the home page shows recent songs);
-- only the owner can add, change or delete.
drop policy if exists "songs: anyone can read" on public.songs;
create policy "songs: anyone can read" on public.songs
  for select to anon, authenticated using (true);

drop policy if exists "songs: insert own" on public.songs;
create policy "songs: insert own" on public.songs
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "songs: update own" on public.songs;
create policy "songs: update own" on public.songs
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "songs: delete own" on public.songs;
create policy "songs: delete own" on public.songs
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Tracks: private to their owner, and only allowed on your own songs.
drop policy if exists "tracks: read own" on public.tracks;
create policy "tracks: read own" on public.tracks
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "tracks: insert own" on public.tracks;
create policy "tracks: insert own" on public.tracks
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.songs s where s.id = song_id and s.user_id = (select auth.uid()))
  );

drop policy if exists "tracks: update own" on public.tracks;
create policy "tracks: update own" on public.tracks
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.songs s where s.id = song_id and s.user_id = (select auth.uid()))
  );

drop policy if exists "tracks: delete own" on public.tracks;
create policy "tracks: delete own" on public.tracks
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ---------- Example songs ----------
-- Edit this function to change what new users start with.

create or replace function public.add_starter_songs(target_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_song bigint;
begin
  insert into public.songs (user_id, title, description, genre)
  values (target_user, 'Twinkle Twinkle Little Star', 'A first melody for the right hand', 'nursery rhyme')
  returning id into new_song;
  insert into public.tracks (song_id, user_id, instructions, notes, times, durations)
  values (new_song, target_user, 'right hand, start with your thumb on C',
    array['C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4', 'F4', 'F4', 'E4', 'E4', 'D4', 'D4', 'C4']::text[],
    array[0, 0.5, 1, 1.5, 2, 2.5, 3, 4, 4.5, 5, 5.5, 6, 6.5, 7]::double precision[],
    array[0.46, 0.46, 0.46, 0.46, 0.46, 0.46, 0.92, 0.46, 0.46, 0.46, 0.46, 0.46, 0.46, 1.0]::double precision[]);

  insert into public.songs (user_id, title, description, genre)
  values (target_user, 'Ode to Joy', 'Beethoven''s famous theme, five-finger position', 'classical')
  returning id into new_song;
  insert into public.tracks (song_id, user_id, instructions, notes, times, durations)
  values (new_song, target_user, 'right hand, thumb on C',
    array['E4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4', 'C4', 'C4', 'D4', 'E4', 'E4', 'D4', 'D4']::text[],
    array[0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.75, 7]::double precision[],
    array[0.46, 0.46, 0.46, 0.46, 0.46, 0.46, 0.46, 0.46, 0.46, 0.46, 0.46, 0.46, 0.69, 0.23, 1.0]::double precision[]);

  insert into public.songs (user_id, title, description, genre)
  values (target_user, 'Scale practice', 'Warm-ups to play before the daily challenge', 'exercise')
  returning id into new_song;
  insert into public.tracks (song_id, user_id, instructions, notes, times, durations)
  values (new_song, target_user, 'C major scale up and down, right hand',
    array['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4', 'B3', 'A3', 'G3', 'F3', 'E3', 'D3', 'C3']::text[],
    array[0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7]::double precision[],
    array[0.46, 0.46, 0.46, 0.46, 0.46, 0.46, 0.46, 0.46, 0.46, 0.46, 0.46, 0.46, 0.46, 0.46, 1.0]::double precision[]);
  insert into public.tracks (song_id, user_id, instructions, notes, times, durations)
  values (new_song, target_user, 'C major arpeggio, slowly',
    array['C3', 'E3', 'G3', 'C4', 'G3', 'E3', 'C3']::text[],
    array[0, 0.75, 1.5, 2.25, 3, 3.75, 4.5]::double precision[],
    array[0.69, 0.69, 0.69, 0.69, 0.69, 0.69, 1.0]::double precision[]);
end;
$$;

-- Only the database itself may call this directly.
revoke all on function public.add_starter_songs(uuid) from public, anon, authenticated;

-- "Add example songs" button: for a logged-in user who has no songs.
create or replace function public.add_example_songs()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'Please log in first.' using errcode = '28000';
  end if;
  if exists (select 1 from public.songs where user_id = me) then
    raise exception 'You already have songs.' using errcode = 'P0001';
  end if;
  perform public.add_starter_songs(me);
end;
$$;

revoke all on function public.add_example_songs() from public, anon;
grant execute on function public.add_example_songs() to authenticated;

-- ---------- New user setup ----------
-- Runs whenever someone signs up: creates their profile and example songs.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 100),
    left(coalesce(new.raw_user_meta_data ->> 'avatar_url', ''), 500)
  )
  on conflict (id) do nothing;

  -- Never let a problem with the example songs block a signup.
  begin
    perform public.add_starter_songs(new.id);
  exception when others then
    raise warning 'Could not add starter songs for %: %', new.id, sqlerrm;
  end;

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
