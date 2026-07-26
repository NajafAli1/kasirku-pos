-- KasirKu - migration 003
-- Portfolio polish: category icon key, supplier city/active flag, customer membership fields.

alter table categories
  add column if not exists icon text;

alter table suppliers
  add column if not exists city text;

alter table suppliers
  add column if not exists is_active boolean not null default true;

alter table customers
  add column if not exists member_since date;

alter table customers
  add column if not exists status text not null default 'active';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'customers_status_check'
  ) then
    alter table customers
      add constraint customers_status_check check (status in ('active', 'inactive'));
  end if;
end $$;
