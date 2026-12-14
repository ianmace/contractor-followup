-- Safe to run more than once.
-- Each contractor's email settings: business details and follow-up wording.
create table if not exists public.contractor_settings (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  business_name text,
  phone text,
  reply_to_email text,
  email_subject text,
  email_body text,
  updated_at timestamptz not null default now()
);

grant select, insert, update on public.contractor_settings to authenticated;
grant select, insert, update, delete on public.contractor_settings to service_role;
alter table public.contractor_settings enable row level security;

drop policy if exists "Contractors can view their own settings" on public.contractor_settings;
create policy "Contractors can view their own settings"
  on public.contractor_settings for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Contractors can add their own settings" on public.contractor_settings;
create policy "Contractors can add their own settings"
  on public.contractor_settings for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Contractors can update their own settings" on public.contractor_settings;
create policy "Contractors can update their own settings"
  on public.contractor_settings for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop trigger if exists contractor_settings_set_updated_at on public.contractor_settings;
create trigger contractor_settings_set_updated_at
  before update on public.contractor_settings
  for each row execute function public.set_updated_at();

-- A record of every follow-up email sent. Only the server writes here;
-- contractors can read their own.
create table if not exists public.follow_up_emails (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  estimate_id uuid not null references public.estimates (id) on delete cascade,
  follow_up_number integer not null,
  to_email text not null,
  sent_at timestamptz not null default now(),
  unique (estimate_id, follow_up_number)
);

create index if not exists follow_up_emails_user_id_idx on public.follow_up_emails (user_id, sent_at);

grant select on public.follow_up_emails to authenticated;
grant select, insert, update, delete on public.follow_up_emails to service_role;
alter table public.follow_up_emails enable row level security;

drop policy if exists "Contractors can view their own follow-up emails" on public.follow_up_emails;
create policy "Contractors can view their own follow-up emails"
  on public.follow_up_emails for select to authenticated
  using ((select auth.uid()) = user_id);

notify pgrst, 'reload schema';
