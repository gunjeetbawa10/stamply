-- ============================================================================
-- STAMPLY v2 COUNTER-READY UPGRADE (Run once in Supabase -> SQL Editor -> Run)
-- Safe & idempotent: adds live Staff Scanner RPCs, Customer Pass lookup,
-- and Apple Wallet PassKit Web Service device registration for live push updates.
-- ============================================================================

-- 1. Live pass update tracking columns on customers
alter table public.customers
  add column if not exists pass_auth_token text not null default encode(gen_random_bytes(16), 'hex');
alter table public.customers
  add column if not exists updated_at timestamptz not null default now();

create index if not exists idx_customers_member_code on public.customers(upper(member_code));

-- 2. Apple Wallet PassKit Web Service device registrations
create table if not exists public.apple_pass_registrations (
  id uuid primary key default gen_random_uuid(),
  device_library_identifier text not null,
  pass_type_identifier text not null,
  serial_number text not null,
  member_code text not null,
  push_token text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (device_library_identifier, pass_type_identifier, serial_number)
);

create index if not exists idx_apple_reg_device
  on public.apple_pass_registrations(device_library_identifier, pass_type_identifier);
create index if not exists idx_apple_reg_serial
  on public.apple_pass_registrations(serial_number);
create index if not exists idx_apple_reg_member
  on public.apple_pass_registrations(upper(member_code));

alter table public.apple_pass_registrations enable row level security;
drop policy if exists "Super admin reads apple registrations" on public.apple_pass_registrations;
create policy "Super admin reads apple registrations"
  on public.apple_pass_registrations for select using (public.is_super_admin());

-- 3. Verify Staff PIN for /scanner (works with staff_members table, falls back to 1234 if no staff added yet)
create or replace function public.verify_staff_pin(
  p_business_slug text,
  p_pin text
)
returns json as $$
declare
  v_biz record;
  v_staff record;
  v_staff_count integer;
begin
  select * into v_biz from public.businesses
  where slug = trim(p_business_slug) and status in ('active', 'pilot')
  limit 1;

  if v_biz is null then
    return json_build_object('ok', false, 'error', 'Shop not found.');
  end if;

  select count(*) into v_staff_count
  from public.staff_members
  where business_id = v_biz.id and is_active = true;

  if v_staff_count = 0 then
    if trim(p_pin) = '1234' then
      return json_build_object(
        'ok', true,
        'staff_name', coalesce(nullif(v_biz.owner_name, ''), 'Counter Staff'),
        'role', 'owner',
        'business', json_build_object(
          'id', v_biz.id,
          'name', v_biz.name,
          'slug', v_biz.slug,
          'reward_title', v_biz.reward_title,
          'stamps_required', v_biz.stamps_required,
          'brand_color', v_biz.brand_color,
          'accent_color', v_biz.accent_color
        )
      );
    else
      return json_build_object('ok', false, 'error', 'Invalid PIN. Default pilot PIN is 1234 until you add staff in Dashboard.');
    end if;
  end if;

  select * into v_staff
  from public.staff_members
  where business_id = v_biz.id and is_active = true and pin = trim(p_pin)
  limit 1;

  if v_staff is null then
    return json_build_object('ok', false, 'error', 'Incorrect staff PIN.');
  end if;

  return json_build_object(
    'ok', true,
    'staff_id', v_staff.id,
    'staff_name', v_staff.name,
    'role', v_staff.role,
    'business', json_build_object(
      'id', v_biz.id,
      'name', v_biz.name,
      'slug', v_biz.slug,
      'reward_title', v_biz.reward_title,
      'stamps_required', v_biz.stamps_required,
      'brand_color', v_biz.brand_color,
      'accent_color', v_biz.accent_color
    )
  );
end;
$$ language plpgsql security definer;

-- 4. Public privacy-safe card lookup for /card/[code] & /scanner (exposes ZERO email/phone PII)
create or replace function public.lookup_member_card(p_member_code text)
returns json as $$
declare
  v_cust record;
  v_biz record;
begin
  select * into v_cust
  from public.customers
  where upper(member_code) = upper(trim(p_member_code))
    and deleted_at is null
  limit 1;

  if v_cust is null then
    return json_build_object('ok', false, 'error', 'Card not found');
  end if;

  select * into v_biz
  from public.businesses
  where id = v_cust.business_id
  limit 1;

  if v_biz is null then
    return json_build_object('ok', false, 'error', 'Shop not found');
  end if;

  return json_build_object(
    'ok', true,
    'card', json_build_object(
      'customer_id', v_cust.id,
      'member_code', v_cust.member_code,
      'first_name', split_part(v_cust.name, ' ', 1),
      'stamps', v_cust.stamps,
      'total_visits', v_cust.total_visits,
      'rewards_redeemed', v_cust.rewards_redeemed,
      'last_visit_at', v_cust.last_visit_at,
      'updated_at', v_cust.updated_at,
      'pass_auth_token', v_cust.pass_auth_token,
      'business_id', v_biz.id,
      'business_name', v_biz.name,
      'business_slug', v_biz.slug,
      'reward_title', v_biz.reward_title,
      'stamps_required', v_biz.stamps_required,
      'brand_color', v_biz.brand_color,
      'accent_color', v_biz.accent_color,
      'design_id', v_biz.design_id,
      'logo_url', v_biz.logo_url,
      'photo_url', v_biz.photo_url
    )
  );
end;
$$ language plpgsql security definer;

-- 5. Staff Scanner Stamp & Redeem RPC (5-min duplicate guard, idempotency, returns Apple push tokens)
create or replace function public.scanner_stamp_member(
  p_member_code text,
  p_business_slug text default null,
  p_action text default 'stamp',
  p_idempotency_key text default null
)
returns json as $$
declare
  v_cust record;
  v_biz record;
  v_recent_exists boolean;
  v_next_stamps integer;
  v_redeemed boolean := false;
  v_push_tokens text[];
begin
  if p_idempotency_key is not null and exists (
    select 1 from public.stamp_events where idempotency_key = p_idempotency_key
  ) then
    return json_build_object('ok', true, 'duplicate_ignored', true);
  end if;

  select * into v_cust
  from public.customers
  where upper(member_code) = upper(trim(p_member_code))
    and deleted_at is null
  limit 1;

  if v_cust is null then
    return json_build_object('ok', false, 'error', 'Member card not found.');
  end if;

  select * into v_biz from public.businesses where id = v_cust.business_id limit 1;
  if v_biz is null then
    return json_build_object('ok', false, 'error', 'Shop not found.');
  end if;

  if p_business_slug is not null and trim(p_business_slug) <> '' and v_biz.slug <> trim(p_business_slug) then
    return json_build_object('ok', false, 'error', 'This card belongs to ' || v_biz.name || ', not this shop.');
  end if;

  if p_action = 'redeem' then
    if v_cust.stamps < v_biz.stamps_required then
      return json_build_object('ok', false, 'error', 'Card is not full yet (' || v_cust.stamps || '/' || v_biz.stamps_required || ').');
    end if;
    v_next_stamps := 0;
    v_redeemed := true;
  else
    -- 5-minute duplicate stamp protection
    select exists (
      select 1 from public.stamp_events
      where customer_id = v_cust.id
        and event_type = 'stamp'
        and created_at > now() - interval '5 minutes'
    ) into v_recent_exists;

    if v_recent_exists then
      return json_build_object(
        'ok', false,
        'duplicate_window', true,
        'error', 'Already stamped a moment ago. Nice try, though.'
      );
    end if;

    v_next_stamps := least(v_cust.stamps + 1, v_biz.stamps_required);
  end if;

  update public.customers
  set stamps = v_next_stamps,
      total_visits = total_visits + (case when p_action = 'redeem' then 0 else 1 end),
      rewards_redeemed = rewards_redeemed + (case when v_redeemed then 1 else 0 end),
      last_visit_at = now(),
      updated_at = now()
  where id = v_cust.id;

  if not v_redeemed then
    update public.businesses
    set total_stamps = total_stamps + 1
    where id = v_biz.id;
  end if;

  insert into public.stamp_events (business_id, customer_id, event_type, idempotency_key)
  values (v_biz.id, v_cust.id, case when v_redeemed then 'redeem' else 'stamp' end, p_idempotency_key);

  select coalesce(array_agg(distinct push_token), '{}') into v_push_tokens
  from public.apple_pass_registrations
  where upper(member_code) = upper(v_cust.member_code);

  return json_build_object(
    'ok', true,
    'member_code', v_cust.member_code,
    'first_name', split_part(v_cust.name, ' ', 1),
    'stamps', v_next_stamps,
    'stamps_required', v_biz.stamps_required,
    'reward_ready', (v_next_stamps >= v_biz.stamps_required),
    'redeemed', v_redeemed,
    'reward_title', v_biz.reward_title,
    'business_name', v_biz.name,
    'push_tokens', v_push_tokens
  );
end;
$$ language plpgsql security definer;

-- 6. Apple PassKit Web Service RPCs
create or replace function public.apple_register_device(
  p_device_id text,
  p_pass_type_id text,
  p_serial text,
  p_member_code text,
  p_push_token text
)
returns json as $$
begin
  insert into public.apple_pass_registrations (
    device_library_identifier, pass_type_identifier, serial_number, member_code, push_token, updated_at
  )
  values (p_device_id, p_pass_type_id, p_serial, upper(trim(p_member_code)), p_push_token, now())
  on conflict (device_library_identifier, pass_type_identifier, serial_number)
  do update set push_token = excluded.push_token, updated_at = now();

  return json_build_object('ok', true);
end;
$$ language plpgsql security definer;

create or replace function public.apple_unregister_device(
  p_device_id text,
  p_pass_type_id text,
  p_serial text
)
returns json as $$
begin
  delete from public.apple_pass_registrations
  where device_library_identifier = p_device_id
    and pass_type_identifier = p_pass_type_id
    and serial_number = p_serial;

  return json_build_object('ok', true);
end;
$$ language plpgsql security definer;

create or replace function public.apple_list_updated_passes(
  p_device_id text,
  p_pass_type_id text,
  p_since timestamptz default null
)
returns json as $$
declare
  v_serials text[];
  v_max_updated timestamptz;
begin
  select
    coalesce(array_agg(r.serial_number), '{}'),
    max(c.updated_at)
  into v_serials, v_max_updated
  from public.apple_pass_registrations r
  join public.customers c on upper(c.member_code) = upper(r.member_code)
  where r.device_library_identifier = p_device_id
    and r.pass_type_identifier = p_pass_type_id
    and c.deleted_at is null
    and (p_since is null or c.updated_at > p_since);

  return json_build_object(
    'serialNumbers', v_serials,
    'lastUpdated', coalesce(extract(epoch from v_max_updated)::bigint::text, extract(epoch from now())::bigint::text)
  );
end;
$$ language plpgsql security definer;
