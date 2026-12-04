# Patristic Mystic V4 — The Journey

Open the standalone V4 preview in a browser. Enter through the original gold door, open The Journey, search lessons, and mark or unmark completion. Preview completion uses browser-local storage only. No authentication is simulated.

Native app: retain the V3 installation process (START_V3.md); apply `supabase/v4_migration.sql` after `supabase/schema.sql` to an existing configured database. V4 adds a dedicated ten-lesson curriculum, account-scoped completion with a unique database key, and exact supplied artwork on the home screen and app icon. Native progress requires sign-in. Curriculum references are reading suggestions, not verified quotations; review them before public launch. Existing teaching vault, shop, accounts and AI remain dependent on V3 configuration. No production credentials included. Expo SDK remains at 50; upgrade and compile on supported Apple tooling before release.

Validation: server unit tests, curriculum integrity tests, preview JavaScript syntax and archive integrity. Native compilation, live backend/RLS integration and browser-device UI testing are not claimed.
