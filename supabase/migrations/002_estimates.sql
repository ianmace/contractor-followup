-- Safe to run more than once.
-- Estimates: one row per estimate sent to a customer.
create table if not exists public.estimates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  customer_id uuid not null references public.customers (id) on delete cascade,
  description text not null check (length(trim(description)) > 0),
  amount numeric(12, 2) not null check (amount >= 0),
  sent_on date not null default current_date,
  status text not null default 'sent' check (status in ('sent', 'won', 'lost')),
  follow_ups_enabled boolean not null default true,
  follow_ups_sent integer not null default 0,
  last_follow_up_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists estimates_user_id_idx on public.estimates (user_id);
create index if not exists estimates_customer_id_idx on public.estimates (customer_id);

-- Let signed-in users reach the table (Row Level Security below still limits them to their own rows).
grant select, insert, update, delete on public.estimates to authenticated;
grant select, insert, update, delete on public.estimates to service_role;

alter table public.estimates enable row level security;

drop policy if exists "Contractors can view their own estimates" on public.estimates;
create policy "Contractors can view their own estimates"
  on public.estimates for select to authenticated
  using ((select auth.uid()) = user_id);

-- New and edited estimates must belong to you AND point at one of your own customers.
drop policy if exists "Contractors can add their own estimates" on public.estimates;
create policy "Contractors can add their own estimates"
  on public.estimates for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.customers c
      where c.id = customer_id and c.user_id = (select auth.uid())
    )
  );

drop policy if exists "Contractors can update their own estimates" on public.estimates;
create policy "Contractors can update their own estimates"
  on public.estimates for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.customers c
      where c.id = customer_id and c.user_id = (select auth.uid())
    )
  );

drop policy if exists "Contractors can delete their own estimates" on public.estimates;
create policy "Contractors can delete their own estimates"
  on public.estimates for delete to authenticated
  using ((select auth.uid()) = user_id);

drop trigger if exists estimates_set_updated_at on public.estimates;
create trigger estimates_set_updated_at
  before update on public.estimates
  for each row execute function public.set_updated_at();

notify pgrst, 'reload schema';
