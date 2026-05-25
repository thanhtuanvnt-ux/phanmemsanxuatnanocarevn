-- ============================================================
-- NANOCARE PRODUCTION MANAGEMENT — Full Database Schema
-- CÔNG TY TNHH DƯỢC NANOCARE VIỆT NAM
-- ============================================================

-- ============================================================
-- CLEANUP: Drop old nanomaint tables (safe, CASCADE removes policies)
-- ============================================================
drop table if exists wo_parts_used         cascade;
drop table if exists wo_activities         cascade;
drop table if exists vendor_quotes         cascade;
drop table if exists work_orders           cascade;
drop table if exists pm_schedules          cascade;
drop table if exists parts_stock_log       cascade;
drop table if exists spare_parts           cascade;
drop table if exists assets                cascade;

-- Drop old profiles policies if they exist (profiles table is kept)
drop policy if exists "staff_read_all"       on profiles;
drop policy if exists "admin_write_profiles" on profiles;
drop policy if exists "Anyone can see own profile" on profiles;
drop policy if exists "Admin can manage profiles"  on profiles;

-- ============================================================
-- PROFILES (Người dùng)
-- ============================================================

create table if not exists profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  role        text not null default 'sales'
                check (role in ('admin', 'sales', 'production_manager', 'warehouse_keeper', 'qc_staff')),
  full_name   text not null,
  phone       text,
  email       text,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);

-- Add missing columns if profiles table already existed before migration
alter table profiles add column if not exists email     text;
alter table profiles add column if not exists is_active boolean not null default true;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, role, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    coalesce(new.raw_user_meta_data->>'role', 'sales'),
    new.email
  )
  on conflict (id) do nothing;
  return new;
exception when others then
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- UNITS (Đơn vị tính)
-- ============================================================

create table if not exists units (
  id         uuid primary key default gen_random_uuid(),
  name       text unique not null,
  created_at timestamptz not null default now()
);

-- ============================================================
-- CUSTOMERS (Khách hàng)
-- ============================================================

create table if not exists customers (
  id           uuid primary key default gen_random_uuid(),
  code         text unique not null,
  name         text not null,
  address      text,
  phone        text,
  email        text,
  contact_name text,
  tax_code     text,
  notes        text,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ============================================================
-- SUPPLIERS (Nhà cung cấp)
-- ============================================================

create table if not exists suppliers (
  id           uuid primary key default gen_random_uuid(),
  code         text unique not null,
  name         text not null,
  address      text,
  district     text,
  ward         text,
  phone        text,
  email        text,
  contact_name text,
  tax_code     text,
  notes        text,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ============================================================
-- PRODUCTION TEAMS (Tổ sản xuất)
-- ============================================================

create table if not exists production_teams (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  stage      text,
  notes      text,
  created_at timestamptz not null default now()
);

-- ============================================================
-- MATERIALS (Nguyên liệu)
-- ============================================================

create table if not exists materials (
  id             uuid primary key default gen_random_uuid(),
  code           text unique not null,
  name           text not null,
  unit_id        uuid references units(id) on delete set null,
  supplier_id    uuid references suppliers(id) on delete set null,
  specifications text,
  storage_cond   text,
  notes          text,
  is_active      boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists materials_code_idx on materials(code);

-- ============================================================
-- PRODUCTS (Thành phẩm)
-- ============================================================

create table if not exists products (
  id              uuid primary key default gen_random_uuid(),
  code            text unique not null,
  name            text not null,
  unit_id         uuid references units(id) on delete set null,
  reg_number      text,
  batch_size      numeric,
  shelf_life_days integer,
  specifications  text,
  notes           text,
  is_active       boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ============================================================
-- SEMI PRODUCTS (Bán thành phẩm)
-- ============================================================

create table if not exists semi_products (
  id             uuid primary key default gen_random_uuid(),
  code           text unique not null,
  name           text not null,
  unit_id        uuid references units(id) on delete set null,
  specifications text,
  notes          text,
  is_active      boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- ============================================================
-- PACKAGING MATERIALS (Bao bì – Vật tư)
-- ============================================================

create table if not exists packaging_materials (
  id             uuid primary key default gen_random_uuid(),
  code           text unique not null,
  name           text not null,
  unit_id        uuid references units(id) on delete set null,
  supplier_id    uuid references suppliers(id) on delete set null,
  specifications text,
  notes          text,
  is_active      boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- ============================================================
-- ORDERS (Đơn hàng)
-- ============================================================

create sequence if not exists order_number_seq start 1;

create table if not exists orders (
  id               uuid primary key default gen_random_uuid(),
  order_number     text unique not null,
  customer_id      uuid references customers(id) on delete restrict,
  status           text not null default 'draft'
                     check (status in ('draft', 'pending_approval', 'approved', 'rejected', 'completed', 'cancelled')),
  delivery_date    date,
  notes            text,
  created_by       uuid not null references profiles(id) on delete restrict,
  approved_by      uuid references profiles(id) on delete set null,
  approved_at      timestamptz,
  reject_reason    text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table if not exists order_items (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references orders(id) on delete cascade,
  product_id  uuid references products(id) on delete set null,
  quantity    numeric not null check (quantity > 0),
  unit_id     uuid references units(id) on delete set null,
  reg_number  text,
  batch_size  numeric,
  notes       text,
  created_at  timestamptz not null default now()
);

create table if not exists order_history (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references orders(id) on delete cascade,
  user_id    uuid not null references profiles(id) on delete restrict,
  action     text not null,
  note       text,
  created_at timestamptz not null default now()
);

create or replace function generate_order_number()
returns trigger language plpgsql as $$
begin
  if new.order_number is null or new.order_number = '' then
    new.order_number := 'DH-' || to_char(now(), 'YYYY') || '-' ||
                        lpad(nextval('order_number_seq')::text, 5, '0');
  end if;
  return new;
end;
$$;

drop trigger if exists auto_order_number on orders;
create trigger auto_order_number
  before insert on orders
  for each row execute procedure generate_order_number();

-- ============================================================
-- PRODUCTION NORMS (Định mức sản xuất)
-- ============================================================

create table if not exists production_norms (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references orders(id) on delete cascade,
  order_item_id uuid references order_items(id) on delete set null,
  product_id  uuid references products(id) on delete set null,
  status      text not null default 'draft'
                check (status in ('draft', 'approved', 'rejected')),
  created_by  uuid not null references profiles(id) on delete restrict,
  approved_by uuid references profiles(id) on delete set null,
  approved_at timestamptz,
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists production_norm_materials (
  id          uuid primary key default gen_random_uuid(),
  norm_id     uuid not null references production_norms(id) on delete cascade,
  material_id uuid references materials(id) on delete set null,
  quantity    numeric not null default 0,
  unit_id     uuid references units(id) on delete set null,
  notes       text
);

create table if not exists production_norm_packaging (
  id             uuid primary key default gen_random_uuid(),
  norm_id        uuid not null references production_norms(id) on delete cascade,
  packaging_id   uuid references packaging_materials(id) on delete set null,
  quantity       numeric not null default 0,
  unit_id        uuid references units(id) on delete set null,
  notes          text
);

-- ============================================================
-- PRODUCTION ORDERS (Lệnh sản xuất)
-- ============================================================

create sequence if not exists prod_order_seq start 1;

create table if not exists production_orders (
  id              uuid primary key default gen_random_uuid(),
  po_number       text unique not null,
  norm_id         uuid references production_norms(id) on delete set null,
  order_id        uuid references orders(id) on delete set null,
  product_id      uuid references products(id) on delete set null,
  batch_number    text,
  reg_number      text,
  batch_size      numeric,
  tech_norm       text,
  production_date date,
  expiry_date     date,
  status          text not null default 'draft'
                    check (status in (
                      'draft', 'pending_approval', 'approved',
                      'waiting_stock_out', 'stock_out_done',
                      'in_production', 'completed'
                    )),
  created_by      uuid not null references profiles(id) on delete restrict,
  approved_by     uuid references profiles(id) on delete set null,
  approved_at     timestamptz,
  started_at      timestamptz,
  completed_at    timestamptz,
  notes           text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table if not exists production_order_consumables (
  id            uuid primary key default gen_random_uuid(),
  prod_order_id uuid not null references production_orders(id) on delete cascade,
  name          text not null,
  quantity      numeric not null default 0,
  unit_id       uuid references units(id) on delete set null,
  notes         text
);

create or replace function generate_po_number()
returns trigger language plpgsql as $$
begin
  if new.po_number is null or new.po_number = '' then
    new.po_number := 'LSX-' || to_char(now(), 'YYYY') || '-' ||
                     lpad(nextval('prod_order_seq')::text, 4, '0');
  end if;
  return new;
end;
$$;

drop trigger if exists auto_po_number on production_orders;
create trigger auto_po_number
  before insert on production_orders
  for each row execute procedure generate_po_number();

-- ============================================================
-- PURCHASE REQUESTS — MATERIALS (Phiếu mua hàng nguyên liệu)
-- ============================================================

create table if not exists purchase_requests_material (
  id           uuid primary key default gen_random_uuid(),
  code         text unique not null,
  supplier_id  uuid references suppliers(id) on delete set null,
  voucher_ref  text,
  buyer_name   text,
  purchase_date date,
  status       text not null default 'pending'
                 check (status in ('pending', 'approved', 'cancelled')),
  notes        text,
  created_by   uuid not null references profiles(id) on delete restrict,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists purchase_request_material_items (
  id              uuid primary key default gen_random_uuid(),
  request_id      uuid not null references purchase_requests_material(id) on delete cascade,
  material_id     uuid references materials(id) on delete set null,
  quantity        numeric not null check (quantity > 0),
  unit_id         uuid references units(id) on delete set null,
  notes           text
);

-- ============================================================
-- PURCHASE REQUESTS — PACKAGING (Phiếu mua hàng bao bì)
-- ============================================================

create table if not exists purchase_requests_packaging (
  id           uuid primary key default gen_random_uuid(),
  code         text unique not null,
  supplier_id  uuid references suppliers(id) on delete set null,
  voucher_ref  text,
  buyer_name   text,
  purchase_date date,
  status       text not null default 'pending'
                 check (status in ('pending', 'approved', 'cancelled')),
  notes        text,
  created_by   uuid not null references profiles(id) on delete restrict,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists purchase_request_packaging_items (
  id           uuid primary key default gen_random_uuid(),
  request_id   uuid not null references purchase_requests_packaging(id) on delete cascade,
  packaging_id uuid references packaging_materials(id) on delete set null,
  quantity     numeric not null check (quantity > 0),
  unit_id      uuid references units(id) on delete set null,
  notes        text
);

-- ============================================================
-- WAREHOUSE — MATERIAL STOCK (Tồn kho nguyên liệu)
-- ============================================================

create table if not exists material_stock (
  id          uuid primary key default gen_random_uuid(),
  material_id uuid unique not null references materials(id) on delete cascade,
  quantity    numeric not null default 0,
  updated_at  timestamptz not null default now()
);

create table if not exists warehouse_receipts_material (
  id              uuid primary key default gen_random_uuid(),
  code            text unique not null,
  supplier_id     uuid references suppliers(id) on delete set null,
  voucher_ref     text,
  delivery_person text,
  receipt_date    date not null default current_date,
  status          text not null default 'pending'
                    check (status in ('pending', 'approved')),
  created_by      uuid not null references profiles(id) on delete restrict,
  approved_by     uuid references profiles(id) on delete set null,
  approved_at     timestamptz,
  notes           text,
  created_at      timestamptz not null default now()
);

create table if not exists warehouse_receipt_material_items (
  id              uuid primary key default gen_random_uuid(),
  receipt_id      uuid not null references warehouse_receipts_material(id) on delete cascade,
  material_id     uuid references materials(id) on delete set null,
  internal_batch  text,
  expiry_date     date,
  quantity        numeric not null check (quantity > 0),
  unit_id         uuid references units(id) on delete set null
);

create table if not exists warehouse_issues_material (
  id             uuid primary key default gen_random_uuid(),
  code           text unique not null,
  prod_order_id  uuid references production_orders(id) on delete set null,
  issue_date     date not null default current_date,
  status         text not null default 'pending'
                   check (status in ('pending', 'approved')),
  created_by     uuid not null references profiles(id) on delete restrict,
  approved_by    uuid references profiles(id) on delete set null,
  approved_at    timestamptz,
  notes          text,
  created_at     timestamptz not null default now()
);

create table if not exists warehouse_issue_material_items (
  id             uuid primary key default gen_random_uuid(),
  issue_id       uuid not null references warehouse_issues_material(id) on delete cascade,
  material_id    uuid references materials(id) on delete set null,
  internal_batch text,
  quantity       numeric not null check (quantity > 0),
  unit_id        uuid references units(id) on delete set null
);

-- ============================================================
-- WAREHOUSE — PRODUCT STOCK (Tồn kho thành phẩm)
-- ============================================================

create table if not exists product_stock (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid unique not null references products(id) on delete cascade,
  quantity   numeric not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists warehouse_receipts_product (
  id             uuid primary key default gen_random_uuid(),
  code           text unique not null,
  prod_order_id  uuid references production_orders(id) on delete set null,
  receipt_date   date not null default current_date,
  status         text not null default 'pending'
                   check (status in ('pending', 'approved')),
  created_by     uuid not null references profiles(id) on delete restrict,
  approved_by    uuid references profiles(id) on delete set null,
  approved_at    timestamptz,
  notes          text,
  created_at     timestamptz not null default now()
);

create table if not exists warehouse_receipt_product_items (
  id             uuid primary key default gen_random_uuid(),
  receipt_id     uuid not null references warehouse_receipts_product(id) on delete cascade,
  product_id     uuid references products(id) on delete set null,
  internal_batch text,
  expiry_date    date,
  quantity       numeric not null check (quantity > 0),
  unit_id        uuid references units(id) on delete set null
);

create table if not exists warehouse_issues_product (
  id           uuid primary key default gen_random_uuid(),
  code         text unique not null,
  customer_id  uuid references customers(id) on delete set null,
  order_id     uuid references orders(id) on delete set null,
  issue_date   date not null default current_date,
  status       text not null default 'pending'
                 check (status in ('pending', 'approved')),
  created_by   uuid not null references profiles(id) on delete restrict,
  approved_by  uuid references profiles(id) on delete set null,
  approved_at  timestamptz,
  notes        text,
  created_at   timestamptz not null default now()
);

create table if not exists warehouse_issue_product_items (
  id             uuid primary key default gen_random_uuid(),
  issue_id       uuid not null references warehouse_issues_product(id) on delete cascade,
  product_id     uuid references products(id) on delete set null,
  internal_batch text,
  quantity       numeric not null check (quantity > 0),
  unit_id        uuid references units(id) on delete set null
);

-- ============================================================
-- QUALITY — MATERIAL INSPECTIONS (Kiểm nghiệm NL/PL)
-- ============================================================

create table if not exists quality_inspections_material (
  id              uuid primary key default gen_random_uuid(),
  material_id     uuid references materials(id) on delete set null,
  internal_batch  text,
  mfg_batch       text,
  sample_date     date,
  origin          text,
  mfg_date        date,
  expiry_date     date,
  quantity        numeric,
  unit_id         uuid references units(id) on delete set null,
  inspector_name  text,
  issue_content   text,
  status          text not null default 'pending'
                    check (status in ('pending', 'passed', 'failed')),
  created_by      uuid not null references profiles(id) on delete restrict,
  approved_by     uuid references profiles(id) on delete set null,
  approved_at     timestamptz,
  notes           text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table if not exists quality_inspection_material_items (
  id             uuid primary key default gen_random_uuid(),
  inspection_id  uuid not null references quality_inspections_material(id) on delete cascade,
  requirement    text not null,
  unit           text,
  test_method    text,
  result         text,
  passed         boolean
);

-- ============================================================
-- QUALITY — PRODUCT INSPECTIONS (Kiểm nghiệm thành phẩm)
-- ============================================================

create table if not exists quality_inspections_product (
  id               uuid primary key default gen_random_uuid(),
  product_id       uuid references products(id) on delete set null,
  internal_batch   text,
  sample_date      date,
  mfg_date         date,
  expiry_date      date,
  test_duration    text,
  quantity         numeric,
  unit_id          uuid references units(id) on delete set null,
  prod_batch       text,
  sample_code      text,
  signer           text,
  production_site  text,
  sample_desc      text,
  status           text not null default 'pending'
                     check (status in ('pending', 'passed', 'failed')),
  conclusion       text,
  created_by       uuid not null references profiles(id) on delete restrict,
  approved_by      uuid references profiles(id) on delete set null,
  approved_at      timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table if not exists quality_inspection_product_items (
  id             uuid primary key default gen_random_uuid(),
  inspection_id  uuid not null references quality_inspections_product(id) on delete cascade,
  requirement    text not null,
  color_desc     text,
  result         text,
  passed         boolean
);

-- ============================================================
-- QUALITY — PACKAGING INSPECTIONS (Kiểm nghiệm bao bì)
-- ============================================================

create table if not exists quality_inspections_packaging (
  id               uuid primary key default gen_random_uuid(),
  packaging_id     uuid references packaging_materials(id) on delete set null,
  internal_batch   text,
  mfg_batch        text,
  sample_date      date,
  mfg_date         date,
  expiry_date      date,
  unit_id          uuid references units(id) on delete set null,
  origin           text,
  quantity         numeric,
  inspector_name   text,
  qc_manager       text,
  issue_content    text,
  handling         text,
  status           text not null default 'pending'
                     check (status in ('pending', 'passed', 'failed')),
  created_by       uuid not null references profiles(id) on delete restrict,
  approved_by      uuid references profiles(id) on delete set null,
  approved_at      timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table if not exists quality_inspection_packaging_items (
  id             uuid primary key default gen_random_uuid(),
  inspection_id  uuid not null references quality_inspections_packaging(id) on delete cascade,
  requirement    text not null,
  unit           text,
  test_method    text,
  result         text,
  passed         boolean
);

-- ============================================================
-- AUTO-UPDATE updated_at TRIGGER
-- ============================================================

create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array[
    'customers','suppliers','materials','products','semi_products',
    'packaging_materials','orders','production_norms','production_orders',
    'purchase_requests_material','purchase_requests_packaging',
    'quality_inspections_material','quality_inspections_product',
    'quality_inspections_packaging'
  ]
  loop
    execute format(
      'drop trigger if exists set_updated_at on %I;
       create trigger set_updated_at before update on %I
         for each row execute procedure update_updated_at();', t, t
    );
  end loop;
end;
$$;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table profiles enable row level security;
alter table units enable row level security;
alter table customers enable row level security;
alter table suppliers enable row level security;
alter table production_teams enable row level security;
alter table materials enable row level security;
alter table products enable row level security;
alter table semi_products enable row level security;
alter table packaging_materials enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table order_history enable row level security;
alter table production_norms enable row level security;
alter table production_norm_materials enable row level security;
alter table production_norm_packaging enable row level security;
alter table production_orders enable row level security;
alter table production_order_consumables enable row level security;
alter table purchase_requests_material enable row level security;
alter table purchase_request_material_items enable row level security;
alter table purchase_requests_packaging enable row level security;
alter table purchase_request_packaging_items enable row level security;
alter table material_stock enable row level security;
alter table warehouse_receipts_material enable row level security;
alter table warehouse_receipt_material_items enable row level security;
alter table warehouse_issues_material enable row level security;
alter table warehouse_issue_material_items enable row level security;
alter table product_stock enable row level security;
alter table warehouse_receipts_product enable row level security;
alter table warehouse_receipt_product_items enable row level security;
alter table warehouse_issues_product enable row level security;
alter table warehouse_issue_product_items enable row level security;
alter table quality_inspections_material enable row level security;
alter table quality_inspection_material_items enable row level security;
alter table quality_inspections_product enable row level security;
alter table quality_inspection_product_items enable row level security;
alter table quality_inspections_packaging enable row level security;
alter table quality_inspection_packaging_items enable row level security;

create or replace function current_user_role()
returns text language sql security definer stable as $$
  select role from profiles where id = auth.uid()
$$;

-- All authenticated staff can read everything
create policy "staff_read_all" on profiles for select using (auth.uid() is not null);
create policy "admin_write_profiles" on profiles for all using (current_user_role() = 'admin');

-- Reference tables: all authenticated can read, admin/production_manager write
do $$
declare t text;
begin
  foreach t in array array[
    'units','customers','suppliers','production_teams',
    'materials','products','semi_products','packaging_materials'
  ]
  loop
    execute format(
      'drop policy if exists "all_read_%I" on %I;
       create policy "all_read_%I" on %I for select using (auth.uid() is not null);
       drop policy if exists "admin_write_%I" on %I;
       create policy "admin_write_%I" on %I for all using (current_user_role() in (''admin'',''production_manager''));',
      t, t, t, t, t, t, t, t
    );
  end loop;
end;
$$;

-- Orders: all read, sales creates, admin/production_manager approves
drop policy if exists "orders_read" on orders;
create policy "orders_read" on orders for select using (auth.uid() is not null);
drop policy if exists "orders_write" on orders;
create policy "orders_write" on orders for all using (
  current_user_role() in ('admin', 'sales', 'production_manager')
);

-- Order items / history: follow order
drop policy if exists "order_items_read" on order_items;
create policy "order_items_read" on order_items for select using (auth.uid() is not null);
drop policy if exists "order_items_write" on order_items;
create policy "order_items_write" on order_items for all using (
  current_user_role() in ('admin', 'sales', 'production_manager')
);
drop policy if exists "order_history_read" on order_history;
create policy "order_history_read" on order_history for select using (auth.uid() is not null);
drop policy if exists "order_history_write" on order_history;
create policy "order_history_write" on order_history for insert with check (auth.uid() is not null);

-- Production: production_manager + admin
do $$
declare t text;
begin
  foreach t in array array[
    'production_norms','production_norm_materials','production_norm_packaging',
    'production_orders','production_order_consumables'
  ]
  loop
    execute format(
      'drop policy if exists "prod_read_%I" on %I;
       create policy "prod_read_%I" on %I for select using (auth.uid() is not null);
       drop policy if exists "prod_write_%I" on %I;
       create policy "prod_write_%I" on %I for all using (current_user_role() in (''admin'',''production_manager''));',
      t, t, t, t, t, t, t, t
    );
  end loop;
end;
$$;

-- Purchasing: all read, production_manager + admin write
do $$
declare t text;
begin
  foreach t in array array[
    'purchase_requests_material','purchase_request_material_items',
    'purchase_requests_packaging','purchase_request_packaging_items'
  ]
  loop
    execute format(
      'drop policy if exists "pur_read_%I" on %I;
       create policy "pur_read_%I" on %I for select using (auth.uid() is not null);
       drop policy if exists "pur_write_%I" on %I;
       create policy "pur_write_%I" on %I for all using (current_user_role() in (''admin'',''production_manager'',''warehouse_keeper''));',
      t, t, t, t, t, t, t, t
    );
  end loop;
end;
$$;

-- Warehouse: all read, warehouse_keeper + admin write
do $$
declare t text;
begin
  foreach t in array array[
    'material_stock','warehouse_receipts_material','warehouse_receipt_material_items',
    'warehouse_issues_material','warehouse_issue_material_items',
    'product_stock','warehouse_receipts_product','warehouse_receipt_product_items',
    'warehouse_issues_product','warehouse_issue_product_items'
  ]
  loop
    execute format(
      'drop policy if exists "wh_read_%I" on %I;
       create policy "wh_read_%I" on %I for select using (auth.uid() is not null);
       drop policy if exists "wh_write_%I" on %I;
       create policy "wh_write_%I" on %I for all using (current_user_role() in (''admin'',''warehouse_keeper''));',
      t, t, t, t, t, t, t, t
    );
  end loop;
end;
$$;

-- Quality: all read, qc_staff + admin write
do $$
declare t text;
begin
  foreach t in array array[
    'quality_inspections_material','quality_inspection_material_items',
    'quality_inspections_product','quality_inspection_product_items',
    'quality_inspections_packaging','quality_inspection_packaging_items'
  ]
  loop
    execute format(
      'drop policy if exists "qc_read_%I" on %I;
       create policy "qc_read_%I" on %I for select using (auth.uid() is not null);
       drop policy if exists "qc_write_%I" on %I;
       create policy "qc_write_%I" on %I for all using (current_user_role() in (''admin'',''qc_staff'',''production_manager''));',
      t, t, t, t, t, t, t, t
    );
  end loop;
end;
$$;

-- ============================================================
-- EQUIPMENT (Thiết bị / Máy móc)
-- ============================================================

create table if not exists equipment (
  id            uuid primary key default gen_random_uuid(),
  code          text unique not null,
  name          text not null,
  model         text,
  manufacturer  text,
  serial_number text,
  location      text,
  purchase_date date,
  status        text not null default 'active'
                  check (status in ('active', 'maintenance', 'broken', 'retired')),
  notes         text,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists equipment_logs (
  id             uuid primary key default gen_random_uuid(),
  equipment_id   uuid not null references equipment(id) on delete cascade,
  log_type       text not null default 'maintenance'
                   check (log_type in ('maintenance', 'repair', 'inspection', 'calibration')),
  performed_date date not null default current_date,
  performed_by   text,
  description    text not null,
  result         text check (result in ('ok', 'needs_repair', 'completed', 'failed')),
  next_date      date,
  cost           numeric(15,2),
  downtime_hours numeric(6,2),
  notes          text,
  created_by     uuid references profiles(id),
  created_at     timestamptz not null default now()
);

-- ── Spare parts / Phụ tùng vật tư ────────────────────────────
create table if not exists spare_parts (
  id            uuid primary key default gen_random_uuid(),
  code          text unique not null,
  name          text not null,
  unit          text,
  stock         numeric(12,2) not null default 0,
  min_stock     numeric(12,2) not null default 0,
  location      text,
  supplier      text,
  unit_cost     numeric(15,2),
  notes         text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ── Maintenance schedules / Lịch bảo dưỡng định kỳ ──────────
create table if not exists maintenance_schedules (
  id              uuid primary key default gen_random_uuid(),
  equipment_id    uuid not null references equipment(id) on delete cascade,
  name            text not null,
  frequency_type  text not null
                    check (frequency_type in ('daily','weekly','monthly','quarterly','yearly')),
  frequency_value int  not null default 1,
  description     text,
  assigned_to     text,
  last_done_date  date,
  next_due_date   date,
  is_active       boolean not null default true,
  created_at      timestamptz not null default now()
);

-- ── Equipment work orders / Phiếu công việc ──────────────────
create table if not exists equipment_work_orders (
  id              uuid primary key default gen_random_uuid(),
  code            text unique not null,
  equipment_id    uuid not null references equipment(id),
  schedule_id     uuid references maintenance_schedules(id),
  wo_type         text not null default 'corrective'
                    check (wo_type in ('preventive','corrective','inspection','calibration')),
  priority        text not null default 'normal'
                    check (priority in ('low','normal','high','urgent')),
  status          text not null default 'open'
                    check (status in ('open','in_progress','waiting_parts','completed','cancelled')),
  title           text not null,
  description     text,
  reported_by     text,
  assigned_to     text,
  scheduled_date  date,
  started_at      timestamptz,
  completed_at    timestamptz,
  downtime_hours  numeric(6,2),
  total_cost      numeric(15,2),
  root_cause      text,
  resolution      text,
  notes           text,
  created_by      uuid references profiles(id),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ── Parts used in work order ─────────────────────────────────
create table if not exists wo_parts_used (
  id            uuid primary key default gen_random_uuid(),
  wo_id         uuid not null references equipment_work_orders(id) on delete cascade,
  spare_part_id uuid not null references spare_parts(id),
  quantity      numeric(12,2) not null,
  unit_cost     numeric(15,2),
  notes         text
);

-- ── Spare parts stock movements ──────────────────────────────
create table if not exists spare_parts_movements (
  id            uuid primary key default gen_random_uuid(),
  spare_part_id uuid not null references spare_parts(id),
  change_qty    numeric(12,2) not null,
  reason        text,
  wo_id         uuid references equipment_work_orders(id),
  created_by    uuid references profiles(id),
  created_at    timestamptz not null default now()
);

alter table equipment              enable row level security;
alter table equipment_logs         enable row level security;
alter table spare_parts            enable row level security;
alter table maintenance_schedules  enable row level security;
alter table equipment_work_orders  enable row level security;
alter table wo_parts_used          enable row level security;
alter table spare_parts_movements  enable row level security;

do $$
declare t text;
begin
  foreach t in array array[
    'equipment','equipment_logs','spare_parts','maintenance_schedules',
    'equipment_work_orders','wo_parts_used','spare_parts_movements'
  ]
  loop
    execute format(
      'drop policy if exists "eq_read_%I" on %I;
       create policy "eq_read_%I" on %I for select using (auth.uid() is not null);
       drop policy if exists "eq_write_%I" on %I;
       create policy "eq_write_%I" on %I for all using (current_user_role() in (''admin'',''production_manager''));',
      t, t, t, t, t, t, t, t
    );
  end loop;
end;
$$;

-- ============================================================
-- SEED DATA
-- ============================================================

insert into units (name) values
  ('kg'), ('g'), ('mg'), ('L'), ('mL'), ('chai'), ('hộp'), ('lọ'),
  ('túi'), ('gói'), ('viên'), ('cái'), ('cuộn'), ('tờ'), ('bộ')
on conflict do nothing;
