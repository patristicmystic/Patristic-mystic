# Sanctuary experience pass — December 6, 2026
Baseline 88abedd. User device recording (2:47) reviewed visually: crowded Today, repetitive timeline, academic study presentation, prayer panels, empty library filters, account sync and failed private file import. No performance instrumentation or fresh physical-device run was available. Blue floating gear appears in preview; origin not verified; do not hide diagnostics blindly.

## Changes
- Today: welcome and Scripture, compact Daily Encounter, ministry listening, one patristic reflection, one verified author excerpt if available, simple destinations. Optional Explore more retains formation, streak check-in, timeline and book quote carousels, practice and deeper collections. Default Home no longer mounts multiple full carousels or duplicate quick-action glass views.
- Drawer: primary personal destinations, expandable devotion/study/ministry groups, direct ministry teaching card; original logo, theme choice and account-scoped streak retained.
- Timeline: chronological overview collapsed initially, accessible via All witnesses. Existing chronological/source data unchanged.
- Prayer: guided prayer, Secret Place and morning prayer remain easy to access. Hours, full prayer library and personal rhythm settings are optional; closing expanded panel pauses the optional stillness timer.
- Account: reading synchronization is on demand. My Library no longer shows a statistics panel; search is shown when saved items exist.
- Book: simplified entry, local-only cached JSON read with alternate legacy FileSystem path, bounded size, BOM handling and full existing package validation. Book-only import activates complete manuscript for other screens. This is not proof of successful import of the user's file. Keep actual private content off GitHub.
- Original color palette, door artwork, theological sources and six primary tabs retained. No new course or social features added.

## Verification
Source/test commit 0cfc495. Earlier Home and drawer readiness passed. Final regression and hardware acceptance require checking current CI and testing the updated preview. No paid build, production release, live migration, or store submission.
Retest: cold launch and Home scroll, drawer groups, daily encounter, teaching playback, Wisdom and author quotes, timeline swipes, prayer open/close, My Library and account sync, actual private JSON from Files. Compare responsiveness under equivalent conditions; Expo Go development behavior may differ from standalone builds. Device profiling and native release acceptance remain open.
