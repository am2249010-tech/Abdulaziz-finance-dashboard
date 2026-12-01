# Abdulaziz Finance Dashboard

React + Vite + Supabase finance dashboard.

## Included
- Income, Other Income, Expense, Other Expense, Transfer, Refund, Adjustment
- Other Income / Other Expense custom subcategories (stored per user in Supabase)
- Built-in Other Expense categories: For Family, For Agr., For Charity, For Benzene, For Fertilizer
- Create, edit, delete transactions; realtime refresh across signed-in devices
- Dashboard totals, monthly/yearly/custom/all-time reports, category breakdown
- Settings: profile display name, password update/reset, currency preference, language preference, light/dark preference, category management
- CSV export, JSON backup, legacy browser transaction import

## Required Vercel environment variables
- `VITE_SUPABASE_URL` = `https://ennxbsbppnstkrhpnlbk.supabase.co` (Project URL only; no `/rest/v1/`)
- `VITE_SUPABASE_ANON_KEY` = Supabase publishable/anon public key

Never expose a service_role key in frontend environment variables.

## Database
Run the complete `supabase-schema.sql` in Supabase SQL Editor. It creates/updates `finance_entries` and creates `finance_categories` with per-user RLS policies. Realtime must be enabled for `finance_entries` for live updates.

## Deploy
Upload the contents of this folder to the existing GitHub repository. Vercel build command: `npm run build`; output directory: `dist`.

## Notes
- The currency, theme and language selection are browser preferences. Language selection is a stored preference; full interface translation is not yet implemented.
- Refunds are counted as income and adjustments/transfers are shown separately; they do not alter the net balance formula.
- Old local records are imported only when the user explicitly chooses import from the same browser where those records exist.
