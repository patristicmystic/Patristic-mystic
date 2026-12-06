# Patristic Mystic — product quality audit, December 6 morning
Baseline: ef5f087 (reader polish checkpoint); working branch feature/door-launch. Source and prior device screenshot review, not a new device run. Do not treat this report as an independent scholarly or security audit.

## Design direction
Beholding (Scripture and ancient witnesses), abiding (prayer and discernment), becoming (formation and life together). Preserve approved door, color palette, light/dark preference, source labels, private content and user theology. Reduce redundant entrances and secondary controls rather than remove existing content. No production merge, release, paid build or live database migration without owner approval.

## This implementation pass
- My Library replaces the narrow Saved Research screen. Read-only local aggregation of Scripture bookmarks, highlights, notes and favorite witnesses; saved Wisdom entry and account research preserved with explicit removal. Rehydrate exact installed edition text; unavailable references stay stored. Journal is linked, not copied. Search covers Scripture/notes and research, not every item across all destination screens.
- Wisdom save/unsave, Saved category, account-scoped reference-only storage, focus refresh, deletion cleanup. IDs reference current catalog; keep IDs stable and migrate if reorganizing dailyWords/dailyWisdom arrays. Private excerpt is displayed only after complete-book match. No cloud sync for these saves.
- Home opens first unfinished Sonship stage, with actual local completed-stage count (not a measure of holiness).
- Bible chapter navigation shares a guarded action for arrows and horizontal swipes in top/bottom controls. Keep text selection and left-edge back separate. No cross-book automatic transition.
- Fathers landing links to historical context and primary readings, and favorite directory can open from My Library. Account remount prevents stale UI on account switch. Historical dialogue remains clearly distinguished from original sources.
- Regression tests cover data merge, installed text/edition integrity, distinct account keys, favorites toggling, navigation wiring. Hardware gestures and actual private data remain to be tested.

## Prioritized acceptance work
| Area | Keep | Improve / verify | Gate |
|---|---|---|---|
| Launch and Today | Original door, immersive hero, Daily Encounter | Cold launch/reduced motion, image loading offline, main action hierarchy, no clipping, check-in and date restoration | Physical iPhone/iPad |
| Navigation | Six primary tabs, drawer, carousels | Edge versus scroll conflict, thumb use, accessible alternatives, safe area and large text | Physical iPhone/iPad |
| Scripture | Full available editions, notes, Greek and compare | Verify duplicate-key warning gone, chapter swipe controls, passage restoration, source/copyright checks, TVT completeness | Device plus content audit |
| Ancient witnesses | 14 profiles, Wisdom, timeline, library | Source attribution and recension, portrait credits, original reading links; historical dialogue server still needs configuration and verification | Scholarly review plus backend test |
| Prayer | In-app readings, Psalter, Secret Place | Verify text/rights, timer behavior, reminder permissions, audio; no promise of complete liturgical office | Device and content audit |
| Book / media | Private import and exact matching quotations | Verify complete manuscript, TVT, audio and teaching playback; protect private inputs | Owner-authorized device |
| Formation | Eight stages | Correct progress, Scripture links, prayer and lesson navigation | Device |
| My Library | Local aggregation | Save/open/un-save, guest/account switching, unavailable edition handling, account research removal, no stale data | Two test accounts |
| Community | Local interest circles | Design authenticated memberships, moderation/report/block, consent and privacy; separate personal journals from public posts | Backend design, migration approval, safety tests |
| Sacred Spaces | Introductory models | Historically grounded visual accuracy, labeled reconstruction, interactive performance | Research and device |
| Account and sync | Existing private account paths | Session renewal/reset/logout, deletion on disposable account, pending sync RLS and conflicts, private avatar | Isolated test backend |
| Release | Automated readiness | Full native installation, VoiceOver, accessibility, offline, memory/startup measurements, audit dependency advisories, licensing/privacy | Owner approval |

## Immediate device retest order
1. Open Today in both themes; open menu > My Library, continue Sonship, verify scroll and profile.
2. Open Exodus 25:8; check no duplicate-key warning; save highlight/bookmark/note; verify My Library exact edition and note; reopen context; remove using Bible tools. Swipe top/bottom chapter controls, check left-edge back remains separate.
3. Save Wisdom, open My Library > Saved Patristic Wisdom, unsave; repeat after relaunch. If private book missing, no unverified excerpt.
4. Favorite a witness, open My Library > Favorite witnesses, study life and primary sources, verify reading links.
5. Switch disposable accounts and verify no saved content crosses account boundary. Do not delete owner's account.
6. Test prayer, audio, timeline, community, book, TVT, iPad and accessibility; record commit/device/iOS/result/video. Do not claim native widgets or live community work from Expo Go.

## Backlog discipline
P0: device defects, privacy, source verification, private content install, dependency/licensing and live AI clarity.
P1: reliable personal formation, reader ergonomics, unified navigation, accessibility.
P2: moderated community and historical immersion; no fake members, engagement numbers or generated quotations.
Native build/TestFlight and distribution only after approval. See RELEASE-ACCEPTANCE.md and SESSION-CHECKPOINT-2026-12-06-READER-POLISH.md for earlier detailed gates.
