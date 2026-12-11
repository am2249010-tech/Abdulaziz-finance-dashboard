alter table public.finance_categories
  drop constraint if exists finance_categories_type_check;

alter table public.finance_categories
  add constraint finance_categories_type_check
  check (type in ('Income','Other Income','Expense','Other Expense'));
