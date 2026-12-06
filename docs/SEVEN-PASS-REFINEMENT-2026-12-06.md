# Seven-pass refinement — 2026-12-06

Development branch: feature/door-launch. Baseline: 83df4f7; GitHub readiness run 47622531183 passed. Owner approval is required before paid build, production merge, distribution, OTA publication or Apple/Google submission. Preserve the approved door, palette and original private content.

## 1. Stability and functionality
- Shared explicit Scripture-reference parser preserves numbered books and semicolon shorthand. Offline study reuses explicit references for short follow-ups and limits retrieved ranges.
- Previous account-scoped reflection and absolute-date navigation tests passed at baseline. Native relaunch, midnight, account switching and audio interruptions remain unverified.

## 2. Visual refinement
- Daily Encounter step labels, continuous panel corners and adaptive layout for narrow displays/large font sizes. No palette or artwork replacement.
- Hardware review of native Liquid Glass, edge gestures, door animation, icon resolution, large text and contrast remains required.

## 3. Theological integrity
- Added automated curriculum reference checks for all 47 passages/ranges, using Brenton and KJV Reference for public text. Tests check presence, not independent scholarly collation or TVT translation accuracy.
- Formation prayers explicitly identified as original devotional prayers. Author excerpts require the complete installed manuscript and exact text match.
- Complete Greek/LXX, TVT, prayers, historical claims, and patristic corpus audit remains open.

## 4. Ancient Library
- Two additional source selections, three short passages: Cyril of Jerusalem (traditional attribution), Catechetical Lecture 21 §§2 and 6, Gifford/NPNF II.7, https://www.newadvent.org/fathers/310121.htm ; John Chrysostom, Homily XIX on Hebrews §2, NPNF I.14, https://www.newadvent.org/fathers/240219.htm .
- Checked selected wording and context against linked historical editions; retain selection-only labels and note disputed Mystagogical Catecheses attribution. No claim to have imported the complete works or independently collated critical Greek editions.
- Added offline links for adoption, priesthood, and veil studies. Offline retrieval can search these selections; live backend was not deployed.

## 5. Spiritual formation
- First unfinished stage shortcut; corrected linked Scripture passages including shorthand. Existing progress remains account-scoped.
- Further prayer, Sacred Spaces and formation expansion requires historical and device review.

## 6. Ministry integration
- Book companion, daily words and quote track links require complete installed manuscript and matching text. Print guide pagination is not represented as the installed edition's exact page number.
- Private manuscript, TVT, audio and teaching vault playback still need owner-authorized device verification. No private manuscript, credentials or recordings added to GitHub. No changes to storefront or external content.

## 7. Beta acceptance
- Added parser, formation, content and source regression tests; initial CI surfaced outdated synthetic fixtures and a selection-count assertion, corrected without relaxing complete-book or source-size checks.
- Expo project 0c7d7f52-d895-4671-afb7-0b237b9bcb0d: iOS build-list query returned no builds. No paid simulator or build started. Expo Go JS preview does not prove native widget/lock-screen functionality.
- Check readiness workflow for the final branch head before running preview.
- Local preview from an existing checkout:
  ```sh
  git switch feature/door-launch
  git pull --ff-only origin feature/door-launch
  npm ci
  npm run typecheck
  npm run test:server
  npm run preview:device
  ```
- Native acceptance matrix: record commit, hardware model, iOS version, mode, result, defect and screenshot/video for each:
  1. Cold launch/relaunch; original door; reduced motion; light/dark; portrait and iPad layout.
  2. Home navigation; tab glide; edge back; chapter/date restoration; 200% text and VoiceOver.
  3. Daily Encounter draft/save/discard/removal; midnight; offline; two disposable account isolation.
  4. Bible and Fathers link routing, verse ranges, edition labels and study follow-up context.
  5. Private-library installation, 19 chapters and all TVT verses; quote matching; real audio and interruption/recovery.
  6. Prayer timer/reminders, denied/revoked permissions, local time-zone changes, widgets and lock-screen controls on native build.
  7. Reading synchronization: isolated database only, two-account RLS and conflict behavior; pending SQL migration is not deployed.
  8. Teaching and shop links, accessibility, cold startup and memory; no production submission.

Do not mark native acceptance, live backend, complete content audit or final release complete until separately evidenced. See docs/FINAL-DEVELOPMENT-CHECKPOINT-2026-12-06.md and docs/RELEASE-ACCEPTANCE.md.
