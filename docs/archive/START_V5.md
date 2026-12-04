# Patristic Mystic V5

This is the continuation of V4, not a new app. Exact supplied door and banner assets remain unchanged.

## Preview
Open `netlify/public/index.html` in a browser. Research Library supports search, pillar filters, detail pages, linked Journey lessons and local bookmarks. The preview does not implement real authentication or publishing.

## Mobile / backend
Follow START_V3.md and START_V4.md for the existing Expo and backend setup. Apply `supabase/schema.sql`, `supabase/v4_migration.sql`, then `supabase/v5_migration.sql` to a new database; on an existing V4 database apply only V5. Set the environment variables in `.env.example`. Provision your administrator using the SQL example in the V5 migration, substituting the actual authenticated account UUID. Never ship a service-role key. The Ministry Studio is intentionally accessible as a navigation entry but server RLS restricts draft access and mutations to provisioned admins. Create drafts, review their content and publish or feature them. The public catalog remains filtered to published records. Confirm database policies using two non-admin test accounts and one administrator before release.

## Remaining work
The eight research guides are editorial starting points, not a complete primary-source library or verified quotations. Actual videos, transcripts, shop URL, live AI and credentials are not supplied. Native compilation, authentication integration tests, database policy tests, production security review and Apple device testing remain outstanding. Existing Expo SDK 50 is retained for compatibility with V4, and requires a dependency upgrade assessment before App Store submission. No new packages were added. Accounts remain session-based; persistent secure login and account deletion are outstanding. The preview stores non-sensitive progress/bookmarks locally.

## Checks
`node --test tests/*.test.js` (11 tests); TypeScript syntax parsing (42 files); preview script syntax check. These are not a native build or full typecheck.
