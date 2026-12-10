# Abdulaziz Finance Dashboard

React + Vite + Supabase personal finance dashboard.

## Features
- Income, Other Income, Expense, Other Expense, Transfer, Refund and Adjustment transactions
- Custom subcategories for all four income/expense types
- Built-in Other Expense categories: For Family, For Agr., For Charity, For Benzene and For Fertilizer
- Create, edit and delete transactions
- Dashboard totals and monthly, yearly, custom-range and all-time reports
- Settings for profile name, password, currency, language preference and theme
- CSV export, JSON backup and optional import of older browser-local transactions
- Supabase authentication, per-user Row Level Security and realtime transaction refresh

## Supabase setup
The connected Supabase project URL is:

`https://ennxbsbppnstkrhpnlbk.supabase.co`

The app requires two Vercel environment variables:
- `VITE_SUPABASE_URL`: the Project URL above (do not append `/rest/v1/`)
- `VITE_SUPABASE_ANON_KEY`: the project's **publishable** key (or legacy anon public key)

Get the publishable key from Supabase Project Settings → API Keys. Never put a `service_role` or secret key in frontend environment variables.

The project already contains the `finance_entries` and `finance_categories` tables. If setting up a fresh database, run the complete `supabase-schema.sql` in Supabase SQL Editor. The SQL is designed to be re-runnable. Realtime updates use the `finance_entries` table.

## Deploy with Vercel
1. Keep the Vercel Root Directory set to the folder containing this `package.json`.
2. Build Command: `npm run build`.
3. Output Directory: `dist`.
4. Add both environment variables above for Production, Preview and Development.
5. Push changes to the connected GitHub branch. Vercel should create a new deployment automatically.
6. After adding or changing environment variables, redeploy so the new build receives them.

## Local development
```bash
npm install
npm run dev
```

To verify a production build:
```bash
npm run build
npm run preview
```

## Project structure
- `src/main.jsx`
- `src/style.css`
- `index.html`
- `package.json`
- `vite.config.js`
- `supabase-schema.sql`

## Notes
- Currency, theme and language preference are stored in the current browser. Full interface translation is not yet implemented; the complete interface is currently in English.
- Refunds are counted as income. Transfers and adjustments are shown separately and are not included in the balance formula.
- Existing local-only records are imported only if the user explicitly chooses the import option in the browser that holds those records.
