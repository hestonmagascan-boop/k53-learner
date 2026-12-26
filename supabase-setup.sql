create table public.admins(user_id uuid primary key references auth.users on delete cascade);
create table public.sessions(id uuid primary key,user_id uuid not null default auth.uid() references auth.users on delete cascade,at timestamptz not null,kind text not null check(kind in('practice','mock','signs')));
create table public.attempts(id uuid primary key,user_id uuid not null default auth.uid() references auth.users on delete cascade,at timestamptz not null,session_id uuid not null,question_id text not null,section int not null,topic text not null,label text not null,correct boolean not null);
create table public.results(id uuid primary key,user_id uuid not null default auth.uid() references auth.users on delete cascade,at timestamptz not null,session_id uuid not null,rules int,rules_total int,signs int,signs_total int,controls int,controls_total int,passed boolean);
alter table public.admins enable row level security;
create policy own_admin on public.admins for select to authenticated using(user_id=auth.uid());
do $$ declare t text; begin foreach t in array array['sessions','attempts','results'] loop
execute format('alter table public.%I enable row level security',t);
execute format('revoke all on public.%I from anon, authenticated',t);
execute format('grant select,insert on public.%I to authenticated',t);
execute format('create policy add_own on public.%I for insert to authenticated with check(user_id=auth.uid())',t);
execute format('create policy read_own_or_admin on public.%I for select to authenticated using(user_id=auth.uid() or exists(select 1 from public.admins a where a.user_id=auth.uid()))',t);
end loop; end $$;
grant select on public.admins to authenticated;
-- After creating your own user under Authentication > Users, run this with your email:
-- insert into public.admins select id from auth.users where email='you@example.com';
