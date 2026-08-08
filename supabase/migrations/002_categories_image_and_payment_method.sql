-- KasirKu - migration 002
-- 1) Fix white-screen bug on /products: categories.image_url column was missing
-- 2) Add payment_method column to sales for the QRIS (simulation) payment flow

alter table categories
  add column if not exists image_url text;

alter table sales
  add column if not exists payment_method text not null default 'cash';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'sales_payment_method_check'
  ) then
    alter table sales
      add constraint sales_payment_method_check check (payment_method in ('cash', 'qris'));
  end if;
end $$;
