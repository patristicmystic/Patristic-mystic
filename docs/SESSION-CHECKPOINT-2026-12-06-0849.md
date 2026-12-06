# Patristic Mystic — pause checkpoint
December 6, 2026, approximately 8:49 AM Eastern.

## Resume
Repository: patristicmystic/Patristic-mystic
Branch: feature/door-launch
Latest source/test commit at pause: 30746c7dadfd3a9dc6e17424d3141ec2bcad8283 (Test TVT chapter distribution and malformed reader metadata).
No workflow runs were returned for this commit at the time of checkpoint; verify latest CI before preview. Last user-approved visual baseline: 3560b50 (full readiness previously passed; owner reported everything looks good). Expo project: 0c7d7f52-d895-4671-afb7-0b237b9bcb0d.

## Preserve
- User-approved simpler, smoother sanctuary experience, original Torn Veil door/logo, rich early-Church colors, dark/light modes, six tabs and sliding personal menu.
- Quiet Bible reader, verse tools on demand, inline verse positioning via layout callbacks rather than measureLayout.
- Vertical Apostolic Timeline with dates, portrait/symbol entries and expandable primary sources; chronology is not a claim of direct discipleship.
- Daily Bread with offline sanctuary-inspired artwork.
- Single Fathers directory, swipeable Wisdom, verified author excerpts only, My Library, prayer and ministry teachings.
- No unnecessary redesigns or school-like homework interface.

## Work begun after approved baseline
Started pass 1 (book and TVT integration). Current privateLibrary.ts shares parseTVTExport, validates per-book chapter counts, 27 books, 260 chapters, 7953 verses, unique verse IDs, exact text/segment match and optional note/xref shapes. Latest test adds malformed metadata and chapter redistribution cases. This is structural validation, not a theological or verse-by-verse audit. A file named TVT-NT.json was located in available file search metadata; its contents were not verified or installed during this checkpoint. Complete manuscript/package availability on the physical device is still unverified. Never commit private book or translation bytes to the repository.

## Seven-pass roadmap — resume with pass 1
1. Complete book and TVT integration: inspect latest CI, validate real owner-authorized source exports locally, verify import/read/listen/relaunch and exact edition, without overwriting author files.
2. Ministry teachings and verified author quotations: curate owner-confirmed videos; match exact excerpts to manuscript.
3. Patristic library and theological accuracy: verify quotations, editions, historical claims, prayers and Scripture.
4. Community: design authenticated fellowship, moderated discussion, prayer requests, testimony, reporting/blocking. Existing local foundation is not live social networking.
5. Account security, privacy and synchronization: test disposable accounts, isolation, logout, deletion and conflict recovery; no private journal exposure.
6. Native performance/audio/widgets: profile real hardware, review native build prerequisites; no paid build without permission.
7. Private beta: real iPhone/iPad testing, accessibility, offline, legal/privacy/licensing checks and owner approval.

Passes 2–7 remain open; do not represent planning or source tests as completion. No live database migration, paid native build, merge to main, production release, OTA publication or Apple/Google submission authorized.

## Preview after checking CI
Stop previous Expo session with Ctrl+C. In the existing Codespace:
git pull --ff-only origin feature/door-launch
npm run typecheck
npm run test:server
npm run preview:device
Run separately and stop on errors. Scan the fresh QR. Local Codespace/device-only files are not backed up by a GitHub documentation commit; retain them separately.
