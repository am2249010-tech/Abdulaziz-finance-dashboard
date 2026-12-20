-- Secure accounting views and correct ledger balances.
-- Views run with caller permissions so underlying row-level security policies apply.
create or replace view public.account_balances
with (security_invoker = true)
as
select
  a.user_id,
  a.id as account_id,
  a.code,
  a.name,
  a.account_type,
  a.currency,
  coalesce(sum(jl.debit), 0)::numeric(18,2) as total_debit,
  coalesce(sum(jl.credit), 0)::numeric(18,2) as total_credit,
  case
    when a.account_type in ('asset','expense')
      then coalesce(sum(jl.debit - jl.credit), 0)
    else coalesce(sum(jl.credit - jl.debit), 0)
  end::numeric(18,2) as balance
from public.accounting_accounts a
left join public.journal_entries je
  on je.user_id = a.user_id and je.status = 'posted'
left join public.journal_lines jl
  on jl.journal_entry_id = je.id
  and jl.user_id = a.user_id
  and jl.account_id = a.id
where a.is_active = true
group by a.user_id,a.id,a.code,a.name,a.account_type,a.currency;

create or replace view public.general_ledger
with (security_invoker = true)
as
select
  jl.user_id,
  je.id as journal_entry_id,
  je.entry_number,
  je.entry_date,
  a.id as account_id,
  a.code as account_code,
  a.name as account_name,
  a.account_type,
  jl.description,
  jl.debit,
  jl.credit,
  case
    when a.account_type in ('asset','expense')
      then sum(jl.debit - jl.credit) over (
        partition by jl.user_id,a.id
        order by je.entry_date,je.entry_number,jl.created_at,jl.id
        rows between unbounded preceding and current row
      )
    else sum(jl.credit - jl.debit) over (
        partition by jl.user_id,a.id
        order by je.entry_date,je.entry_number,jl.created_at,jl.id
        rows between unbounded preceding and current row
      )
  end as running_balance
from public.journal_lines jl
join public.journal_entries je
  on je.id = jl.journal_entry_id
  and je.user_id = jl.user_id
  and je.status = 'posted'
join public.accounting_accounts a
  on a.id = jl.account_id
  and a.user_id = jl.user_id
where a.is_active = true;
