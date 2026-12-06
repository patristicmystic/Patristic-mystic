# Patristic Mystic — December 5, 2026 checkpoint (Eastern time)

Development only. Do not merge to main, publish updates, submit to Apple or Google, or start a paid build without the owner's explicit approval.

## Restore point
- Repository: patristicmystic/Patristic-mystic
- Working branch: feature/door-launch
- Previous session head: 89994a3bad58420dbd494685c2c98c15bfae796b
- Reflection safeguards: 0c0ae7c379e796ef9418ee6262ea5417525f6cf1
- Source regression checks: 5c8178ea21769f3accf6228673cf57883ce98592
- Expo project: 0c7d7f52-d895-4671-afb7-0b237b9bcb0d

## Preserve
Approved original Torn Veil door/icon, dark graphite and rich early-Church accent colors, Liquid Glass-inspired navigation, smooth door motion and edge-back, date/tab restoration, Daily Encounter, Patristic Mystic Word, Bible passage navigation and reading controls, prayer journey and local schedule, Brenton Psalter, calendar, local reflection, Fathers primary-source retrieval, book companion, ministry teachings and shop connections. Do not substitute an unapproved logo, replace the book with study summaries, fabricate quotations, or send prayer users to external sites.

Final code change isolates Daily Encounter state by account, preserves the selected day offset and step on reopening during the same mounted session, blocks navigation while a reflection save is in flight, and routes Bible/Fathers/prayer/Psalter shortcuts through the unsaved-draft confirmation. Source assertions are not a physical device test. The date offset still tracks the supplied current date; absolute date persistence across midnight or app restart needs testing and further work if required.

## Content and release gates
- Previous session reported verification of 14 Scripture references and five patristic excerpts; this is not a complete corpus audit. Preserve exact edition labels and quotations, and distinguish editorial synthesis from primary-source text.
- Old Testament: Brenton Septuagint including its Psalm numbering. Preserve the user's TVT where actually installed and labeled; do not present other NT editions as TVT. Verify private full book/TVT and audio installation separately. Do not commit private manuscript, credentials or recordings.
- Test on real iPhone and iPad: cold launch and animation; Liquid Glass tab dragging; back gestures; return to prior dates and chapters; draft save/discard, account switching, relaunch, midnight behavior; audio interruption and playback; accessibility and performance.
- Remaining scope: notifications/widgets/lock screen, fuller calendar, parish/community, advanced insights, continuous playback, better source art where needed, comprehensive primary-source/Scripture audit and native device QA. Do not claim these are complete.
- Previous session reported readiness checks passed; verify new branch-head CI independently. Expo export is a JS/assets compilation, not a native installation or proof of device behavior.

## Resume
```sh
git switch feature/door-launch
git pull --ff-only origin feature/door-launch
npm ci
npm run typecheck
npm run test:server
npm run preview:device
```
For approved private content use the documented private-library workflow. Review CI and device behavior before any further feature additions. See docs/BRAND-LOCK.md, docs/DEVELOPMENT-ONLY.md and docs/RELEASE-ACCEPTANCE.md.
