-- Supabase SQL migration for KasirKu POS application
-- This script creates all required app tables, indexes, and RLS policies.

create extension if not exists "pgcrypto";

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'user',
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  created_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table categories drop constraint if exists categories_name_unique;
alter table categories add constraint categories_name_unique unique (name);

create table if not exists suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  email text,
  address text,
  created_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  email text,
  address text,
  created_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  barcode text unique,
  cost_price numeric not null default 0,
  sell_price numeric not null default 0,
  stock integer not null default 0,
  category_id uuid references categories(id) on delete set null,
  supplier_id uuid references suppliers(id) on delete set null,
  image_url text,
  description text,
  created_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists sales (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete set null,
  total_amount numeric not null default 0,
  total_items integer not null default 0,
  discount_amount numeric not null default 0,
  tax_amount numeric not null default 0,
  note text,
  status text not null default 'completed',
  created_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sales_status_check check (status in ('pending', 'completed', 'cancelled'))
);

create table if not exists sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references sales(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  quantity integer not null default 1,
  price numeric not null default 0,
  discount numeric not null default 0,
  created_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now()
);

create table if not exists stock_logs (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  change integer not null,
  source text not null,
  note text,
  created_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now()
);

create table if not exists settings (
  id uuid primary key default gen_random_uuid(),
  key text not null,
  value text,
  created_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint settings_key_unique unique (key)
);

create view if not exists transactions as select * from sales;
create view if not exists transaction_items as select * from sale_items;

create index if not exists idx_products_category_id on products (category_id);
create index if not exists idx_products_supplier_id on products (supplier_id);
create index if not exists idx_products_barcode on products (barcode);
create index if not exists idx_sales_created_at on sales (created_at);
create index if not exists idx_sales_customer_id on sales (customer_id);
create index if not exists idx_sale_items_sale_id on sale_items (sale_id);
create index if not exists idx_sale_items_product_id on sale_items (product_id);
create index if not exists idx_stock_logs_product_id on stock_logs (product_id);

alter table profiles enable row level security;
create policy "Profiles: authenticated owner select" on profiles for select using (auth.uid() = id);
create policy "Profiles: authenticated owner insert" on profiles for insert with check (auth.uid() = id);
create policy "Profiles: authenticated owner update" on profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "Profiles: authenticated owner delete" on profiles for delete using (auth.uid() = id);

alter table categories enable row level security;
drop policy if exists "Categories: authenticated all access" on categories;
create policy "Categories: authenticated all access" on categories for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

alter table suppliers enable row level security;
drop policy if exists "Suppliers: authenticated all access" on suppliers;
create policy "Suppliers: authenticated all access" on suppliers for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

alter table customers enable row level security;
drop policy if exists "Customers: authenticated all access" on customers;
create policy "Customers: authenticated all access" on customers for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

alter table products enable row level security;
drop policy if exists "Products: authenticated all access" on products;
create policy "Products: authenticated all access" on products for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

alter table sales enable row level security;
drop policy if exists "Sales: authenticated all access" on sales;
create policy "Sales: authenticated all access" on sales for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

alter table sale_items enable row level security;
drop policy if exists "SaleItems: authenticated all access" on sale_items;
create policy "SaleItems: authenticated all access" on sale_items for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

alter table stock_logs enable row level security;
drop policy if exists "StockLogs: authenticated all access" on stock_logs;
create policy "StockLogs: authenticated all access" on stock_logs for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

alter table settings enable row level security;
drop policy if exists "Settings: authenticated all access" on settings;
create policy "Settings: authenticated all access" on settings for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- Ensure authenticated users can use the auth schema functions
-- Supabase automatically manages auth.users; these tables are additional app-level models.
