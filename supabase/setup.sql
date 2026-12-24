create table if not exists public.store_state (
  id text primary key,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint store_state_singleton_id check (id = 'main')
);

create table if not exists public.store_orders (
  id text primary key,
  channel text not null default 'Direct',
  customer_name text not null,
  phone text not null,
  city text not null default '',
  address text not null default '',
  note text not null default '',
  items jsonb not null default '[]'::jsonb,
  items_summary text not null default '',
  subtotal numeric(12, 2) not null default 0 check (subtotal >= 0),
  delivery_fee numeric(12, 2) not null default 0 check (delivery_fee >= 0),
  total numeric(12, 2) not null default 0 check (total >= 0),
  status text not null default 'Pending',
  created_at_label text not null default 'Just now',
  created_at timestamptz not null default now()
);

create table if not exists public.store_admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.store_state enable row level security;
alter table public.store_orders enable row level security;
alter table public.store_admins enable row level security;

create or replace function public.is_store_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.store_admins
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_store_admin() from public, anon;
grant execute on function public.is_store_admin() to authenticated;

revoke all on public.store_state, public.store_orders, public.store_admins
  from anon, authenticated;
grant select on public.store_state to anon, authenticated;
grant insert, update on public.store_state to authenticated;
grant insert on public.store_orders to anon, authenticated;
grant select, update, delete on public.store_orders to authenticated;

drop policy if exists "Anyone can read store state" on public.store_state;
create policy "Anyone can read store state"
  on public.store_state for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert store state" on public.store_state;
create policy "Admins can insert store state"
  on public.store_state for insert
  to authenticated
  with check (public.is_store_admin());

drop policy if exists "Admins can update store state" on public.store_state;
create policy "Admins can update store state"
  on public.store_state for update
  to authenticated
  using (public.is_store_admin())
  with check (public.is_store_admin());

drop policy if exists "Visitors can submit orders" on public.store_orders;
create policy "Visitors can submit orders"
  on public.store_orders for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admins can read orders" on public.store_orders;
create policy "Admins can read orders"
  on public.store_orders for select
  to authenticated
  using (public.is_store_admin());

drop policy if exists "Admins can update orders" on public.store_orders;
create policy "Admins can update orders"
  on public.store_orders for update
  to authenticated
  using (public.is_store_admin())
  with check (public.is_store_admin());

drop policy if exists "Admins can delete orders" on public.store_orders;
create policy "Admins can delete orders"
  on public.store_orders for delete
  to authenticated
  using (public.is_store_admin());

-- After creating the Auth user in Supabase, replace the email below and run
-- these two statements to authorize that user and require an initial reset.
insert into public.store_admins (user_id)
select id from auth.users where email = 'admin@example.com'
on conflict (user_id) do nothing;

update auth.users
set raw_user_meta_data =
  coalesce(raw_user_meta_data, '{}'::jsonb) ||
  '{"password_change_required": true}'::jsonb
where email = 'admin@example.com';
