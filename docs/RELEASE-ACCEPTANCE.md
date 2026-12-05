# Patristic Mystic — release acceptance checklist

Working branch: `feature/door-launch`. Do not merge or publish until all release gates pass. Record the commit, device, test date and result for each test. A code change or passing type check is not proof of a successful device test.

## P0 — Core reliability

- [ ] Live Fathers dialogue: provision OPENAI_API_KEY as a server-only Supabase secret; confirm API credits and supported model; sign in as a test account; ask Paul a question and a follow-up; repeat with Irenaeus and Athanasius. Verify distinctive historical reasoning, sources, error recovery and no fabricated quotes. Offline reference search must remain separate, not a substitute for dialogue.
- [ ] Opening: exact approved door artwork, single smooth closed-to-open sequence, direct transition into Home, no duplicate overlay or clipped leaf, no status-bar jump. Test cold launch and reduced motion on iPhone and iPad. Expo Go has its own host loading screen.
- [ ] Layout and navigation: every screen in dark/light modes, small phone and tablet, normal and enlarged text. Test headers, scroll insets, tabs, keyboard and thumb swipe-back. No hidden controls or unreadable text.
- [ ] CI: TypeScript, server tests, brand-asset checks, Scripture integrity, iOS bundle, dependency audit. Review unresolved advisories; do not mistake a non-blocking audit for a clean audit.

## P1 — Scripture and study

- [ ] New Testament: all 27 book selectors, chapter navigation, NASB 2020 links, Greek NT. Brenton LXX and Greek LXX for Old Testament. No relabeling KJV as NASB. In-app full NASB text requires publisher authorization; online links are interim. Verify licensed distribution, attribution, search, parallel reading, bookmarks and audio before release.
- [ ] Fathers library: accurate portraits/credits, individual profiles, primary sources and historical context. Verify sample citations; label reconstructed dialogue, uncertainty and disputed attribution. Keep ministry theology and historical testimony distinct.
- [ ] Sacred Spaces: Eden, Tabernacle, First Temple, Second Temple and Orthodox sanctuary. Current rotatable illustrative geometry is a starting point, not a historically validated immersive rendering. Verify station links, model labels, accessibility, rotation and progress. Commission/research detailed historically grounded interiors.
- [ ] Path of Sonship: review eight-stage curriculum and references, integrate with navigation and account-specific progress, verify Scripture edition routing. Do not present draft study content as verified primary quotations.

## P1 — Media, accounts and ministry

- [ ] Teaching Vault: owner-approved teachings only; confirm YouTube playback, full-screen, captions, error states, and return navigation.
- [ ] Early Teachings: all six podcast episodes load and play, pause, seek, resume, and close correctly.
- [ ] Authentication: sign-up, verification, sign-in, reset, logout, session renewal, profile picture privacy. Test with disposable accounts.
- [ ] Journals: device/account isolation, explicit cloud copy, export, deletion and two-device behavior. Full automatic sync is not implemented. Do not delete the owner's account during testing.
- [ ] Account deletion: disposable account only; confirm reauthentication, owned records/storage cleanup and session revocation; verify no cross-account leakage.
- [ ] Ministry Studio: owner authorization, review/approval and withdrawal of teachings; verify storefront and book links; do not publish or import unapproved content.

## P2 — Release and design finish

- [ ] Original approved door, bronze/gold/ivory design, coherent typography and spacing across all screens. Review screenshots against the prior study-room design; no replacement logo.
- [ ] Performance: measure cold startup, scrolling, memory and response latency on physical devices. Test poor connectivity, offline behavior and recovery.
- [ ] Accessibility: VoiceOver, text size, contrast, touch targets, reduced motion and navigation gestures.
- [ ] Privacy disclosures, API usage limits/costs, content licenses, support/contact, dependency security.
- [ ] Standalone native build and TestFlight; install and repeat P0/P1 tests outside Expo Go. Final App Store release only after owner approval.
