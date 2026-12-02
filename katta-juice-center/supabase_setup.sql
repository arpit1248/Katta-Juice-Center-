-- =============================================================
-- KATTA JUICE CENTER - Supabase Database Setup
-- Paste this entire script into Supabase -> SQL Editor -> Run
-- =============================================================

-- 1. Menu Items Table
create table if not exists public.menu_items (
  id bigint generated always as identity primary key,
  name text not null,
  price integer not null check (price >= 0),
  category text not null default 'Cold Drinks',
  size_tag text not null default 'Regular',
  image_url text not null default 'images/nimbu-pani.jpg',
  is_available boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 2. Orders Table
create table if not exists public.orders (
  id bigint generated always as identity primary key,
  token_number integer not null,
  customer_name text not null,
  note text default '',
  payment_method text not null check (payment_method in ('Cash', 'UPI')),
  items jsonb not null,
  total_amount integer not null check (total_amount >= 0),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'delivered', 'cancelled')),
  created_at timestamptz not null default now()
);

-- 3. Enable Row Level Security (RLS) with open stall policies
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;

drop policy if exists "Public read menu" on public.menu_items;
create policy "Public read menu"
  on public.menu_items for select
  using (true);

drop policy if exists "Public manage menu" on public.menu_items;
create policy "Public manage menu"
  on public.menu_items for all
  using (true)
  with check (true);

drop policy if exists "Public read orders" on public.orders;
create policy "Public read orders"
  on public.orders for select
  using (true);

drop policy if exists "Public insert orders" on public.orders;
create policy "Public insert orders"
  on public.orders for insert
  with check (true);

drop policy if exists "Public update orders" on public.orders;
create policy "Public update orders"
  on public.orders for update
  using (true)
  with check (true);

-- 4. Enable Realtime updates for both tables
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'menu_items'
  ) then
    alter publication supabase_realtime add table public.menu_items;
  end if;
end $$;

-- 5. Seed KATTA JUICE CENTER Menu (only if empty)
insert into public.menu_items (name, price, category, size_tag, image_url, is_available, sort_order)
select * from (values
  ('Nimbu Pani', 20, 'Fresh & Nimbu', 'Regular', 'images/nimbu-pani.jpg', true, 1),
  ('Soda', 20, 'Fresh & Nimbu', 'Regular', 'images/soda.jpg', true, 2),
  ('Mini Thums Up', 20, 'Cold Drinks', 'Mini', 'images/thums-up.jpg', true, 3),
  ('Mega Thums Up', 30, 'Cold Drinks', 'Mega', 'images/thums-up.jpg', true, 4),
  ('Mini Sprite', 20, 'Cold Drinks', 'Mini', 'images/sprite.jpg', true, 5),
  ('Mini Mojito', 30, 'Mojitos', 'Mini', 'images/mojito.jpg', true, 6),
  ('Mega Mojito', 40, 'Mojitos', 'Mega', 'images/mojito.jpg', true, 7)
) as v(name, price, category, size_tag, image_url, is_available, sort_order)
where not exists (select 1 from public.menu_items limit 1);
