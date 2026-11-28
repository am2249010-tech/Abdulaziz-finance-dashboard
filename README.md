# Abdulaziz Finance Dashboard

## Deploy/build
1. Upload the contents of this folder to the existing GitHub/Vercel project (keep the `src/` folder).
2. Vercel build command: `npm run build`; output directory: `dist`.
3. Add Vercel Environment Variables:
   - `VITE_SUPABASE_URL` = Supabase Project URL (not the `/rest/v1/` URL)
   - `VITE_SUPABASE_ANON_KEY` = Supabase anon/public key
4. In Supabase > SQL Editor, run `supabase-schema.sql`.
5. Redeploy in Vercel. Open the site and create an account. Sign in with that same account on each device.

## Important
- This version uses Supabase Auth and row-level security; each account sees only its own transactions.
- Existing browser-only transactions are not automatically migrated. Export/backup them before replacing the old app.
- Do not put a Supabase `service_role` key in Vercel frontend variables. Use only the anon/public key.
- If Supabase email confirmation is enabled, confirm the signup email before signing in.
