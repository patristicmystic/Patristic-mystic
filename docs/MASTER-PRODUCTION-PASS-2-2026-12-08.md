# Master production revision · Pass 2

The baseline was clean and synchronized at `1d5b0e5`. Local recovery ref `recovery/master-pass-2-baseline` retains the audiobook recovery. The prior physical-device result is 5/10. This source checkpoint requires a new visual and gesture acceptance pass.

## Shared presentation

- Today leads with Daily Bread, Daily Encounter and one source-verified Patristic Wisdom reflection. It has one continuation section for the saved Scripture passage and the book's Read and Listen actions, followed by prayer and the next formation lesson. Original cover display, current Scripture labels and book routing remain in use.
- The optional Today section retains the daily check-in and practice, timelines, book excerpts, ministry teachings and longer explorations. Duplicate entry points and decorative card borders were reduced. The same section and destination routes remain accessible through Today, the Sanctuary menu or their original tabs.
- Today and Sanctuary share a single icon-and-label row style with expandable-height text, hairline separators where there is a grouped list, and consistent spacing from the existing appearance system. The compact profile, primary destinations, expandable secondary collections and persistent Settings row remain available. The foundation uses the existing olive, antique gold and ivory palette, approved devotional artwork and original door.
- The Glass tab bar keeps a single backdrop and a UI-thread selection lens. It allows tab labels to wrap at larger text sizes and keeps the same six destinations.

## Gesture priority

| Touch region | Owner and behavior |
| --- | --- |
| Modal or local reader | The active overlay or reader handles dismissal and local movement. Existing stack back and tab-history actions stay in place. |
| Left edge | Local back gets the edge. Today prioritizes actual tab history and opens the drawer at the root. The tab swipe fails early inside the safe-area-adjusted edge. Chapter and book-page recognizers yield at the back edge. |
| Contents of a chapter or page | The chapter or page recognizer blocks the main-tab recognizer. Vertical or multi-touch input fails the local horizontal action. |
| Audio scrubber | The scrubber blocks tab gestures, yields to vertical motion, and cancels a seek on multi-touch or a changed layout. Taps, drag seeking and accessible 15-second actions still use the player's existing seek and persistence paths. |
| Horizontal collections | The nested native scroll view has priority over the main-tab recognizer. |
| Tab bar | Native press or a UI-thread lens drag chooses one tab. A release is discarded if the starting route or bar geometry changed. |
| Other page surfaces | An intentional horizontal gesture navigates to an adjacent primary tab. Vertical, diagonal, slow, stale, canceled, keyboard-active and multi-touch gestures are rejected by the existing conditions. There is no wrap at the endpoints. |

## Physical acceptance

Use the owner-authorized native test path from Pass 1 with the existing installed content. Confirm the Today hierarchy and Sanctuary readability on iPhone and iPad, including landscape, Split View, Dynamic Type, VoiceOver, Reduce Motion and Reduce Transparency. From Account, jump directly to Bible and confirm left-edge back returns to Account. Compare header tab swipes with Scripture body swipes, ebook page turns, horizontal carousels, listening slider drag and fast vertical scrolling. Repeat with a second finger, during rotation, and with a keyboard or modal visible. Confirm the exact original cover, professional chapter playback and saved progress with the existing import.

The next scoped pass covers the sacred-scroll Bible, ebook and Ancient Library presentation. The audiobook release gate and the standalone device acceptance work remain open.

## Automated verification

TypeScript, 92 focused tests and all 347 source regressions passed. The tracked private-path check and staged diff checks passed. The production dependency audit reported three existing moderate advisories and no high or critical findings. These checks do not exercise native gesture arbitration, rendered layouts or audio playback on hardware.

Offline iOS and Android Hermes and asset exports passed in the separate tracked-only checkout with empty private content placeholders. No device or simulator was used.
