-- Run once after schema.sql
create function best_sellers() returns table (product_id text, sold bigint)
language sql stable security definer set search_path = public as $$
  select v.product_id, sum(i.qty) from order_items i
  join orders o on o.id = i.order_id join variants v on v.id = i.variant_id
  where o.status <> 'cancelled' group by v.product_id $$;

-- Sample weights: change the prices
insert into variants (product_id,label,price,old_price,stock) values
 ('honey','২৫০ গ্রাম',300,350,20),('honey','১ কেজি',1050,1250,20),
 ('ghee','২৫০ গ্রাম',450,500,20),('ghee','১ কেজি',1650,1850,20);
