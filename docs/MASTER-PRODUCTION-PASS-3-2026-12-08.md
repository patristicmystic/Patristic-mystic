# Master production revision · Pass 3

The active branch started clean and synchronized at `6507c5b`. Local recovery ref `recovery/master-pass-3-baseline` preserves that checkpoint and the Pass 1 audiobook recovery.

## Reader changes

- **Bible.** The opening of each chapter now has a manuscript-inspired cross ornament, restrained stippled grain and a tonal wash. The verse column keeps a measured width and stable verse numbering, with bordered navigation cards replaced by plain chapter actions. Chapter listening remains available from reading tools. Verse data, edition labels, selection, bookmark and highlight handling, translation notes, cross-references, Greek study and passage navigation continue through the existing paths. Bible position remains chapter and focused-verse based.
- **EPUB.** The exact cover leads a quieter featured-book presentation. The appearance controls fit in a scrollable panel and hide the underlying reader from accessibility while open. Page motion respects reduced motion. Continuous scroll restores the precise fractional offset after reopening, and the reader uses the last reported fraction after viewport resize. Paginated reading still snaps to columns, and reopening at a section end restores its final offset. The original EPUB parser, local storage slots, content security policy and sandbox restrictions are retained.
- **Ancient Library.** Cover titles have a stronger hierarchy, the shelf fits more cleanly across tablet and narrow layouts, and the list and recent-work rows have lighter separators. The existing exact-author icon assignments and monograms remain. Selected passages keep their labels and citations. The reader uses the shared reduced-motion-aware page transition while preserving the chapter gesture and reading-history keys.

## Verification and acceptance

- The local TVT audit matched the original text and metadata across 27 New Testament books, 260 chapters and 7,953 verses. The installed EPUB and its JPEG are byte-identical to the approved originals. The 35 professional recordings, their import inventory and the release gate were outside the change set.
- An executable EPUB test exercises a saved position partway through a screen, initial restoration and viewport resize. The sampled Bible text, edition label, verse numbers and red-letter contrast had a minimum of 5.21:1 across the two palettes.
- On iPhone and iPad, check chapter openings in light and dark modes, contrast when highlighted, large type and VoiceOver, gestures in portrait, landscape and Split View, and exact footnote and Greek study navigation. Mark a verse, highlight it, leave the reader and verify all annotations and its position survive. In the EPUB, test both reading modes, rotation, reopen, settings, chapter links, previous and next page and the exact cover. In Ancient Library, check the cover artwork, saved and recent entries, source details and page turns.
- No renderer, simulator or physical-device visual acceptance is claimed. Native audiobook device acceptance and release approval remain open. Pass 4 covers the Fathers interface, prayer, formation and related destinations.

TypeScript and all 348 regressions passed. The production dependency audit reported three existing moderate advisories and no high or critical advisories.

The tracked private-path guard and offline iOS and Android Hermes and asset exports passed. The export checkout held empty private content placeholders and no copied credentials.
