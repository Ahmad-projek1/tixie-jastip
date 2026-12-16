create table if not exists ads (sku text primary key, item jsonb not null);
alter table ads enable row level security;
create table if not exists rentals (sku text primary key, item jsonb not null);
alter table rentals enable row level security;
create table if not exists rentalads (sku text primary key, item jsonb not null);
alter table rentalads enable row level security;
