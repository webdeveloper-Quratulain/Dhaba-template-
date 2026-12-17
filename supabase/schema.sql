-- =========================================================
-- EATERY TEMPLATE: SCHEMA
-- =========================================================
create extension if not exists "pgcrypto";

-- ---------- EATERIES ----------
create table if not exists eateries (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_en text not null,
  name_ur text,
  tagline_en text,
  tagline_ur text,
  about_en text,
  about_ur text,
  logo_url text,
  hero_url text,
  primary_color text not null default '#C2410C',
  accent_color text not null default '#F59E0B',
  phone text,
  whatsapp text,
  address_en text,
  address_ur text,
  lat double precision,
  lng double precision,
  map_embed_url text,
  currency_symbol text not null default 'Rs',
  delivery_enabled boolean not null default true,
  delivery_fee integer not null default 0,
  min_delivery_order integer not null default 0,
  dine_in_enabled boolean not null default true,
  takeaway_enabled boolean not null default true,
  accepting_orders boolean not null default true,
  default_lang text not null default 'en' check (default_lang in ('en','ur')),
  timezone text not null default 'Asia/Karachi',
  hours jsonb not null default '{}'::jsonb,
  facebook_url text,
  instagram_url text,
  order_counter integer not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- OWNERS ----------
create table if not exists eatery_owners (
  eatery_id uuid not null references eateries(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner',
  primary key (eatery_id, user_id)
);

-- ---------- CATEGORIES ----------
create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  eatery_id uuid not null references eateries(id) on delete cascade,
  name_en text not null,
  name_ur text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists idx_categories_eatery on categories(eatery_id, sort_order);

-- ---------- MENU ITEMS ----------
create table if not exists menu_items (
  id uuid primary key default gen_random_uuid(),
  eatery_id uuid not null references eateries(id) on delete cascade,
  category_id uuid references categories(id) on delete set null,
  name_en text not null,
  name_ur text,
  description_en text,
  description_ur text,
  price integer not null check (price >= 0),
  image_url text,
  is_veg boolean not null default false,
  is_available boolean not null default true,
  is_popular boolean not null default false,
  is_special_today boolean not null default false,
  special_price integer check (special_price is null or special_price >= 0),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_items_eatery on menu_items(eatery_id, category_id, sort_order);

-- ---------- ORDERS ----------
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  eatery_id uuid not null references eateries(id) on delete cascade,
  order_no integer not null default 0,
  type text not null check (type in ('dine_in','takeaway','delivery')),
  table_no text,
  customer_name text,
  phone text,
  address text,
  notes text,
  subtotal integer not null default 0,
  delivery_fee integer not null default 0,
  total integer not null default 0,
  status text not null default 'new'
    check (status in ('new','preparing','ready','completed','cancelled')),
  created_at timestamptz not null default now(),
  unique (eatery_id, order_no)
);
create index if not exists idx_orders_eatery_date on orders(eatery_id, created_at desc);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  eatery_id uuid not null references eateries(id) on delete cascade,
  menu_item_id uuid references menu_items(id) on delete set null,
  name_snapshot text not null,
  price_snapshot integer not null,
  qty integer not null check (qty > 0),
  item_note text
);
create index if not exists idx_order_items_order on order_items(order_id);

-- Per-eatery order number (atomic)
create or replace function set_order_no() returns trigger
language plpgsql as $$
begin
  update eateries
     set order_counter = order_counter + 1
   where id = new.eatery_id
   returning order_counter into new.order_no;
  return new;
end $$;

drop trigger if exists trg_order_no on orders;
create trigger trg_order_no before insert on orders
for each row execute function set_order_no();

-- ---------- REVIEWS ----------
create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  eatery_id uuid not null references eateries(id) on delete cascade,
  name text not null,
  rating integer not null check (rating between 1 and 5),
  comment text,
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_reviews_eatery on reviews(eatery_id, created_at desc);

-- ---------- GALLERY ----------
create table if not exists gallery_images (
  id uuid primary key default gen_random_uuid(),
  eatery_id uuid not null references eateries(id) on delete cascade,
  url text not null,
  caption_en text,
  caption_ur text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_gallery_eatery on gallery_images(eatery_id, sort_order);

-- =========================================================
-- ROW LEVEL SECURITY
-- =========================================================
create or replace function is_owner(eid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from eatery_owners
    where eatery_id = eid and user_id = auth.uid()
  );
$$;

alter table eateries       enable row level security;
alter table eatery_owners  enable row level security;
alter table categories     enable row level security;
alter table menu_items     enable row level security;
alter table orders         enable row level security;
alter table order_items    enable row level security;
alter table reviews        enable row level security;
alter table gallery_images enable row level security;

-- Public read
create policy "public read eateries"   on eateries       for select using (true);
create policy "public read categories" on categories     for select using (is_active);
create policy "public read items"      on menu_items     for select using (true);
create policy "public read reviews"    on reviews        for select using (is_approved);
create policy "public read gallery"    on gallery_images for select using (true);

-- Owner full access (own eatery only)
create policy "owner eateries"   on eateries       for all using (is_owner(id))         with check (is_owner(id));
create policy "owner categories" on categories     for all using (is_owner(eatery_id))  with check (is_owner(eatery_id));
create policy "owner items"      on menu_items     for all using (is_owner(eatery_id))  with check (is_owner(eatery_id));
create policy "owner orders"     on orders         for all using (is_owner(eatery_id))  with check (is_owner(eatery_id));
create policy "owner order_items" on order_items   for all using (is_owner(eatery_id))  with check (is_owner(eatery_id));
create policy "owner reviews"    on reviews        for all using (is_owner(eatery_id))  with check (is_owner(eatery_id));
create policy "owner gallery"    on gallery_images for all using (is_owner(eatery_id))  with check (is_owner(eatery_id));
create policy "own membership"   on eatery_owners  for select using (user_id = auth.uid());

-- NOTE: Customers can NOT insert orders/reviews directly.
-- Those go through our API routes (service role) after validation.

-- =========================================================
-- STORAGE (images)
-- =========================================================
insert into storage.buckets (id, name, public)
values ('eatery-media', 'eatery-media', true)
on conflict (id) do nothing;

create policy "media public read" on storage.objects
  for select using (bucket_id = 'eatery-media');

create policy "media owner insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'eatery-media' and exists (
      select 1 from eatery_owners o
      where o.user_id = auth.uid()
        and o.eatery_id::text = (storage.foldername(name))[1]
    )
  );

create policy "media owner update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'eatery-media' and exists (
      select 1 from eatery_owners o
      where o.user_id = auth.uid()
        and o.eatery_id::text = (storage.foldername(name))[1]
    )
  );

create policy "media owner delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'eatery-media' and exists (
      select 1 from eatery_owners o
      where o.user_id = auth.uid()
        and o.eatery_id::text = (storage.foldername(name))[1]
    )
  );

-- =========================================================
-- REALTIME (live order alerts for admin)
-- =========================================================
alter publication supabase_realtime add table orders;