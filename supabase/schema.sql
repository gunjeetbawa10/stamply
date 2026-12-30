-- ============================================================================
-- STAMPLY — COMPLETE PRODUCTION SUPABASE SCHEMA (Plans, Entitlements, RLS, RPCs)
-- Safe to run on a fresh or existing Supabase project.
-- Copy & paste this ENTIRE script into Supabase -> SQL Editor -> Run
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. BUSINESSES (Includes Plans, Super Admin Overrides, Automations & Pro API)
-- ----------------------------------------------------------------------------
create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  category text not null default 'Café',
  country text not null default 'United Kingdom',
  design_id text not null default 'classic',
  brand_color text not null default '#17181B',
  accent_color text not null default '#D9432F',
  card_bg text not null default '#FBF8F2',
  logo_url text,
  photo_url text,
  reward_title text not null default 'One free coffee on the house',
  stamps_required integer not null default 8 check (stamps_required between 3 and 20),
  owner_name text not null default '',
  owner_email text not null default '',
  owner_mobile text not null default '',
  owner_role text not null default 'owner' check (owner_role in ('owner', 'manager')),
  launch_timeline text not null default 'Today',
  plan text not null default 'free' check (plan in ('free', 'starter', 'growth', 'pro')),
  founder_rate_locked boolean not null default false,
  card_type text not null default 'stamp' check (card_type in ('stamp', 'points', 'coupon', 'prepaid')),
  messages_used integer not null default 0,
  feature_overrides jsonb not null default '{}'::jsonb,
  automations jsonb not null default '{}'::jsonb,
  pos_connected jsonb not null default '[]'::jsonb,
  webhook_url text,
  api_key text,
  trial_ends_at timestamptz default (now() + interval '30 days'),
  active_passes integer not null default 0,
  total_stamps integer not null default 0,
  status text not null default 'pilot' check (status in ('active', 'paused', 'pilot')),
  created_at timestamptz not null default now()
);

-- Safe column upgrades if table already existed
alter table public.businesses add column if not exists founder_rate_locked boolean not null default false;
alter table public.businesses add column if not exists card_type text not null default 'stamp';
alter table public.businesses add column if not exists messages_used integer not null default 0;
alter table public.businesses add column if not exists feature_overrides jsonb not null default '{}'::jsonb;
alter table public.businesses add column if not exists automations jsonb not null default '{}'::jsonb;
alter table public.businesses add column if not exists pos_connected jsonb not null default '[]'::jsonb;
alter table public.businesses add column if not exists webhook_url text;
alter table public.businesses add column if not exists api_key text;
alter table public.businesses add column if not exists dodo_customer_id text;
alter table public.businesses add column if not exists dodo_subscription_id text;
alter table public.businesses add column if not exists dodo_subscription_status text not null default 'trialing';
alter table public.businesses add column if not exists onboarding_step integer not null default 1;
alter table public.businesses add column if not exists onboarding_completed boolean not null default false;

-- Dodo Payments Billing Audit Log
create table if not exists public.billing_events (
  id uuid primary key default gen_random_uuid(),
  webhook_id text unique not null,
  event_type text not null,
  business_slug text,
  dodo_subscription_id text,
  dodo_customer_id text,
  plan text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.billing_events enable row level security;
drop policy if exists "Super admin reads billing events" on public.billing_events;
create policy "Super admin reads billing events"
  on public.billing_events for select using (public.is_super_admin());

create index if not exists idx_businesses_slug on public.businesses(slug);

-- ----------------------------------------------------------------------------
-- 2. PROFILES (Linked to Supabase Auth users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'merchant' check (role in ('super_admin', 'merchant', 'staff')),
  business_id uuid references public.businesses(id) on delete set null,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'role', 'merchant')
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 3. INVITE CODES (Created & managed ONLY by super_admin)
-- ----------------------------------------------------------------------------
create table if not exists public.invite_codes (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  business_id uuid references public.businesses(id) on delete set null,
  note text not null default '',
  max_uses integer not null default 1 check (max_uses >= 1),
  uses_count integer not null default 0,
  is_active boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_invite_codes_code on public.invite_codes(upper(code));

-- ----------------------------------------------------------------------------
-- 4. LOCATIONS & GEOPUSH PINS (Capped by plan: Growth 3 / Pro 10)
-- ----------------------------------------------------------------------------
create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  label text not null,
  address text not null,
  latitude double precision,
  longitude double precision,
  geopush_message text default '',
  is_geopush_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_locations_business on public.locations(business_id);

-- ----------------------------------------------------------------------------
-- 5. STAFF PIN LOGINS (Capped by plan: 1 / 2 / 5 / 15)
-- ----------------------------------------------------------------------------
create table if not exists public.staff_members (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null,
  pin text not null check (length(pin) between 4 and 6),
  role text not null default 'staff' check (role in ('owner', 'manager', 'staff')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_staff_business on public.staff_members(business_id);

-- ----------------------------------------------------------------------------
-- 6. CUSTOMERS (Wallet Pass Holders)
-- ----------------------------------------------------------------------------
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  member_code text unique not null default ('PR1-' || lpad((floor(random() * 9000 + 1000))::int::text, 4, '0')),
  name text not null,
  email text not null,
  phone text default '',
  marketing_opt_in boolean not null default false,
  opt_in_timestamp timestamptz,
  opt_in_source text default 'qr_join',
  stamps integer not null default 1 check (stamps >= 0),
  points integer not null default 0 check (points >= 0),
  prepaid_balance_pence integer not null default 0 check (prepaid_balance_pence >= 0),
  total_visits integer not null default 1 check (total_visits >= 0),
  rewards_redeemed integer not null default 0 check (rewards_redeemed >= 0),
  wallet_type text not null default 'apple' check (wallet_type in ('apple', 'google')),
  last_visit_at timestamptz not null default now(),
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.customers add column if not exists points integer not null default 0;
alter table public.customers add column if not exists prepaid_balance_pence integer not null default 0;

create index if not exists idx_customers_business on public.customers(business_id);
create unique index if not exists idx_customers_biz_email on public.customers(business_id, lower(email)) where deleted_at is null;

-- ----------------------------------------------------------------------------
-- 7. WIN-BACK CAMPAIGNS & 10% HOLDOUT MEASURED UPLIFT
-- ----------------------------------------------------------------------------
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  message text not null,
  target_count integer not null default 0,
  holdout_count integer not null default 0,
  returned_messaged integer not null default 0,
  returned_holdout integer not null default 0,
  sent_at timestamptz not null default now()
);

create index if not exists idx_campaigns_business on public.campaigns(business_id, sent_at desc);

-- ----------------------------------------------------------------------------
-- 8. STAMP AUDIT LOG (Anti-Fraud & Idempotency)
-- ----------------------------------------------------------------------------
create table if not exists public.stamp_events (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete cascade,
  staff_id uuid references public.profiles(id) on delete set null,
  event_type text not null check (event_type in ('stamp', 'redeem', 'points', 'prepaid_topup')),
  value_pence integer default 0,
  idempotency_key text unique,
  created_at timestamptz not null default now()
);

create index if not exists idx_stamp_events_business on public.stamp_events(business_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 9. ROW-LEVEL SECURITY (RLS) ON EVERY TABLE
-- ----------------------------------------------------------------------------
alter table public.businesses enable row level security;
alter table public.profiles enable row level security;
alter table public.invite_codes enable row level security;
alter table public.locations enable row level security;
alter table public.staff_members enable row level security;
alter table public.customers enable row level security;
alter table public.campaigns enable row level security;
alter table public.stamp_events enable row level security;

create or replace function public.is_super_admin()
returns boolean as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'super_admin'
  );
$$ language sql security definer stable;

-- Businesses
drop policy if exists "Super admin full access businesses" on public.businesses;
create policy "Super admin full access businesses"
  on public.businesses for all using (public.is_super_admin());

drop policy if exists "Public can read active/pilot business branding for /join" on public.businesses;
create policy "Public can read active/pilot business branding for /join"
  on public.businesses for select using (status in ('active', 'pilot'));

drop policy if exists "Public can insert pilot business from /create" on public.businesses;
create policy "Public can insert pilot business from /create"
  on public.businesses for insert with check (status = 'pilot');

drop policy if exists "Merchants manage own business" on public.businesses;
create policy "Merchants manage own business"
  on public.businesses for update
  using (id in (select business_id from public.profiles where id = auth.uid()));

-- Profiles
drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile"
  on public.profiles for select using (id = auth.uid() or public.is_super_admin());

drop policy if exists "Super admin updates profiles" on public.profiles;
create policy "Super admin updates profiles"
  on public.profiles for all using (public.is_super_admin());

-- Invite Codes
drop policy if exists "Super admin manages invite codes" on public.invite_codes;
create policy "Super admin manages invite codes"
  on public.invite_codes for all using (public.is_super_admin());

-- Locations
drop policy if exists "Super admin & merchants manage locations" on public.locations;
create policy "Super admin & merchants manage locations"
  on public.locations for all
  using (public.is_super_admin() or business_id in (select business_id from public.profiles where id = auth.uid()));

-- Staff Members
drop policy if exists "Super admin & merchants manage staff" on public.staff_members;
create policy "Super admin & merchants manage staff"
  on public.staff_members for all
  using (public.is_super_admin() or business_id in (select business_id from public.profiles where id = auth.uid()));

-- Customers
drop policy if exists "Super admin & merchants manage customers" on public.customers;
create policy "Super admin & merchants manage customers"
  on public.customers for all
  using (public.is_super_admin() or business_id in (select business_id from public.profiles where id = auth.uid()));

-- Campaigns
drop policy if exists "Super admin & merchants manage campaigns" on public.campaigns;
create policy "Super admin & merchants manage campaigns"
  on public.campaigns for all
  using (public.is_super_admin() or business_id in (select business_id from public.profiles where id = auth.uid()));

-- Stamp Events
drop policy if exists "Super admin & merchants manage stamp_events" on public.stamp_events;
create policy "Super admin & merchants manage stamp_events"
  on public.stamp_events for all
  using (public.is_super_admin() or business_id in (select business_id from public.profiles where id = auth.uid()));

-- ----------------------------------------------------------------------------
-- 10. SECURE RPC FUNCTIONS
-- ----------------------------------------------------------------------------

create or replace function public.validate_invite_code(input_code text)
returns json as $$
declare rec record;
begin
  select * into rec from public.invite_codes
  where upper(code) = upper(trim(input_code))
    and is_active = true
    and (expires_at is null or expires_at > now())
    and uses_count < max_uses
  limit 1;
  if rec is null then return json_build_object('valid', false); end if;
  return json_build_object('valid', true, 'id', rec.id, 'business_id', rec.business_id);
end;
$$ language plpgsql security definer;

create or replace function public.join_loyalty_card(
  p_business_slug text,
  p_name text,
  p_email text,
  p_phone text default '',
  p_marketing_opt_in boolean default false,
  p_wallet_type text default 'apple'
)
returns json as $$
declare
  v_biz record;
  v_cust record;
  v_clean_email text := lower(trim(p_email));
begin
  select * into v_biz from public.businesses where slug = p_business_slug and status in ('active', 'pilot') limit 1;
  if v_biz is null then return json_build_object('ok', false, 'error', 'Shop not found'); end if;

  -- Enforce Free (100) / Starter (500) member cap
  if v_biz.plan = 'free' and v_biz.active_passes >= 100 then
    return json_build_object('ok', false, 'error', 'Shop reached its Free plan member limit (100).');
  end if;
  if v_biz.plan = 'starter' and v_biz.active_passes >= 500 then
    return json_build_object('ok', false, 'error', 'Shop reached its Starter plan member limit (500).');
  end if;

  select * into v_cust from public.customers
  where business_id = v_biz.id and lower(email) = v_clean_email and deleted_at is null limit 1;
  if v_cust is not null then
    return json_build_object('ok', true, 'returning', true, 'member_code', v_cust.member_code, 'stamps', v_cust.stamps, 'name', v_cust.name);
  end if;

  insert into public.customers (business_id, name, email, phone, marketing_opt_in, opt_in_timestamp, wallet_type)
  values (v_biz.id, trim(p_name), v_clean_email, coalesce(trim(p_phone), ''), p_marketing_opt_in, case when p_marketing_opt_in then now() else null end, p_wallet_type)
  returning * into v_cust;

  update public.businesses set active_passes = active_passes + 1, total_stamps = total_stamps + 1 where id = v_biz.id;
  return json_build_object('ok', true, 'returning', false, 'member_code', v_cust.member_code, 'stamps', v_cust.stamps, 'name', v_cust.name);
end;
$$ language plpgsql security definer;

create or replace function public.record_stamp(p_customer_id uuid, p_idempotency_key text default null)
returns json as $$
declare
  v_cust record; v_biz record; v_recent_exists boolean; v_next_stamps integer; v_redeemed boolean := false;
begin
  if p_idempotency_key is not null and exists (select 1 from public.stamp_events where idempotency_key = p_idempotency_key) then
    return json_build_object('ok', true, 'duplicate_ignored', true);
  end if;
  select * into v_cust from public.customers where id = p_customer_id and deleted_at is null;
  if v_cust is null then return json_build_object('ok', false, 'error', 'Member not found'); end if;
  select * into v_biz from public.businesses where id = v_cust.business_id;

  select exists (
    select 1 from public.stamp_events
    where customer_id = p_customer_id and event_type = 'stamp' and created_at > now() - interval '5 minutes'
  ) into v_recent_exists;
  if v_recent_exists then return json_build_object('ok', false, 'error', 'Already stamped a moment ago. Nice try, though.'); end if;

  v_next_stamps := v_cust.stamps + 1;
  if v_next_stamps >= v_biz.stamps_required then v_next_stamps := 0; v_redeemed := true; end if;

  update public.customers
  set stamps = v_next_stamps, total_visits = total_visits + 1,
      rewards_redeemed = rewards_redeemed + (case when v_redeemed then 1 else 0 end), last_visit_at = now()
  where id = p_customer_id;

  update public.businesses set total_stamps = total_stamps + 1 where id = v_biz.id;

  insert into public.stamp_events (business_id, customer_id, staff_id, event_type, idempotency_key)
  values (v_biz.id, p_customer_id, auth.uid(), case when v_redeemed then 'redeem' else 'stamp' end, p_idempotency_key);

  return json_build_object('ok', true, 'stamps', v_next_stamps, 'reward_unlocked', v_redeemed);
end;
$$ language plpgsql security definer;

-- ----------------------------------------------------------------------------
-- 11. STORAGE BUCKET FOR SHOP LOGOS & COVER PHOTOS
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public) values ('brand-assets', 'brand-assets', true) on conflict (id) do nothing;
drop policy if exists "Public read brand assets" on storage.objects;
create policy "Public read brand assets" on storage.objects for select using (bucket_id = 'brand-assets');
drop policy if exists "Authenticated upload brand assets" on storage.objects;
create policy "Authenticated upload brand assets" on storage.objects for insert with check (bucket_id = 'brand-assets' and auth.role() = 'authenticated');

-- ----------------------------------------------------------------------------
-- 12. SEED DEMO SHOPS (Across Starter, Growth & Pro) + INVITE CODES
-- ----------------------------------------------------------------------------
insert into public.businesses (name, slug, category, design_id, brand_color, accent_color, reward_title, stamps_required, plan, founder_rate_locked, active_passes, total_stamps, status)
values
  ('Amber Roast Coffee', 'amber-roast', 'Café', 'classic', '#17181B', '#D9432F', 'One free coffee on the house', 8, 'growth', true, 342, 1894, 'active'),
  ('Velvet Crumb Bakery', 'velvet-crumb', 'Bakery', 'awning', '#B4331F', '#D9432F', 'Free artisan pastry box', 6, 'starter', false, 198, 924, 'pilot'),
  ('North Street Barbers', 'north-street-barbers', 'Barbers', 'ticket', '#261A14', '#B45309', '50% off your 6th trim', 6, 'pro', false, 144, 612, 'active')
on conflict (slug) do nothing;

insert into public.invite_codes (code, note, max_uses, is_active)
values
  ('EARLY-ACCESS-01', 'General founding shop pilot code', 25, true),
  ('PILOT-COFFEE-26', 'Preston café demo invite', 10, true)
on conflict (code) do nothing;

-- PROMOTE YOURSELF TO SUPER ADMIN AFTER SIGNING UP:
-- update public.profiles set role = 'super_admin' where email = 'gunjeetbawa31@gmail.com';
