-- At most 3 orders per phone number per hour
create function limit_orders() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtext(new.phone));
  if (select count(*) from orders where phone = new.phone and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'too many orders';
  end if;
  return new;
end $$;
create trigger order_limit before insert on orders for each row execute function limit_orders();
create unique index one_review on reviews (user_id, product_id);
