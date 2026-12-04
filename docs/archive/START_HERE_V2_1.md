# Patristic Mystic 2.1 — Torn Veil Ministries

This is an incremental source-code revision of the supplied Expo/React Native project, not a published or compiled app. Original screens and datasets are preserved except for targeted repairs and clearer sample labels. Read this file before the older setup documents; older instructions describe the prior Orthodox-focused architecture.

## Start locally
1. Use a supported Node development environment. The original project uses Expo SDK 50 / React Native 0.73; retain it for this revision to minimize migration risk. It is an older SDK and needs an upgrade and compatibility testing before current device distribution. Run `npm install`, `npm run typecheck`, `npx expo-doctor`, and `npx expo start`. A compatible development build may be necessary rather than current Expo Go. For web use `npm run web`.
2. Guest mode opens the home dashboard, academy starter readings, bundled Greek and saint search, calendar, sample Psalter and prayers without a server. Account features and AI show configuration errors until connected.
3. Create a Supabase project; run `supabase/schema.sql` once in its SQL editor. Enable email signup and confirmation, configure password policy, email delivery and redirect settings. Copy `.env.example` to `.env` and fill the public project URL and anon key. Never put a service-role key or AI API key in Expo public variables. Sign-in is email/password only, sessions are memory-only, and users sign in again after app restart/expiry. No Apple/Google/Face ID, recovery UI or account deletion UI yet.
4. Deploy `netlify/functions/fathers.js` with the included Netlify config. Set `SUPABASE_URL` (no trailing slash), `SUPABASE_ANON_KEY`, `ANTHROPIC_API_KEY`, and `CLAUDE_MODEL` to an available provider model ID on the server. Optional `WEB_APP_ORIGIN` is the exact deployed web origin; use it for CORS. Set the app's `EXPO_PUBLIC_FATHERS_API_URL` to the deployed function. AI requires a valid session and is limited to 30 requests per UTC day per account; add global budget controls and abuse monitoring before public launch.
5. Enter official channel and storefront URLs in `.env`. Populate the `teachings` table via the owner-controlled Supabase dashboard (title, pillar, description, verified YouTube link, featured, published). The public app reads published entries only. No fake videos or guessed shop URL were inserted; the book link comes from the user's previously supplied ministry site. The shop opens external checkout, not an in-app cart. No direct YouTube API or ranking yet.
6. Test two separate accounts: create a study note, sign out, sign in as another account, verify the first user's notes cannot be read or modified; test delete and expiry, catalog publication, valid/invalid AI calls and quota. These require a real Supabase/Netlify project.

## Branding and theological decisions
- Latest saved `Antique Gold Open Door Icon(1).png` is included unmodified as `assets/images/door-source.png`; derived 1024-square icon/splash are used in Expo. Earlier saved `Torn_Veil_Ministries_YouTube_Icon.png` is also included for comparison. Confirm latest saved artwork is the live channel icon before publishing. No new door was drawn.
- Sonship, Union with God, Church Fathers lead the home screen; Living Spirit and Living Temple are starter academy studies. Patristic evangelical AI prompt replaces the Eastern Orthodox-only prompt and acknowledges contemporary gifts, discernment and historical diversity.
- AI is a research assistant, not a Father or divine voice. The model has no verified retrieval corpus yet. The existing saint/Greek/Scripture datasets are small samples and not comprehensively verified. Corrected the mislabelled John 1 passage and incorrect Strong's mapping on theosis; all other data needs editorial review.
- My Sanctuary stores account-scoped notes, journals, bookmarks and course progress in Supabase using row-level security. This is not end-to-end encryption. Operators with privileged database access may access stored records; disclose this and add deletion/export/privacy controls before production. No journal contents are automatically sent to AI. Chat stays in memory and is cleared on login/logout.

## Validation performed
Run `npm run test:server` for local endpoint validation tests. TypeScript parser checked using global tsc; full dependency-resolved build and runtime/device testing are not confirmed. The dependency install was blocked in this environment. No live credentials or database deployment were supplied.

## Next release priorities
1. Confirm logo and channel/shop URLs; curate top teachings with owner approval, transcripts and references.
2. Update Expo SDK, resolve dependency/type issues, test iPhone/iPad landscape and web; accessibility and all legacy views need visual QA.
3. Complete real account recovery, secure persistent sessions, deletion and export; independent privacy/security review, monitoring and backup policy.
4. Add licensed Scripture and patristic source corpus, verified citation retrieval, cross-reference search, TVT import, full Brenton LXX, and content review.
5. Add historical persona/roundtable modes, voice, audio, temple explorer, full academy, live ministry alerts, moderated community and owner-facing admin UI. Do not market these as shipped.
6. Release only after device builds, data isolation testing, content permissions, payment/platform rules, and store review.
