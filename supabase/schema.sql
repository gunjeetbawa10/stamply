-- Stamply Supabase Schema
-- Run this in your Supabase SQL Editor

create extension if not exists "pgcrypto";

-- Businesses table
create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  category text not null default 'Coffee Shop',
  brand_color text not null default '#18181b',
  accent_color text not null default '#f59e0b',
  logo_emoji text not null default '☕',
  reward_title text not null default 'Free Handcrafted Latte',
  stamps_required integer not null default 8 check (stamps_required between 3 and 20),
  active_passes integer not null default 0,
  total_stamps integer not null default 0,
  status text not null default 'active' check (status in ('active', 'paused', 'pilot')),
  created_at timestamptz not null default now()
);

-- User profiles linked to Supabase Auth
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'merchant' check (role in ('super_admin', 'merchant')),
  business_id uuid references public.businesses(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Invite codes (created ONLY by super_admin)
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

-- End-customers holding Apple / Google Wallet passes
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null,
  contact text not null default '',
  stamps integer not null default 0,
  total_visits integer not null default 0,
  rewards_redeemed integer not null default 0,
  wallet_type text not null default 'apple' check (wallet_type in ('apple', 'google')),
  last_visit_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.businesses enable row level security;
alter table public.profiles enable row level security;
alter table public.invite_codes enable row level security;
alter table public.customers enable row level security;

-- Helper function to check super_admin role
create or replace function public.is_super_admin()
returns boolean as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'super_admin'
  );
$$ language sql security definer stable;

-- Businesses policies
create policy "Super admin manages all businesses"
  on public.businesses for all
  using (public.is_super_admin());

create policy "Merchants read their own business"
  on public.businesses for select
  using (
    id in (select business_id from public.profiles where id = auth.uid())
  );

-- Invite codes policies (only super admin can create/update/delete)
create policy "Super admin manages invite codes"
  on public.invite_codes for all
  using (public.is_super_admin());

-- Public function to validate an invite code during signup without exposing all codes
create or replace function public.validate_invite_code(input_code text)
returns json as $$
declare
  rec record;
begin
  select * into rec
  from public.invite_codes
  where upper(code) = upper(trim(input_code))
    and is_active = true
    and (expires_at is null or expires_at > now())
    and uses_count < max_uses
  limit 1;

  if rec is null then
    return json_build_object('valid', false);
  end if;

  return json_build_object(
    'valid', true,
    'id', rec.id,
    'business_id', rec.business_id
  );
end;
$$ language plpgsql security definer;

-- Customers policies
create policy "Super admin manages all customers"
  on public.customers for all
  using (public.is_super_admin());

create policy "Merchants manage their business customers"
  on public.customers for all
  using (
    business_id in (select business_id from public.profiles where id = auth.uid())
  );
