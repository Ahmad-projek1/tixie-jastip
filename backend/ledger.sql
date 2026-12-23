-- No changes to the four existing catalog tables. Only the backend can use these RPCs.
create table public.tixie_orders (
  id uuid primary key,
  invoice bigint generated always as identity unique,
  version integer not null default 1,
  deleted boolean not null default false,
  item jsonb not null check (jsonb_typeof(item) = 'object'),
  updated_at timestamptz not null default now()
);
create index tixie_orders_product on public.tixie_orders ((item->>'productId')) where not deleted;
create table public.tixie_history (
  revision bigint generated always as identity primary key,
  order_id uuid not null references public.tixie_orders(id),
  action text not null,
  changed_at timestamptz not null default now(),
  snapshot jsonb not null
);
alter table public.tixie_orders enable row level security;
alter table public.tixie_history enable row level security;
revoke all on public.tixie_orders, public.tixie_history from public, anon, authenticated;
grant select,insert,update on public.tixie_orders to service_role;
grant select,insert on public.tixie_history to service_role;
revoke all on sequence public.tixie_orders_invoice_seq,public.tixie_history_revision_seq from public, anon, authenticated;
grant usage,select on sequence public.tixie_orders_invoice_seq,public.tixie_history_revision_seq to service_role;

-- Jastip consumes stock when confirmed. Rental consumes capacity for inclusive dates only.
create function public.tixie_used(product_key text, first_day date default null, last_day date default null)
returns integer language sql stable security invoker set search_path='' as $$
  with active as (
    select (item->>'quantity')::int qty,(item->>'start')::date d1,(item->>'end')::date d2
    from public.tixie_orders
    where not deleted and item->>'productId'=product_key
    and (item->>'status'='Diproses' or (left(product_key,2)='0:' and item->>'status'='Selesai'))
  ), changes as (
    select d1 d,qty diff from active union all select d2+1,-qty from active
  ), usage as (
    select d,sum(sum(diff)) over(order by d) total from changes group by d
  )
  select case when left(product_key,2)='0:' then coalesce((select sum(qty) from active),0)
    else greatest(
      coalesce((select max(total) from usage where (first_day is null or d>=first_day) and (last_day is null or d<=last_day)),0),
      coalesce((select sum(qty) from active where first_day between d1 and d2),0)
    ) end::integer
$$;

create function public.tixie_catalog(kind text)
returns jsonb language sql stable security invoker set search_path='' as $$
  select coalesce(jsonb_agg((p.item - 'available') || jsonb_build_object('id',p.sku) ||
   case when p.item->>'stock' is null then '{}'::jsonb else
   jsonb_build_object('available',greatest(0,(p.item->>'stock')::integer-
    public.tixie_used(p.prefix||p.sku,(now() at time zone 'Asia/Jakarta')::date,(now() at time zone 'Asia/Jakarta')::date))) end),'[]'::jsonb)
  from (select sku,item,'0:' prefix from public.products where kind='products'
   union all select sku,item,'1:' prefix from public.rentals where kind='rentals') p
$$;

create function public.tixie_ledger(payload jsonb) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare
 op text := payload->>'action';
 entry jsonb := payload->'row';
 rid uuid;
 seq bigint;
 oldrow public.tixie_orders%rowtype;
 product_key text;
 capacity integer;
 kind text;
 code text;
 affected integer := 0;
begin
 if op is null or op not in ('load','save','remove','restore','import','inventory','backup') then
  return jsonb_build_object('error','Tindakan tidak valid.');
 end if;
 if op not in ('load','backup') then
  -- Serialize inventory checks with reservations. A failed validation rolls back this function's writes.
  perform pg_advisory_xact_lock(836143260);
 end if;
 if op='inventory' then
  kind:=payload->>'table';
  code:=payload->>'sku';
  product_key:=(case when kind='rentals' then '1:' else '0:' end)||code;
  if kind not in ('products','rentals') or code is null or code !~ '^[a-zA-Z0-9._-]+$' then raise exception 'invalid product'; end if;
  if payload->>'remove'='true' then
    if exists(select 1 from public.tixie_orders where not deleted and item->>'productId'=product_key and item->>'status' in ('Menunggu','Diproses')) then
      return jsonb_build_object('error','Selesaikan atau batalkan pesanan aktif sebelum menghapus produk.');
    end if;
    execute format('delete from public.%I where sku=$1',kind) using code;
  else
    capacity:=(entry->>'stock')::int;
    if capacity is not null and capacity<public.tixie_used(product_key) then
     return jsonb_build_object('error','Stok lebih kecil dari jumlah yang sudah digunakan.');
    end if;
    execute format('insert into public.%I (sku,item) values ($1,$2) on conflict(sku) do update set item=excluded.item',kind) using code,entry-'available';
  end if;
  return '{"ok":true}'::jsonb;
 elsif op='import' then
  for entry in select value from jsonb_array_elements(payload->'rows') loop
   rid:=(entry->>'id')::uuid;
   insert into public.tixie_orders(id,item) values(rid,entry-'id') on conflict(id) do nothing;
   if found then
    insert into public.tixie_history(order_id,action,snapshot) values(rid,'Impor',entry-'id');
    affected:=affected+1;
   end if;
  end loop;
 elsif op in ('save','remove','restore') then
  rid:=(entry->>'id')::uuid;
  select * into oldrow from public.tixie_orders where id=rid for update;
  if coalesce(oldrow.version,0) is distinct from (entry->>'version')::integer or
    (op in ('remove','restore') and oldrow.id is null) or
    (oldrow.id is not null and oldrow.deleted <> (op='restore')) then
    return jsonb_build_object('error','Pesanan sudah berubah di perangkat lain. Tutup formulir dan sinkronkan ulang.');
  end if;
  if op in ('remove','restore') then entry:=oldrow.item; end if;
  entry:=entry-'id'-'version'-'invoice';
  product_key:=nullif(entry->>'productId','');
  if product_key is not null and op<>'remove' and entry->>'status' in ('Menunggu','Diproses','Selesai') then
    if left(product_key,2)='0:' then
     select (item->>'stock')::integer into capacity from public.products where sku=substr(product_key,3);
    else
     select (item->>'stock')::integer into capacity from public.rentals where sku=substr(product_key,3);
    end if;
    if not found and (oldrow.item->>'productId' is distinct from product_key or entry->>'status'<>'Selesai') then
     return jsonb_build_object('error','Produk tidak ditemukan. Pilih produk lain.');
    end if;
  end if;
  insert into public.tixie_orders(id,item) values(rid,entry)
   on conflict(id) do update set version=public.tixie_orders.version+1,deleted=(op='remove'),item=entry,updated_at=now();
  if capacity is not null and public.tixie_used(product_key)>capacity then
   raise exception 'capacity' using errcode='P0001';
  end if;
  insert into public.tixie_history(order_id,action,snapshot) values(rid,case when op='remove' then 'Arsip' when op='restore' then 'Pulihkan' when oldrow.id is null then 'Tambah' else 'Edit' end,entry);
 end if;
 select coalesce(max(revision),0) into seq from public.tixie_history;
 if op='load' and (payload->>'since')::bigint=seq then return jsonb_build_object('unchanged',true,'revision',seq); end if;
 return jsonb_build_object('revision',seq,'imported',affected,
  'rows',coalesce((select jsonb_agg(o.item||jsonb_build_object('id',o.id,'invoice','TX-'||o.invoice,'version',o.version,'archived',o.deleted) order by o.updated_at desc,o.invoice desc) from public.tixie_orders o),'[]'::jsonb),
  'events',coalesce((select jsonb_agg(to_jsonb(h) order by h.revision desc) from (
   select h.revision,h.action,h.changed_at,'TX-'||o.invoice invoice,h.snapshot
   from public.tixie_history h join public.tixie_orders o on o.id=h.order_id order by h.revision desc limit case when op='backup' then null else 80 end) h),'[]'::jsonb)
 );
exception when sqlstate 'P0001' then
 if sqlerrm='capacity' then return jsonb_build_object('error','Stok tidak cukup atau jadwal sewa bertabrakan. Periksa jumlah dan tanggal.'); end if;
 raise;
end
$$;

revoke all on function public.tixie_used(text,date,date), public.tixie_catalog(text), public.tixie_ledger(jsonb) from public,anon,authenticated;
grant execute on function public.tixie_used(text,date,date), public.tixie_catalog(text), public.tixie_ledger(jsonb) to service_role;
notify pgrst,'reload schema';
