# Security and performance checkpoint — December 6, 2026

Resumed from 08b73c2. Working branch remains feature/door-launch. Approved sanctuary layout, original Torn Veil door/logo, six tabs, Liquid Glass styling, Daily Bread artwork, Bible reader, and chronological timeline preserved.

## Working branch changes
- a681622: stable gesture responder, Animated.Value and animated tab translation.
- 2bd32be: lazy Daily Word manuscript matching only when panel opens; stable drawer gesture responder.
- fbf4738: memoized witness portraits; theme changes still propagate.
- 9846aa1, 2d925b1, 3c1751d: offline Bible text search yields every 256 rows, cancels superseded requests and retains the first 60 exact matches and installed edition. Recognized references use existing reference search. Unrecognized reference-like phrases search the selected edition. Added three focused tests.
- 70a3c8f: npm run security:check and prebuild/presubmit lifecycle gates refuse high/critical audit findings or unavailable audit. Direct EAS commands are not automatically protected by these npm hooks; owner approval remains mandatory.

Working branch source commit 70a3c8f passed readiness workflow 47659428775; performance source commit 3c1751d passed 139/139 tests, typecheck, brand checks and iOS JS/assets export in workflow 47659215770. No physical-device performance metrics measured. Working branch still has 7 high and 3 moderate runtime dependency findings pending adoption of verified candidate.

## Isolated navigation security candidate
Branch feature/navigation-security-candidate; based on 3c1751d. First resolution workflow 47659376726 failed peer resolution; no force or legacy-peer-deps used. Second run 47659478156 resolved dependencies by removing old navigation subtree first; 137/139 tests passed; 2 source-string tests required migration to v7 options, not evidence of a runtime failure. Fresh audit reported 0 high, 3 moderate, 0 critical. Reworked tests to exercise real v7 TabRouter with fullHistory (repeated visits, actual back order, targeted back, route focus), preserve six visible destinations and scene containment. Candidate workflow 47659742189 completed successfully: 139/139 tests, TypeScript, chronological router checks, iOS JS/assets export, 0 high/critical, 3 moderate.

Candidate exact lockfile matches audited artifact git blob a9aaf11394917d70e0bd5a90bb410d9749d2ab40 (c5d3a9e). Package versions: native 7.5.2, bottom-tabs 7.22.0, native-stack 7.21.1; existing Expo/React Native SDK unchanged. 6550065 retains production npm security gate. 2126684 changes isolated CI to install exact checked-in lockfile without re-resolving; current verification workflow 47659992325. Do not consider this candidate integrated into working branch. Verify final exact-lock workflow, then test candidate on physical iPhone/iPad before merging to feature/door-launch. Do not merge to main.

Three remaining moderate findings are Expo/@expo/fingerprint/minimatch dependency chain. Audit advisories: GHSA-g3hv-75wg-m249 and GHSA-c859-jr93-m5j4. Do not force a major minimatch override into Expo without proving fingerprint, tooling and native build compatibility. Review maintained upstream Expo patch or a separate scoped compatibility experiment. Audit counts are package findings, not confirmed exploitable application flaws.

## Device acceptance before adopting candidate
Record exact candidate commit, device and OS. Test repeated sequence Today > Bible > Prayer > Bible > Fathers > Bible then back through actual history, no jump to Today. Test glass tab drag, edge swipes, current-tab repeated press, nested source navigation and stack return (v7 navigate semantics differ), Daily Bread jump, scripture/book restore, large text, VoiceOver, reduced motion, both themes, no clipping/warnings. Verify offline text search cancellation by changing query, edition, tab or closing tools while search is running. Measure cold launch five times, frame timing and memory on same hardware and repeatable navigation sequence, no claim of smoothness without measurement.

## Preview
Regular feature/door-launch remains the safe existing development baseline; candidate requires exact-lock CI green and device acceptance. Stop Expo before switching. Back up private/local files; never commit them. Check git status and do not overwrite local edits. For the candidate in the existing Codespace:
```sh
git fetch origin
git switch --track origin/feature/navigation-security-candidate
npm ci
npm run typecheck
npm run test:server
npm run preview:device
```
If the local candidate branch already exists, switch to it and pull --ff-only rather than using --track again. To return, git switch feature/door-launch and git pull --ff-only, then npm ci. No paid simulator/build, live database changes, production release, OTA publish or Apple/Google submission. Full TVT/manuscript audit, backend staging security and physical hardware profiling remain open.

## Owner-reported private device acceptance
The exact-lock candidate workflow 47659992325 at 2126684 completed successfully: 139 tests passed, zero failed; iOS JavaScript/assets export and chronological router verification passed; audit reported 0 high, 0 critical, 3 moderate. Owner submitted first device checklist: 17/19 passed, 2 not yet verified, no reported failures. Device/OS and checked-out commit were not explicitly confirmed; results are owner observations, not instrumented measurements or security certification.
- Passed: original door opening, no startup warnings or home flicker, Liquid Glass finger-glide, no clipping, smooth scrolling, Daily Bread correct verse, responsive Scripture search, timeline sources, book position restore, prayer flow, Secret Place timer, audio play/pause/resume, teaching links, login, retained notes/bookmarks, account-specific information.
- Still to verify: actual chronological back-swipe through repeated tab visits, Bible chapter swiping in both directions.
- Before integrating candidate: confirm tested commit/device, test both pending gestures and repeat the account isolation and native checks on other intended devices. No candidate merge or publication performed. Three moderate Expo-related dependency findings, complete private content audit and backend staging security remain open.

### Final initial gesture retest (owner report)
Back-swipe navigation: PASS. Bible chapter swiping: FAIL. Overall initial device checklist now 18/19 passed, 1 failed. No other failures reported. Do not integrate candidate yet. Candidate fix begins at 3b6d0b8: separate chapter direction and edge guards; native Gesture Handler recognition on chapter header/footer only, app root setup, preserved arrow controls and selectable verse text. Candidate head 7370df8 includes three regression tests. Workflow 47662076317 requested on candidate; await actual result, then retest on device including previously working back swipe and vertical scrolling. Native gesture contention is a plausible explanation, not a hardware-confirmed root cause. No production release or main merge.

### Sanctuary drawer gesture follow-up
Owner reported that the Bible chapter fix works on device; remaining requested UX: opening the Devotion/sanctuary drawer with a rightward swipe as well as original upper-left door. Exact device and running commit not independently confirmed. Previous candidate run 47662076317 had 141/142 tests passing; the sole failure was a legacy source-string assertion for the replaced swipeState callback. c1ee1b6 updates that assertion to test the actual ChapterSwipeRow wiring and guards; no behavioral test removed. 5e26e7b native rightward edge recognition (40-point hit area only on focused Today, excludes visible word/audio/drawer overlays, guards cancellation and multi-touch, retains Explore back gesture and door button). 9067c43 native drawer swipe dismissal, closing lock and focus guard, Devotion initially expanded. 3e840f5 adds two wiring regressions. Candidate verification workflow 47663074817. Retest door tap, rightward edge swipe, leftward closing, vertical scroll, horizontal carousels, Devotion destination and back, rapid taps, Bible swipes and unchanged tab history. No broader gesture replacement, no release or main merge; candidate remains separate until acceptance. Owner said a few bugs but supplied only the drawer gesture, other specific issues not independently reproduced.

Chapter-only workflow 47662927232 fully passed (c1ee1b6). Drawer workflow 47663044242 passed typecheck and audit but failed three source-string assertions for old ScrollView/PanResponder wiring. 2f792ea and 1c7f573 adapt those assertions to new wrapper, edge and guarded dismissal; maintain original layout and encounter tests. Latest candidate 1c7f573; workflow 47663227908 started. Verify final result before private preview; do not claim completed device acceptance of new drawer. 
