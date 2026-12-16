create table if not exists public.products (sku text primary key, item jsonb not null);
alter table public.products enable row level security;
create table if not exists public.ads (sku text primary key, item jsonb not null);
alter table public.ads enable row level security;
create table if not exists public.rentals (sku text primary key, item jsonb not null);
alter table public.rentals enable row level security;
create table if not exists public.rentalads (sku text primary key, item jsonb not null);
alter table public.rentalads enable row level security;
revoke all on public.products, public.ads, public.rentals, public.rentalads from anon, authenticated;
grant select, insert, update, delete on public.products, public.ads, public.rentals, public.rentalads to service_role;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tixies-images','tixies-images',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
