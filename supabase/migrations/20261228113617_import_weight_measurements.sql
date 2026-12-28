-- One transaction per confirmed transfer. The caller retains table RLS and
-- needs an authenticated owner and an explicitly chosen dog.
create or replace function public.import_weight_measurements(
  p_owner uuid, p_dog uuid, p_entries jsonb, p_name text default null,
  p_birth date default null, p_breed text default null
) returns table (accepted uuid[], added integer, first_save boolean)
language plpgsql security invoker set search_path = ''
as $$
declare
  owner_id_ uuid := auth.uid();
  dog_name text;
  m record;
  inserted integer;
  empty_before boolean;
begin
  if owner_id_ is null or p_owner is distinct from owner_id_ or p_dog is null then
    raise exception 'owner_mismatch' using errcode = '42501';
  end if;
  if jsonb_typeof(p_entries) is distinct from 'array' or jsonb_array_length(p_entries) not between 1 and 2000 then
    raise exception 'invalid_measurements';
  end if;

  if p_name is not null then
    if length(trim(p_name)) not between 1 and 80 or length(p_breed) > 120 then
      raise exception 'invalid_dog';
    end if;
    insert into public.dogs (id,user_id,name,breed)
      values (p_dog,owner_id_,trim(p_name),p_breed) on conflict (id) do nothing;
    if found then
      insert into public.puppy_books (owner_id,dog_id,title,birth_date)
        values (owner_id_,p_dog,trim(p_name) || ' – kasvutarina',p_birth);
    end if;
  end if;

  select d.name into dog_name from public.dogs d
    where d.id = p_dog and d.user_id = owner_id_ for update;
  if not found or (p_name is not null and dog_name <> trim(p_name)) then
    raise exception 'dog_mismatch' using errcode = '42501';
  end if;

  select not exists (select 1 from public.weight_entries w
    where w.dog_id = p_dog and w.user_id = owner_id_) into empty_before;
  accepted := array[]::uuid[];
  added := 0;
  for m in select * from jsonb_to_recordset(p_entries) as r(id uuid, date date, weight numeric)
  loop
    if m.id is null or m.id = any(accepted) or m.date is null or
       m.date not between date '0001-01-01' and (now() at time zone 'UTC')::date + 1 or
       m.weight is null or m.weight <= 0 or m.weight > 200 or round(m.weight,2) <= 0 then
      raise exception 'invalid_measurement';
    end if;
    -- The stable source ID also covers a lost response after a commit.
    if exists (select 1 from public.weight_entries w where w.id=m.id) then
      if not exists (select 1 from public.weight_entries w where w.id=m.id
          and w.dog_id=p_dog and w.user_id=owner_id_ and w.date=m.date and w.weight=round(m.weight,2)) then
        raise exception 'measurement_changed';
      end if;
    elsif exists (select 1 from public.weight_entries w
      where w.dog_id=p_dog and w.user_id=owner_id_ and w.date=m.date and w.weight=round(m.weight,2)) then
      null; -- already recorded on this dog, with a different source ID
    else
      if exists (select 1 from public.weight_entries w where w.dog_id=p_dog
        and w.user_id=owner_id_ and w.date=m.date and not (w.id=any(accepted))) then
        raise exception 'day_conflict' using detail = m.date::text;
      end if;
      insert into public.weight_entries (id,user_id,dog_id,date,weight)
        values (m.id,owner_id_,p_dog,m.date,m.weight);
      get diagnostics inserted = row_count;
      if inserted <> 1 then raise exception 'missing_measurement'; end if;
      added := added + 1;
    end if;
    accepted := array_append(accepted,m.id);
  end loop;
  first_save := empty_before and added > 0;
  return next;
end;
$$;
revoke all on function public.import_weight_measurements(uuid,uuid,jsonb,text,date,text) from public, anon;
grant execute on function public.import_weight_measurements(uuid,uuid,jsonb,text,date,text) to authenticated;
