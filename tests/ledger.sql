-- Run against a disposable PostgreSQL database with the catalog and ledger migrations installed.
begin;
do $$
declare
 sku text := gen_random_uuid()::text;
 oid uuid := gen_random_uuid();
 row_data jsonb;
 result jsonb;
begin
 assert not has_function_privilege('anon','public.tixie_ledger(jsonb)','execute');
 assert not has_table_privilege('authenticated','public.tixie_orders','select');
 insert into public.rentals values (sku,'{"stock":1}');
 row_data := jsonb_build_object('id',oid,'version',0,'status','Diproses','service',1,'productId','1:'||sku,'quantity',1,'start','2027-02-01','end','2027-02-03');
 result := public.tixie_ledger(jsonb_build_object('action','save','row',row_data));
 assert result ? 'rows';
 assert public.tixie_used('1:'||sku,'2027-02-03','2027-02-03') = 1;
 assert public.tixie_used('1:'||sku,'2027-02-04','2027-02-04') = 0;
 result := public.tixie_ledger(jsonb_build_object('action','save','row',row_data));
 assert result ? 'error','outdated edits must fail';
 result := public.tixie_ledger(jsonb_build_object('action','save','row',row_data||jsonb_build_object('id',gen_random_uuid())));
 assert result ? 'error','overlapping reservations must fail';
 assert public.tixie_used('1:'||sku) = 1;
 perform public.tixie_ledger(jsonb_build_object('action','remove','row',row_data||'{"version":1}'));
 assert public.tixie_used('1:'||sku) = 0;
 perform public.tixie_ledger(jsonb_build_object('action','restore','row',row_data||'{"version":2}'));
 assert public.tixie_used('1:'||sku) = 1;
 assert (select count(*) from public.tixie_history where order_id=oid)=3;
 result := public.tixie_ledger(jsonb_build_object('action','import','rows',jsonb_build_array(row_data)));
 assert result->>'imported'='0';
end
$$;
rollback;
