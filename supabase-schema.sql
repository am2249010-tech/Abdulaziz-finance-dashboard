-- Abdulaziz Finance Dashboard schema
-- The same schema has already been applied to the connected Supabase project.
create table if not exists public.finance_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('Income','Other Income','Expense','Other Expense','Transfer','Refund','Adjustment')),
  subcategory text,
  amount numeric(14,2) not null check (amount > 0),
  method text not null default 'Cash',
  date date not null default current_date,
  note text,
  created_at timestamptz not null default now()
);
create index if not exists finance_entries_user_date_idx
  on public.finance_entries (user_id, date desc, created_at desc);
alter table public.finance_entries enable row level security;
drop policy if exists "Users can read own finance entries" on public.finance_entries;
create policy "Users can read own finance entries" on public.finance_entries
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users can insert own finance entries" on public.finance_entries;
create policy "Users can insert own finance entries" on public.finance_entries
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users can update own finance entries" on public.finance_entries;
create policy "Users can update own finance entries" on public.finance_entries
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists "Users can delete own finance entries" on public.finance_entries;
create policy "Users can delete own finance entries" on public.finance_entries
  for delete to authenticated using ((select auth.uid()) = user_id);
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime'
       and schemaname = 'public' and tablename = 'finance_entries') then
    alter publication supabase_realtime add table public.finance_entries;
  end if;
end $$;


-- User-managed custom categories for Other Income and Other Expense
create table if not exists public.finance_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('Income','Other Income','Expense','Other Expense')),
  name text not null check (length(trim(name)) > 0),
  created_at timestamptz not null default now(),
  unique(user_id,type,name)
);
create index if not exists finance_categories_user_idx on public.finance_categories(user_id,type);
alter table public.finance_categories enable row level security;
drop policy if exists "Users manage own finance categories" on public.finance_categories;
create policy "Users manage own finance categories" on public.finance_categories
  for all to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Messages submitted by the signed-in user
create table if not exists public.finance_messages (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 subject text not null check (length(trim(subject)) > 0),
 message text not null check (length(trim(message)) > 0),
 created_at timestamptz not null default now()
);
alter table public.finance_messages enable row level security;
drop policy if exists "Users manage own finance messages" on public.finance_messages;
create policy "Users manage own finance messages" on public.finance_messages for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Support requests submitted by the signed-in user
create table if not exists public.finance_support_requests (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 topic text not null,
 details text not null check (length(trim(details)) > 0),
 status text not null default 'Open' check (status in ('Open','In progress','Resolved','Closed')),
 created_at timestamptz not null default now()
);
alter table public.finance_support_requests enable row level security;
drop policy if exists "Users manage own support requests" on public.finance_support_requests;
create policy "Users manage own support requests" on public.finance_support_requests for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);