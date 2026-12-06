# Patristic Mystic — session checkpoint, December 6, 2026
## Resume here
Branch: feature/door-launch. Last code/test commit: 2b41686f4eeea99dd982167671f4948bc092a402. GitHub readiness run 47629284235 completed successfully. This document-only commit records the pause.
Expo project: 0c7d7f52-d895-4671-afb7-0b237b9bcb0d.

## Completed since previous checkpoint
- Simplified Today; immersive church-interior Scripture hero with attributed remote photo and offline brand fallback, glass shortcuts, compact Daily Encounter, Wisdom, timeline, author quotation carousels and community entry.
- Sliding sanctuary drawer: edge gesture opens, swipe left closes, spring animation, grouped destinations, distinct icons, actual private account avatar, local check-in streak and completed formation stages.
- Patristic Wisdom: searchable Fathers, apostolic Scripture and verified author excerpts; traditional bundled portraits when available, neutral fallback; swipe navigation and source links.
- Apostolic Timeline: chronological swipe cards, synchronized selected witness detail and source links.
- Community: private device-local formation circle interests and ministry links only; no live discussions or public prayer requests yet.
- Reduced unnecessary Today processing, fixed duplicate carousel repositioning and lightened tab lens animation.
- Latest phone screenshots revealed duplicate React keys in verse action sheet (QuoteCard and NarrationControl previously shared a key). Namespaced keys, deduplicated related references and narrator IDs, guarded bookmark writes.
- Bible verse sheet now has persistent close control, exact verse and edition, listening, highlight tray, bookmark/share, expandable quotation card, notes, TVT notes, related passages and research. Unsaved note guard retained.
- Fathers directory: featured swipe row, historical filters, consistent uncropped portrait framing, smaller bookmark glyph, 14 profiles retained; Mary classified as biblical witness.
- TypeScript, server/regression tests, branding and Scripture checks, iOS JS/assets compilation passed in readiness run above. This does not establish physical-device behavior.

## Next session
1. Pull current branch and run on user's iPhone; retest Exodus 25:8 verse tools for warning, highlight/remove, bookmark, share image, narration, note discard, source links and sheet dismissal.
2. Test Fathers featured swipes, category filters, favorites, portrait framing and individual profiles; check dark and light appearance, tab glide and scrolling.
3. Fix observed bugs before broad feature additions. Next proposed priorities: Bible chapter transitions, individual Fathers profiles with source-grounded biographies, unified personal library, moderated live community (requires separate backend/privacy design).
4. Outstanding: comprehensive scholarly source audit; full private manuscript and TVT installed-device verification; native audio/widgets, synchronization migration and hardware QA. Do not imply these are complete.

## Preview
```sh
cd /workspaces/Patristic-mystic
git switch feature/door-launch
git pull --ff-only origin feature/door-launch
npm run typecheck
npm run test:server
npm run preview:device
```
Stop prior Expo process with Ctrl+C before starting. Scan fresh QR in Expo Go.
Preserve approved Torn Veil door/logo, rich early-Church palette, dark/light preference, user theological identity and private assets. No production merge, publication, OTA release, paid build, database migration or Apple/Google submission without owner approval.
