# iPhone retest — redesign passes A–D

Candidate: 1d917557be8d8fd2e53810d44b252eb409b684e7 (same Pass D runtime code; corrected Account regression). Prior workflow 47705009896 passed TypeScript and 277/278 tests; only the old Appearance label assertion failed. New workflow: [{"id":47705186982,"status":"in_progress","conclusion":null}]. Confirm successful CI before updating. The earlier Pass C baseline f2748a8 passed 275/275 tests and iOS JavaScript/assets export; that does not certify Pass D. No native build or store submission authorized.

## Safe update from the existing Codespace
Stop Expo with Ctrl+C. Check git status --short. Preserve uncommitted changes and all private files; do not reset or clean. If the working tree is clean:
```sh
git fetch origin
git switch feature/navigation-security-candidate
git pull --ff-only
git rev-parse HEAD
npm ci
npm run preview:device
```
Scan the new QR with Expo Go. Record the SHA, iPhone model, iOS and Expo Go version. Keep existing installed book and journal. If TVT is absent, use Bible > Install TVT New Testament and select the original TVT-NT.json from Files. Do not replace the combined private library unnecessarily.

## Prioritized retest
Mark PASS / FAIL / BLOCKED (not tested or missing content) and record what happens.
1. Launch: original large golden door opens smoothly, no second animation, no blank screen; report cold-start duration.
2. Gestures: deliberate horizontal swipes across all six root tabs on non-reader surfaces, vertical scroll and ordinary taps never switch tabs, left-edge back and finger-glide still work.
3. Home/menu: Daily Bread and devotion prominent, left menu Settings first, secondary sections collapsed, shop accessible.
4. TVT: import if needed; all 27 books, chapter swipe both directions, verse tap and original Greek study, red letters and notes where present, bookmarks and restored position. Test after closing/reopening.
5. Book: original cover, complete EPUB/manuscript, distraction-free text, page turns, Tools, saved position; ancient library artwork.
6. Listening: play/pause/resume, speed adjustment at next spoken passage, progress after reopening; judge speech quality separately.
7. Fathers: composer visible above keyboard, top-down messages, open a Scripture and a patristic source, return without losing conversation.
8. Prayer: morning/evening prayer and Hours, Aa, narration, saved formation progress.
9. Sacred Spaces: five spaces, guided visual tour, Tabernacle replica labels, optional diagram, station audio, saved progress, real church panorama or flat photo fallback.
10. Journal: write a harmless test reflection without a title, save, close/reopen, edit, verify persisted. Never share real private reflections.
11. Settings/shop: theme and voice choices, reopen settings, official storefront opens. No purchase needed.
12. Overall: appearance and smoothness scores out of 10; report unexpected jumps and clutter with screen recording if possible.

Not included as completed: studio narration, photorealistic free-walking temple assets, native widget/audio behavior, production security, full source/licensing audit or public release. No destructive commands, paid builds, audio generation or store changes.
