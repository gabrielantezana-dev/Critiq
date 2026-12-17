# Critiq

Critiq is a Next.js application for discovering places and publishing authenticated reviews.

## Technology

- Next.js 16 App Router
- React 19
- Tailwind CSS 4
- Supabase Auth and Postgres
- ESLint

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the environment template:

   ```bash
   copy .env.example .env.local
   ```

3. Add your Supabase project URL and keys to `.env.local`.

4. Start the development server:

   ```bash
   npm run dev
   ```

Open `http://localhost:3000`.

## Supabase configuration

Enable email/password authentication in Supabase. Create a `Reviews` table with:

- `id`: bigint or uuid primary key
- `title`: text
- `content`: text
- `rating`: integer
- `company`: text
- `category`: text
- `username`: text
- `created_at`: timestamptz
- `auth_user_id`: uuid, added by `supabase/migrations/20261216_add_review_auth_user_id.sql`

Configure read policies appropriate for your deployment. The review publishing route requires `SUPABASE_SERVICE_ROLE_KEY`; never expose it with a `NEXT_PUBLIC_` prefix.

Run `supabase/migrations/20261216_add_review_auth_user_id.sql` once to attach reviews to authenticated accounts. Critiq uses email confirmation and password authentication; it does not require phone MFA, an SMS provider, or a phone-limit migration, so signup and reviews work on Supabase Free. The two-accounts-per-phone limit is disabled. If you already ran the older phone-limit migration, its table and function are unused and are not queried by the app.

Nearby listings use Nominatim for geocoding and public Overpass instances operated by VK Maps and Private.coffee for place data; photos use directly linked Wikimedia Commons files. Search requests are proxied through the Critiq API route, which sends the chosen coordinates or address to these providers. No API key is needed. Users can choose browser location or search by city/address; listings show only mapped names and addresses, and photos without a direct place link are not shown. Public community services have usage limits and no uptime guarantee, so a larger production deployment may need a hosted data provider.

## Scripts

```bash
npm run dev
npm run lint
npm run build
npm run start
```

## Production deployment

Set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `NEXT_PUBLIC_SITE_URL` in the hosting environment. Keep the service-role key server-only; it is required for review publishing and profile data. Add `${NEXT_PUBLIC_SITE_URL}/auth/callback` to Supabase's allowed redirect URLs and configure its email confirmation template to use the redirect URL. No phone MFA or SMS provider is required. Run `npm run build` and deploy the Next.js application.
