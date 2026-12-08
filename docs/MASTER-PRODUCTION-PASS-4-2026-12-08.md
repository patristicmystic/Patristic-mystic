# Master production revision · Pass 4

The active feature branch was clean and synchronized at `f5ae6cf`. The local ref `recovery/master-pass-4-baseline` retains that exact checkpoint, including Passes 1–3.

## Readers and destinations

- **Church Fathers.** All 14 profiles, historical filters, portraits or their existing fallbacks, and favorites now sit in a single browsing column. Study answers have a quieter layout with fewer repeated portraits and titles. Primary Sources scrolls to the newly revealed section, and source links still route to the exact Bible reference or installed work and page. Conversation keyboard listeners ignore events outside the visible modal. A floating keyboard keeps the bottom safe area, a docked keyboard uses its measured overlap, and the composer and header use less height during entry. Existing thread, offline source, consent, narration, report and live AI safeguards remain in place.
- **Prayer.** Morning and Evening Prayer and the Brenton Psalter are directly accessible. Prayer collections still include guided progress, traditional and adapted text, reminder settings and the Hours. Opening a prayer dismisses the search keyboard and pauses stillness. The countdown uses a deadline to recover from delayed UI ticks and retains manual pause and reset. Secret Place keeps its separate timer and existing meditation, intercession, ambient audio and journal.
- **Formation and Psalter.** School of Sonship and the Academy use lighter sections and maintain the existing source navigation and account-scoped progress. A retry clears stale formation feedback. Malformed personal Psalter plan data blocks writes and presents a retry, preserving the saved record.
- **Related destinations.** The Calendar, Apostolic Timeline and Patristic Wisdom use their existing calendar, timeline and quotation layouts with lighter emphasis. Community, Shop, Invite and Teachings receive scoped presentation changes. Existing beta gates, approved ministry links and the private-preview payment restrictions are preserved.

## Preserved content and storage

This pass does not edit historical quotations, source IDs, historical or theological summaries, prayer text or Scripture. The original EPUB, exact cover, TVT, all 35 prepared recordings and local imports remain in the existing storage and recovery paths. There are no changes to the audiobook release gate, content bundles, door or main navigation gestures.

## iPhone and iPad acceptance

- Open a Father, ask an offline question, scroll down, then open Primary Sources. Confirm the section comes into view and both Scripture and installed historical work links land at the cited location. Return to the study thread and verify scrolling and narration. Test docked, floating and split keyboards, rotation, Split View, VoiceOver and large text. Verify the composer and the return action remain reachable. Live AI protection is source-tested without invoking a provider.
- Verify Morning/Evening Prayer, selected Hours, search and narration. Confirm pause/resume, background and modal transitions, and reset for the stillness timers. Reopen guided prayer and the Psalter plan and verify saved progress with a different account kept separate.
- Finish a formation stage offline, leave and reopen it, then check account synchronization under authorized device testing. Verify its Scripture, original-source and companion links. Check dates and source navigation in the Calendar and Apostolic Timeline and quote attribution in Wisdom.
- In the remaining destinations, check Community privacy copy, the approved teaching player, the narrow and tablet Shop layouts, the official Shopify links and the Invite share sheet.

Rendered visual approval and native keyboard, gesture, and audio acceptance remain open. Pass 5 addresses Sacred Spaces rendering and performance, preserving the existing historical and asset restrictions.

## Automated verification

TypeScript, all 351 regressions, the staged diff check and the tracked private-path guard passed. The additions cover conversation safe-area and source placement, delayed timer ticks, and malformed Psalter progress. The production npm audit reported three existing moderate entries and no high or critical findings.

Offline iOS and Android Hermes and asset exports passed in the isolated checkout with empty private content placeholders. No simulator or physical device was used.
