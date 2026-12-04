# Patristic Mystic V7 — independent mobile foundation

This package is based on the uploaded patristic-mystic-app-v6(1).zip, not an export of the hosted Floot application. Floot remains unchanged. React Native / Expo is retained instead of a Flutter rewrite to preserve the existing source and data. Original ministry door/banner are bundled. The static HTML preview is an offline demonstration, not a running native build or authenticated app.

## Changes
- Nine verbatim author quotations on a date-based rotation; attributed to the supplied 2026 manuscript, chapter and print page.
- Fourteen selectable historical study perspectives, including Mary and Isaac of Nineveh; selected profile is passed to the server and validated against an allowlist. Switching profiles clears the current thread. Generated discussion is explicitly not a message from the historical person.
- Dark bronze chat styling; existing study, research and account source retained. EAS build profiles included.
- 14 Node tests pass (existing content and endpoint validation plus new profile/quote checks). No actual native compile, typecheck, iOS/Android device or live authenticated AI test has been performed. npm registry DNS was unavailable in the development container.

## Build gates
1. Use a supported Node LTS environment with internet. This inherited project is Expo SDK 50; upgrade through supported Expo SDK releases, using the official upgrade guidance and `npx expo install --fix` for each applicable step. Do not submit the inherited SDK 50 build to stores. Run `npx expo-doctor`, `npm run typecheck`, and `npm test` after installing and upgrading dependencies.
2. Configure a Supabase project using schema.sql, then v4_migration.sql and v5_migration.sql; review policies before production. Use `.env.example` to set public client URLs and anonymous key. Configure the Netlify function with the server-only credentials noted there, plus WEB_APP_ORIGIN for web use. Never embed API keys for AI providers in the app. The inherited provider is Anthropic, not yet migrated to OpenAI. Auth is not yet persistent across restarts; implement secure token handling, refresh, deletion, account isolation and test with separate users before release.
3. Test via Expo development builds on real iPhone, iPad and Android hardware. EAS requires an account, current SDK and project configuration; the EAS profiles are templates only. Configure store billing, privacy, deletion, moderation and accessibility before submitting.
4. Port remaining Floot-only features deliberately: the 22-stop parish model, historical icon assets and licenses, journal improvements, library passages, daily scripture and other features. Native 3D should use a genuine model with textured architecture, properly licensed iconography, camera controls and educational hotspots; it is not included in V7. Full Bible, TVT publishing, authentic icons for all historical profiles, persistent chat history, speech, subscriptions, native Liquid Glass and ministry catalog integration are also incomplete.

## Local preview
Open `netlify/public/index.html` in a browser to explore the static study/demo UI; no backend needed. The native app is the primary development target. The preview does not provide live AI, real accounts, native capabilities or 3D.
