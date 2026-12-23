-- RAHMAT SHOP: run once in Supabase > SQL Editor
create table profiles (id uuid primary key references auth.users on delete cascade, full_name text, phone text);
create table admins (user_id uuid primary key references auth.users on delete cascade);
create table categories (id text primary key, name_bn text not null, name_en text);
create table products (
  id text primary key, category_id text not null references categories,
  name_bn text not null, name_en text, description text, images text[] not null default '{}',
  active boolean not null default true, created_at timestamptz not null default now());
create table variants (
  id uuid primary key default gen_random_uuid(), product_id text not null references products on delete cascade,
  label text not null, price int not null check (price >= 0), old_price int,
  stock int not null default 0 check (stock >= 0));
create table addresses (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users on delete cascade,
  district text not null, area text not null, address text not null);
create table wishlist (user_id uuid default auth.uid() references auth.users on delete cascade,
  product_id text references products on delete cascade, primary key (user_id, product_id));
create table reviews (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users on delete cascade,
  product_id text not null references products on delete cascade, rating int not null check (rating between 1 and 5),
  body text, approved boolean not null default false);
create table orders (
  id uuid primary key default gen_random_uuid(),
  order_no text unique not null default 'RS-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,8)),
  user_id uuid references auth.users on delete set null,
  name text not null, phone text not null, address text not null, district text not null, area text not null, note text,
  method text not null check (method in ('cod','bkash','nagad')), payment_status text not null default 'unpaid',
  status text not null default 'pending' check (status in ('pending','confirmed','processing','shipped','delivered','cancelled')),
  delivery int not null default 0, total int not null default 0, created_at timestamptz not null default now());
create table order_items (
  id bigint generated always as identity primary key, order_id uuid not null references orders on delete cascade,
  variant_id uuid references variants on delete set null, name text not null, price int not null, qty int not null);
create table banners (id bigint generated always as identity primary key, title text, image text, link text, active boolean default true);
create table settings (key text primary key, value int not null);
create table subscribers (email text primary key check (email like '%@%'));

create function is_admin() returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from admins where user_id = auth.uid()) $$;

create function new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin insert into profiles (id, full_name) values (new.id, new.raw_user_meta_data->>'full_name'); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function new_user();

-- Row level security: admins manage everything
do $$ declare t text; begin
  foreach t in array array['profiles','admins','categories','products','variants','addresses','wishlist','reviews','orders','order_items','banners','settings','subscribers'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy admin_all on %I for all using (is_admin()) with check (is_admin())', t);
  end loop;
end $$;
create policy read on categories for select using (true);
create policy read on products for select using (active);
create policy read on variants for select using (exists (select 1 from products p where p.id = product_id and p.active));
create policy read on banners for select using (active);
create policy read on settings for select using (true);
create policy own on profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy own on addresses for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own on wishlist for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy read on reviews for select using (approved or user_id = auth.uid());
create policy add on reviews for insert with check (user_id = auth.uid() and not approved);
create policy own on orders for select using (user_id = auth.uid());
create policy own on order_items for select using (exists (select 1 from orders o where o.id = order_id and o.user_id = auth.uid()));
create policy join_list on subscribers for insert with check (true);

-- Orders are created only here, so prices and totals cannot be faked by the browser
-- p: {name, phone, address, district, area, note, method, items:[{variant_id, qty}]}
create function place_order(p jsonb) returns text language plpgsql security definer set search_path = public as $$
declare o orders; i jsonb; v record; q int; sub int := 0; fee int;
begin
  if coalesce(p->>'phone','') !~ '^01[3-9][0-9]{8}$' then raise exception 'invalid phone'; end if;
  if coalesce(trim(p->>'name'),'') = '' or coalesce(trim(p->>'address'),'') = '' then raise exception 'name and address required'; end if;
  if coalesce(jsonb_array_length(p->'items'),0) not between 1 and 30 then raise exception 'invalid cart'; end if;
  select value into fee from settings where key = case when p->>'district' = 'ঢাকা' then 'delivery_dhaka' else 'delivery_outside' end;
  insert into orders (user_id,name,phone,address,district,area,note,method,delivery)
  values (auth.uid(),p->>'name',p->>'phone',p->>'address',p->>'district',p->>'area',p->>'note',p->>'method',coalesce(fee,0))
  returning * into o;
  for i in select * from jsonb_array_elements(p->'items') loop
    q := (i->>'qty')::int;
    if q is null or q not between 1 and 50 then raise exception 'invalid quantity'; end if;
    update variants x set stock = x.stock - q from products pr
      where x.id = (i->>'variant_id')::uuid and pr.id = x.product_id and pr.active and x.stock >= q
      returning x.id, x.price, pr.name_bn || ' (' || x.label || ')' as title into v;
    if not found then raise exception 'out of stock'; end if;
    insert into order_items (order_id,variant_id,name,price,qty) values (o.id,v.id,v.title,v.price,q);
    sub := sub + v.price * q;
  end loop;
  update orders set total = sub + o.delivery where id = o.id;
  return o.order_no;
end $$;

create function track_order(p_no text, p_phone text) returns table (status text, total int, created_at timestamptz)
language sql stable security definer set search_path = public
as $$ select status, total, created_at from orders where order_no = upper(p_no) and phone = p_phone $$;

-- Cancelling returns stock; a cancelled order stays cancelled
create function on_status() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.status = 'cancelled' and new.status <> 'cancelled' then raise exception 'order already cancelled'; end if;
  if new.status = 'cancelled' and old.status <> 'cancelled' then
    update variants v set stock = v.stock + s.q
    from (select variant_id, sum(qty) q from order_items where order_id = new.id group by variant_id) s where v.id = s.variant_id;
  end if;
  return new;
end $$;
create trigger status_change before update of status on orders for each row execute function on_status();

insert into storage.buckets (id,name,public) values ('products','products',true);
create policy product_images_admin on storage.objects for all
  using (bucket_id = 'products' and public.is_admin()) with check (bucket_id = 'products' and public.is_admin());

-- Sample data: change prices, stock and delivery charges
insert into settings values ('delivery_dhaka',70),('delivery_outside',130);
insert into categories values ('food','খাদ্য ও মুদি','Food'),('clothing','পোশাক ও লাইফস্টাইল','Clothing');
with s(id,cat,name,label,price,old) as (values
 ('honey','food','খাঁটি মধু','৫০০ গ্রাম',550,650),('honeynut','food','হানিনাটস','৫০০ গ্রাম',750,850),
 ('gur','food','খেজুরের গুড়','১ কেজি',320,380),('dates','food','প্রিমিয়াম খেজুর','৫০০ গ্রাম',600,700),
 ('ghee','food','গাওয়া ঘি','৫০০ গ্রাম',850,950),('shawl','clothing','ডিজাইনার শীতের চাদর','ফ্রি সাইজ',990,1250),
 ('china','clothing','চায়না শীতের চাদর','ফ্রি সাইজ',850,1000),('cap','clothing','ক্যালিগ্রাফি ক্যাপ','ফ্রি সাইজ',350,450)),
p as (insert into products (id,category_id,name_bn) select id,cat,name from s)
insert into variants (product_id,label,price,old_price,stock) select id,label,price,old,20 from s;
