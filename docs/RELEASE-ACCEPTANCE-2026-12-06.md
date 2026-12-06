# Patristic Mystic — release acceptance checklist

Date: 2026-12-06. Development candidate only. No store submission or paid native build authorized.

## Automated checks
- [x] School of Sonship candidate 96956d0: GitHub Actions run 47672444495 succeeded.
- [x] Latest code-bearing candidate `9315d76bb5ef1d7f9778c825ad8daf6076b09860`: Actions run 47672697151 passed pinned navigation check, exact lockfile install, TypeScript, 176/176 source regression tests, upstream chronological navigation verification, iOS JavaScript/assets export, and runtime high/critical audit gate. Runtime: 3 moderate, 0 high, 0 critical; full dependency install reports 8 moderate and 6 high (including development dependencies). Documentation-only successor 9ed1a03 has no separate run; this evidence does not establish native-device acceptance.
- [ ] Run `npm run qa:local` in the existing owner checkout with dependencies installed. This regenerates derived local content and runs checks; it does not build or submit a native binary.
- [ ] Run `npm run qa:private` against the approved private library export or both separate files; compare actual text to approved author editions. A structural pass alone does not establish fidelity.

## Owner device acceptance
Record commit, device, OS, expected result, actual result and pass/fail. A positive visual impression is not a functional pass.

| Area | Acceptance checks | Status |
|---|---|---|
| Launch | Original door, cold/warm start, no errors or clipping, reduced motion | Pending exact candidate |
| Navigation | Six tabs both directions, finger glide, edge back history, drawer, rapid reversal, keyboard, chapter swipe priority | Pending |
| Readers | Bible chapter and verse links, edition labels, search, offline content, saved position, iPad portrait/landscape | Pending |
| Formation | Eight stages, related studies, offline source links, Secret Place and journal links, save/resume progress | Pending |
| Prayer | Guided progress, all 150 scheduled Psalms, selected Hours, unavailable text, narration | Pending |
| Audio | Pause/resume, seek, speed, completion, interruption, Bluetooth, chapter progression, lock screen | Pending |
| Account | Sign in/out, recovery, two test accounts, private journal, sync conflict, export and deletion only with disposable staging accounts | Pending |
| Accessibility | VoiceOver, Dynamic Type, contrast, reduced motion, touch targets | Pending |
| Offline | Airplane mode after content installation; no false sync or success claims | Pending |
| Native | iOS Home/Lock Screen widgets, reminder delivery, permission denial, date/timezone change | Requires native test build |

## Content and legal acceptance
- [ ] Compare actual manuscript and TVT to author's approved sources, including all verse references and full sections.
- [ ] Verify historical quotation wording, locators, editions, apostolic timeline and Greek studies.
- [ ] Audit prayer-book transcription, embedded Bible translations and distribution permissions; distinguish Brenton from adapted RSV material.
- [ ] Confirm rights to all text, icons, images and audio in the distribution territories; verify audio against exact approved text by listening.
- [ ] Author approves original editorial formation notes.
- [ ] Final privacy policy, support contact and store disclosures.

## Backend and release
- [ ] Verify staging RLS and storage isolation with two disposable accounts; confirm unauthorized reads/writes fail. Client-side tests do not establish backend security.
- [ ] Confirm no service-role credentials or unintended private files in app bundle.
- [ ] Obtain owner approval for any paid native test build; test iOS widget extension and lock-screen playback in actual native build.
- [ ] Confirm exact candidate commit and all blocking items above, then seek explicit owner approval for integration and distribution separately.

No release is approved by this checklist. Do not publish, submit, merge to main, or incur paid build/recording costs without explicit permission.

## Owner device report — 2026-12-06
Owner submitted 11 results after receiving preview instructions for 9315d76; exact installed SHA and OS were not explicitly confirmed. Passed: six main-page swipes, Daily Bread, School of Sonship, Secret Place/guided prayer, Fathers/apostolic timeline, portrait/landscape. Issues: door opening/loading speed, Bible chapter swiping/verse selection, complete book reader/narration, account/private journal, overall appearance/smoothness. These are area-level reports, not specific reproducible errors. Do not infer root cause or mark fixed without device retest. Prioritize these five areas; preserve passed behavior. Obtain precise symptom or recording where needed. Release remains blocked.

## Local content and narration review gates (added 2026-12-06)
After preparing the actual approved private sources, run:
```sh
npm run book:audit
npm run tvt:audit
npm run audio:audit -- book
npm run audio:audit -- tvt
```
The first two commands compare parsed content against generated local data and fail on missing or differing packages. The audio commands require all 29 book narration sections or 260 TVT chapter recordings with matching text stamps, plus a local human review record bound to the exact text and audio hashes. Missing or stale review records fail. These checks do not establish translation accuracy, EPUB fidelity, sound quality or licensing. Actual listening and independent source comparison remain necessary.
After listening to a recording in full, the reviewer may add its entry to `reviewed.json` inside `private-book-audio/` or `private-scripture-audio/`, using the recording's ID as the key and `approved: true`, `textSha256` (from the corresponding .text.sha256 file) and `audioSha256` (computed with sha256sum or shasum -a 256). Never create approval records for audio not reviewed against the approved source. Both directories are gitignored. Do not publish the source, recordings or review records. No approval to generate or purchase recordings is implied.

## Consolidated candidate verification and owner preview
Verified baseline be7db0c, workflow 47698699050: 262/262 tests, TypeScript, upstream navigation, exact lockfile install and iOS JS/assets export all passed; runtime audit 3 moderate, 0 high/critical. Subsequent Sacred Spaces workflow 47698843317 passed TypeScript and 264/265 tests; one outdated source assertion has been revised at 97b7b1f. New tracked-private-path preflight checks filenames only, not secret contents, historical commits or exported app bundle. The latest candidate must pass CI before preview.
For the existing owner Codespace, stop Expo, inspect `git status --short` and preserve all uncommitted work and private source files. Then `git fetch origin`, switch to the candidate branch if necessary, `git pull --ff-only`, and check `git rev-parse HEAD`. Do not reset, clean, or overwrite private files. Run `npm ci`, `npm run typecheck`, `npm run test:server`, then `npm run preview:device`. Use the resulting Expo Go QR code on both devices. Use the same verified commit on each; record OS, device, exact SHA, cold/warm launch observations, actual behavior and failures. Expo Go cannot certify native widgets, production permissions, or native background playback. No paid build or publication authorized.
