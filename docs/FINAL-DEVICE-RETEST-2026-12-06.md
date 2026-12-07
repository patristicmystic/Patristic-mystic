# Consolidated owner acceptance — December 6, 2026
Candidate branch: feature/navigation-security-candidate. All six development passes are integrated, but release is NOT approved. Record actual HEAD, not an earlier checkpoint. Prior workflow 47713463983 failed TypeScript on live-only warning code inside offline branch; c38872d fixes this by keeping offline citations and live AI warnings in separate blocks. Corrected workflow 47713689625 must be checked for success. The new preview command also gates startup on local checks.

## One safe update
Stop running Expo with Ctrl+C in the existing Codespace. Run git status --short. If anything is modified or untracked, preserve it and inspect before proceeding. Do not reset, clean, uninstall, or replace installed content. If clean:
```sh
git fetch origin
git switch feature/navigation-security-candidate
git pull --ff-only
git rev-parse HEAD
npm ci
npm run preview:acceptance
```
The last command regenerates local derived files, type-checks, runs regression tests, gates runtime high/critical vulnerabilities and only then starts the existing Expo Go tunnel. It does not certify backend security or private source fidelity. Do not bypass a failing check. Scan actual terminal QR on each device. A paid cloud simulator/native build is not authorized. Keep private manuscript, TVT and audio backups outside Git.

## Report using PASS / FAIL / BLOCKED
Record exact SHA, device model, iOS, Expo Go version, portrait/landscape. Test on iPhone first; repeat on iPad Pro in both orientations. Use harmless test data only. Avoid sending real journal text or credentials in reports.
1. Door: cold start and warm reopen; original single door, no blank/jump/lag. Settings > Preview diagnostics: report millisecond values (JS-init-relative; not total native launch).
2. Gestures: all six main tabs in both directions, Liquid Glass drag, taps, vertical scrolling, left-edge back, drawer access; no unwanted tab change. Bible text swipe turns chapters, header swipe switches main tabs.
3. Home/menu: Word/Daily Bread reference opens exact TVT verse when installed; grouped priorities and Settings; no clipping.
4. Bible: 27 TVT books, chapter paging, reference/search, Greek and notes/red letters, bookmark and restoration. Try John 15 and Romans 8. Verify no unexpected NASB in daily rotation.
5. Book/library: real cover, original EPUB text and pagination, table of contents, swipe both ways, themes, restored location; ancient covers and source links.
6. Audio: play/pause/resume, hear individual installed voices without selecting them, speed, saved passage; rate voice separately. If no licensed reviewed MP3s, recorded track/lock-screen test is BLOCKED, not FAIL.
7. Fathers: offline questions, top-down answers, keyboard (including iPad), links to exact sources and return; distinguish retrieval from optional live AI. Do not send live questions unless consenting. No claim live AI is verified testimony.
8. Prayer/Sonship: complete a harmless step, reload, verify saved progress and prayer edition.
9. Sacred Spaces: enter all five full-viewport scenes, turn/look, move, zoom, reset, Study return, station source links and saved progress. No photorealism claim. Record actual view quality and motion.
10. Account/journal: harmless test entry, save, close/reopen, edit; no other-account data visible. Do not perform destructive account changes.
11. Settings/shop/invite: theme, text size, settings navigation, official shop link (no purchase), share sheet (cancel without sending), membership info no charge.
12. Accessibility/offline: larger text, reduced motion, portrait/landscape, no clipped controls; offline Scripture/EPUB/prayer and honest unavailable state for network resources.
13. Scores: appearance /10, smoothness /10, narration /10, Sacred Spaces /10. Report first failing step and actual behavior, preferably brief screen recording.

## Still blocked for release
Full private source comparison and licensing; 289 professionally recorded/reviewed tracks; realistic custom sanctuary assets; Supabase compromised-password protection and two-account staging tests; privacy/support/disclosures; native widgets, lock-screen audio and platform-specific permissions; owner approval. Do not infer physical-device results from iOS JS/assets export. No main merge, publication, paid work or submission.

## Owner report — December 6, 19:37 ET
9/13 area groups PASS. PASS six main tabs, back/Liquid Glass, Home/menu, TVT/chapter swipes/Greek, book cover/EPUB/page turns, prayer/Sonship, journal/progress, settings/shop/invite, iPad layout/larger text. FAIL original door, audiobook/play/pause/auditions, Fathers chat/keyboard/sources, all five Sacred Spaces. Owner ratings appearance 6/10, smoothness 6/10, narration 5/10, Sacred Spaces 4/10. Exact installed SHA/device/OS and symptoms not supplied; don't infer individual subchecks passed/failed within each group. Verified runtime c38872d workflow 47713689625 job 146284983674: success, 302/302 tests, TS, iOS JS/assets export, runtime audit gate. Keep nine passed groups untouched unless a concrete cross-feature defect requires a fix. Focus on four failing groups; obtain narrow symptom report before wholesale redesign. Photorealistic assets and licensed studio audio remain missing. No publication, paid work or private-content removal.
