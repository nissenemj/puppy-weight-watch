-- A single dog diary, including dogs without a book. Books and stories read
-- the same rows. The client generates each id once, including for imports.
create table public.socialization_observations (
  user_id uuid not null references auth.users(id) on delete cascade,
  dog_id uuid not null references public.dogs(id) on delete cascade,
  id uuid not null,
  day date not null check (day between date '0001-01-01' and (timezone('Pacific/Kiritimati', now()))::date),
  activity text not null check (activity in (
    'passerby','guest','children','hat','dog','play','cat','donkey','door','hoover',
    'surface','umbrella','bike','carts','car','bus','paw','brush','harness','vet'
  )),
  response smallint not null check (response between 0 and 3),
  easy boolean not null,
  note varchar(140) not null default '',
  created_at timestamptz not null default now(),
  primary key (user_id,id)
);
create index socialization_observations_dog on public.socialization_observations(dog_id,user_id,id);
alter table public.socialization_observations enable row level security;
revoke all on table public.socialization_observations from public, anon, authenticated;
grant select, delete on table public.socialization_observations to authenticated;
grant insert (user_id, dog_id, id, day, activity, response, easy, note)
  on table public.socialization_observations to authenticated;

-- The ownership check applies both to existing and proposed rows.
-- Observations are immutable. Replays use the primary key, never UPDATE.
create policy "owner and dog must both match"
on public.socialization_observations for all to authenticated
using (
  user_id = (select auth.uid())
  and coalesce((select auth.jwt() ->> 'is_anonymous'), 'false') <> 'true'
  and exists (
    select 1 from public.dogs d
    where d.id = socialization_observations.dog_id and d.user_id = (select auth.uid())
  )
);
