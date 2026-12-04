# Patristic Mystic v3 — development handoff

This builds on the supplied Expo 50 / React Native project. The supplied YouTube door and banner are used without redrawing. PNG/JPEG conversion is for native compatibility. The original calendar, lexicon, daily resources, liturgy and chat code remain in the project. The new landing page, starter academy, teaching catalog, shop link, account and journal screens are added.

## Run on a development computer
1. Install Node and dependencies (`npm install`). Expo 50 is an older SDK; use a compatible development build or upgrade Expo and dependencies together before production. Current Expo Go compatibility is not established.
2. Copy `.env.example` to `.env`; configure your own Supabase public URL/key, official channel and shop links, and deployed AI endpoint. No secret belongs in EXPO_PUBLIC variables.
3. Run `supabase/schema.sql` once in a fresh Supabase project. Configure email confirmation. The schema provides per-user row-level access and a published teaching catalog. Add approved teaching URLs manually in the Supabase dashboard.
4. Deploy the included Netlify site/functions, setting the server-only variables in `.env.example`. The site is a standalone browser preview, not the compiled React Native web application. The endpoint requires authenticated accounts and enforces a 30-request/day quota. Native clients can call the configured endpoint; cross-origin web hosting needs separate CORS configuration.
5. Run `npm run typecheck`, `npm run test:server`, and `npm start`; build/test on real iPhone and iPad before release.

## Current limits
No dependencies installed in the editing environment; no native build, full typecheck, end-to-end or live backend test performed. Five server validation tests passed; TypeScript syntax parsed. Account sessions are memory-only and require sign-in after restart; no password recovery, account deletion, Apple/Google login, end-to-end encryption or automatic refresh yet. The study catalog is a small starter collection, not verified full primary texts; TVT not supplied. AI citations are not retrieval-verified. Shop and YouTube URL are configuration values, not verified integrations; no checkout or video sync. Admin publishing via Supabase dashboard, not an in-app admin screen. Voice, community, temple visualization and full course system remain future work. Do not deploy as a production service until security, privacy, accessibility, licensing and SDK compatibility are verified.
