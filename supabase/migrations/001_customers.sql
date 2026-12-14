-- Safe to run more than once.
-- Customers: one row per customer, owned by the contractor who added it.
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  phone text,
  email text,
  address text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists customers_user_id_idx on public.customers (user_id);

-- Let signed-in users reach the table (Row Level Security below still limits them to their own rows).
grant select, insert, update, delete on public.customers to authenticated;
grant select, insert, update, delete on public.customers to service_role;

-- Row Level Security: each contractor can only ever see and change their own customers.
alter table public.customers enable row level security;

drop policy if exists "Contractors can view their own customers" on public.customers;
create policy "Contractors can view their own customers"
  on public.customers for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Contractors can add their own customers" on public.customers;
create policy "Contractors can add their own customers"
  on public.customers for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Contractors can update their own customers" on public.customers;
create policy "Contractors can update their own customers"
  on public.customers for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Contractors can delete their own customers" on public.customers;
create policy "Contractors can delete their own customers"
  on public.customers for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Keep updated_at current whenever a customer is edited.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists customers_set_updated_at on public.customers;
create trigger customers_set_updated_at
  before update on public.customers
  for each row execute function public.set_updated_at();
