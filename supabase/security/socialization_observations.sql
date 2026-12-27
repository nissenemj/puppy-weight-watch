-- Only synthetic IDs are used. Successful checks roll back their test data,
-- as does any unexpected error. Run as the database owner.
do $test$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  first_dog uuid := gen_random_uuid();
  second_dog uuid := gen_random_uuid();
  other_dog uuid := gen_random_uuid();
  obs uuid := gen_random_uuid();
  n integer;
begin
  if has_table_privilege('anon','public.socialization_observations','SELECT,INSERT,UPDATE,DELETE')
    or has_any_column_privilege('authenticated','public.socialization_observations','UPDATE')
    or has_column_privilege('authenticated','public.socialization_observations','created_at','INSERT')
  then raise exception 'unexpected grants'; end if;
  begin
    insert into auth.users(id) values(a),(b);
    insert into public.dogs(id,user_id,name) values
      (first_dog,a,'Test'),(second_dog,a,'Test'),(other_dog,b,'Test');
    perform set_config('request.jwt.claim.sub',a::text,true);
    perform set_config('request.jwt.claims',json_build_object('sub',a,'role','authenticated','is_anonymous',false)::text,true);
    set local role authenticated;
    insert into public.socialization_observations (user_id,dog_id,id,day,activity,response,easy,note)
      values(a,first_dog,obs,current_date,'play',1,false,'check'),
            (a,second_dog,gen_random_uuid(),current_date,'dog',2,true,'check');
    select count(*) into n from public.socialization_observations where dog_id=first_dog;
    if n<>1 then raise exception 'bad dog scope'; end if;
    begin
      insert into public.socialization_observations (user_id,dog_id,id,day,activity,response,easy)
        values(a,second_dog,obs,current_date,'play',1,false);
      raise exception 'replay allowed';
    exception when unique_violation then null; end;
    begin
      insert into public.socialization_observations (user_id,dog_id,id,day,activity,response,easy)
        values(a,other_dog,gen_random_uuid(),current_date,'play',1,false);
      raise exception 'wrong dog allowed';
    exception when insufficient_privilege then null; end;
    begin
      insert into public.socialization_observations (user_id,dog_id,id,day,activity,response,easy)
        values(b,first_dog,gen_random_uuid(),current_date,'play',1,false);
      raise exception 'wrong owner allowed';
    exception when insufficient_privilege then null; end;
    perform set_config('request.jwt.claim.sub',b::text,true);
    perform set_config('request.jwt.claims',json_build_object('sub',b,'role','authenticated')::text,true);
    if exists(select from public.socialization_observations where id=obs) then raise exception 'cross-owner read'; end if;
    delete from public.socialization_observations where id=obs;
    if found then raise exception 'cross-owner delete'; end if;
    perform set_config('request.jwt.claim.sub',a::text,true);
    perform set_config('request.jwt.claims',json_build_object('sub',a,'is_anonymous',true)::text,true);
    if exists(select from public.socialization_observations where id=obs) then raise exception 'anonymous read'; end if;
    perform set_config('request.jwt.claims',json_build_object('sub',a,'role','authenticated')::text,true);
    delete from public.socialization_observations where user_id=a and dog_id=first_dog and id=obs;
    if not found then raise exception 'owner delete failed'; end if;
    if (select count(*) from public.socialization_observations where user_id=a)<>1 then raise exception 'other dog lost'; end if;
    reset role;
    raise sqlstate 'PT901' using message='rollback fixtures';
  exception when sqlstate 'PT901' then null;
  end;
  if exists(select from auth.users where id in (a,b)) then raise exception 'fixtures not rolled back'; end if;
end
$test$;
select true as ownership_and_rollback_passed;
