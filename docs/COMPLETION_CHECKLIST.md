# Patristic Mystic — completion checklist

Private development only. No App Store or Google Play submission without explicit approval.
Keep unpublished TVT, manuscripts and private recordings out of Git. Earlier private device previews provide partial acceptance only.
A code change is not a device test. Check off each item only after its acceptance criteria are met.

| Priority | Workstream | Acceptance criteria | Status |
|---|---|---|---|
| 1 | Listening | One active audio source; pause/resume; saved positions; quality voice selection; intelligible pronunciation; verify recorded audio | All 46 originals reconciled to 35 tracks. All 29 core narration IDs are present. Title page has no recording. All 93 offline speech samples matched their expected sections. Earlier iPhone foreground acceptance stands. Native queue advancement and remote controls are implemented in the candidate. Screen lock, full spoken-text review and release rights remain open. |
| 2 | Navigation/layout | Left-edge back in readers and modals; safe areas; large text; keyboard; no clipping on small iPhone and iPad | Sacred Spaces swipe passed on device; user reports incomplete coverage elsewhere; expanded gesture coverage committed; retest pending |
| 3 | Fathers | New answers start at top; relevant Scripture; distinguish selected author's writings from related authors; accurate citations; offline and optional live AI | User confirms Fathers response starts at top; research/editorial review pending |
| 4 | Journey | Offline completion survives relaunch; sync after reconnect; account isolation | User confirms progress persists after closing and reopening; account sync and offline/reconnect still need testing |
| 5 | Sacred Spaces | Clear models, responsive rotation/zoom, visible landmarks, history and typology distinguished; realistic assets with attribution | In progress; current models illustrative |
| 6 | Prayer | Modern-English offline morning prayers, traditional option, sources and permission audit; narration | Adaptation exists; official OCA wording not licensed/verified |
| 7 | Visual polish | Consistent gold/ivory and dark themes; readable type; smooth door arrival/opening; no obstructive overlays | Device review needed |
| 8 | Shop/teachings | Correct store links and product presentation; working video and playback; no broken links | Device review needed |
| 9 | Security/performance | Dependency audit; auth, recovery and account deletion; private preview only; error handling | Staged private-path and credential-pattern checks passed. Dependency gate reported no high or critical advisories and three moderate findings. Broader account and device QA remains open. |
| 10 | Complete book and TVT | All 36 manuscript sections and cover; 27 books/260 chapters/7953 verses; offline reader and narration | Approved EPUB and JSON received and installed privately. All 36 sections and 19 chapters match the original body text. The generated assets preserve the exact original EPUB cover. TVT exact generated readback passed for 27 books, 260 chapters and 7,953 verses. Native offline acceptance and reviewed audiobook distribution remain open. |
| 11 | Release QA | iPhone/iPad/Android tests; airplane mode; accessibility; author approval | Not started |

## Test record
- Feature candidate `a442020` passed [CI run 47858654195](https://github.com/patristicmystic/Patristic-mystic/actions/runs/47858654195), including all 324 regressions and iOS JavaScript and asset export. The subsequent Pass 1 checkpoint records the received manuscript and EPUB. The native screen-lock test remains open.
- Record commit, platform, device, test and result.
- Automated typechecking and bundle builds do not prove physical-device behavior.
- Review the existing professional recordings against the approved manuscript. Sacred Spaces models remain illustrative.
- NASB offline use requires appropriate authorization; do not substitute another edition under the NASB label.

## Listening implementation pass
- Recorded playback and device speech now use the same playback owner. Cancel stale autoplay on blur, backgrounding or playback handoff.
- Add slower recorded playback and more speed choices; prevent automatic advance when a sleep timer is active.
- Prefer natural premium/enhanced voices, preserve a manual voice choice, and show recommended voices first.
- Regression tests cover ownership handoff, language matching and voice ranking. Physical listening quality and studio-quality recordings remain unverified.

## Navigation implementation pass
- Fit the six-tab bar within available safe-area width, including narrow phones and landscape; retain system font scaling within constrained navigation labels.
- Bible tab supports left-edge and Android hardware back to dismiss reader panels without leaving the Bible.
- Passage heading and chapter controls can wrap on narrow screens.
- Test gestures, larger text, landscape and iPad split view on physical devices before marking complete.

## Reported device results
- PASS: Sacred Spaces left-edge swipe-back (not all pages).
- PASS: Fathers responses start at the top.
- PASS: device voice playback after correction.
- PASS: Journey progress survives reopening.
- OPEN: swipe-back across other pages. Expanded local/tab back handlers; native stack remains responsible for ordinary pushed pages. Protect unsaved TVT editor text from local back gesture; no blanket gesture captures on a root with no history.

### Follow-up navigation pass
- Shared edge recognition includes safe-area width and rejects vertical scrolling, taps and multi-touch. Added automated gesture threshold tests.
- Added local back handling for Today Explore, device journal editor, expanded research results, teaching player and the stacked Bible reader. Local journal draft remains in memory when returning to the list. Ordinary pushed routes retain native stack gestures.
- Device retest remains necessary, particularly scrollable pages and modal viewers.

### Chronological navigation follow-up
- User reports swipe now responds, but destinations return in the wrong order.
- React Navigation v6 tab history normally removes prior visits to a repeated tab. Custom tab router now retains nonconsecutive repeated visits and leaves standard GO_BACK handling in place. Native tab view and visuals are unchanged.
- Fathers chat stays open in memory while following a linked Scripture or account screen; modal visibility follows focus. Journey next-stage navigation pushes rather than replaces.
- Added history regression tests. Retest Today → Bible → Prayer → Bible → Fathers, then reverse through every tab. Also test opening Scripture from a Fathers conversation and returning to that conversation. Nested page and reader-specific history still needs device testing.

### Ordered main-tab clarification (supersedes chronological tab router above)
- User specified Today → Bible → Book → Prayer → Fathers → Account. Main-tab swipe-back now uses native ordered behavior, even when tabs were skipped. Auxiliary Calendar and Greek tabs are outside the six visible positions.
- Inside a reader, modal or lesson, close the local panel or pop the native stack first. A root-level swipe follows the fixed tab order, not visit history. The earlier experimental chronological router has been removed.
- Added a native router test for Account → Fathers → Prayer → Book → Bible → Today. Device confirmation pending.

### Final user clarification — actual back history, not fixed tab order
- Six visible tabs remain Today, Bible, Book, Prayer, Fathers, Account. Swiping closes local panels first, then follows chronological tab visits (including repeated tabs), not the fixed visual order. Earlier ordered-mode approach is superseded.
- Added chronological router tests for direct jumps, repeated visits, ordinary navigate actions and focus. Repaired navigator import after initial build error. Combined build/device checks pending.
- Refined shared native glass with accessible fallback, floating tab radius, Today hero and glass shortcuts, daily Scripture when a book quotation is featured, and visible Path of Sonship. Kept original door art, added native-driven final portal glide into live Home. Reduced Motion remains supported. Visual and animation device QA pending.

### Screen-recording follow-up — draggable glass navigation and clearer artwork
- Reviewed supplied 20.8-second device recording. Replaced static tab bar with a glass lens that tracks a horizontal drag and commits exactly one tab visit on release. Tap and accessibility controls retained.
- Explicitly target tab history for root edge-back gestures; pop actual previous visits without fallback to Today. Local panels continue to close before tab back. Added targeted-action regression test. Device confirmation required.
- Warmer cream, stronger antique gold, deeper text contrast; use higher-resolution existing Paul image for Today hero, preserve original ministry artwork, show portraits uncropped with more space. Source audit: Paul 1018×1597, John 231×500, Irenaeus 245×325. Low-resolution originals still require higher-resolution replacements; no invented detail or global image restoration claimed.

### Bright early-Church color direction
- Replaced brown-heavy shared theme with luminous ivory, cobalt/lapis, emerald, porphyry, crimson and gold. Dark appearance uses midnight lapis, not sepia. New installs default to Light; saved choices remain unchanged.
- Today uses a blue sanctuary gradient, mosaic-inspired color band and the existing high-resolution Paul portrait displayed in a clear frame instead of stretching/darkening the artwork across the hero. Original door and other artwork unchanged.
- Glass lens uses the destination's jewel tone; Fathers and Prayer adopt porphyry and emerald accents. Palette contrast tests added. Device appearance and glass material still need verification.

### Approved sanctuary redesign and daily devotional
- Replaced blue-heavy jewel palette with approved deep olive, warm ivory and luminous antique gold; preserved exact original ministry artwork. Updated Today, Bible, Book, Prayer, Fathers and glass tab styling with shared sanctuary tokens. Existing saved appearance preference remains intact; dark is the default for new installs.
- Implemented Patristic Mystic Word: five daily reflections with author excerpts checked against the supplied EPUB and patristic quotations verified against the exact bundled source pages. Editorial guidance and prayer are explicitly distinguished. Once-daily per-account automatic popup after launch, manual reopening, native share, reading appearance, source navigation, close and swipe. No full manuscript or TVT content published.
- Guarded against duplicate popup openings and included the new date key and Journey progress in local cleanup after confirmed account deletion. No live account deletion performed.
- Automated Today integration, Bible/Fathers styling and combined visual changes passed (47602244501, 47602449718, 47602469757). Quotation/date tests added; latest combined checks and physical-device verification pending. Mockups remain design references rather than screenshots of the deployed app. Higher-resolution source art, complete private library installation, studio recordings, and full release/device QA remain open. Do not submit to Apple or Google without approval.

### Video-inspired Scripture, devotional and prayer pass
- Reviewed 71.5-second supplied recording: cleaner reading surface/book list, devotional cards and a Psalter progress card informed the app changes. No third-party assets copied.
- Scripture has a simplified header, passage chooser with chapter counts, compact reading-mode control and tappable verse numbers (English editions); Greek word study and existing verse actions remain. TVT import remains in Study and existing private-library entry points.
- Rich icon accents are localized to tab icons and portrait frames; original portraits and door assets are unchanged. Low-resolution originals still need replacement.
- Daily devotional now has nineteen entries using the existing author excerpt catalog and bundled primary-source quotations. Existing five entries retained; all new prayers/reflections are editorial, not ancient attributions.
- Guided prayer has five user-paced stages with optional device narration. A twenty-session Psalter uses complete bundled Brenton Psalms 1–150, with per-account local session completion and explicit cycle restart. No group prayer, daily scheduling, cloud sync or intra-session resume implemented in this pass. New progress key participates in account-deletion cleanup.
- Added tests for Psalm coverage, progress boundaries and prayer order. Physical-device QA and new combined CI result pending. Preserve existing private content and release restrictions.

### Audiobook and ebook Pass 1

- See [Pass 1 checkpoint](AUDIOBOOK-EBOOK-PASS-1-2026-12-07.md) for the verified manuscript, original cover, archive and release-gate results.

### Native audiobook playlist

- Follow the [native playlist checkpoint](AUDIOBOOK-NATIVE-PLAYLIST-CHECKPOINT-2026-12-07.md). Native queue advancement and lock-screen transport are implemented in the candidate. Device acceptance for screen lock, interruptions, sleep expiry and position restoration remains open.
- Candidate `196e273` passed [CI run 47869386393](https://github.com/patristicmystic/Patristic-mystic/actions/runs/47869386393). Nine recordings have full-length offline machine comparison, with candidate discrepancies saved privately for listening review.

### Manual source integrity pass (December 7)
- Live index previously contained 300 excerpts across four of 14 perspectives. Added four existing offline selections for Gregory of Nyssa (On the Making of Man XVI), Cyril of Alexandria (Commentary on John I on John 1:1), and John Chrysostom (Homily XI on John and Homily XIX on Hebrews). Sources and editorial context remain attached; these are not full works. Seven perspectives now have indexed selections or excerpts. The other seven lack live source coverage. Mary requires scriptural witness, not fabricated writings.
- Compared the selected text with its published translation at the existing library source URLs. New tests check exact local selection/metadata agreement, selected-author retrieval and no-evidence behavior. CI and actual live deployment are not yet verified; no backend deployment initiated.
- TVT audit in the existing Codespace could not open/validate the canonical source. Filename search found generated TVT files only; their contents and counts are not yet established. The installer expects private-scripture/TVT-NT.json, already excluded from Git. Restore the approved full export, not the simplified file, and run structural audit and device tests. No TVT text changed or uploaded.

### TVT private installation verified (December 7)
- Owner's Codespace terminal screenshot reports successful `node scripts/prepare-scripture.cjs --require-tvt` and `npm run tvt:audit`: 27 books, 260 chapters, 7953 verses, 881 headings, 2049 verses with red letters, 327 verses with notes, and 7757 verses with cross-references. Both generated JSON files exactly matched the parsed original export; `passed: true`.
- The private source is Git-ignored and owner-readable; no translation text is committed. Zero of 260 reviewed TVT audio tracks installed. Structural verification does not establish translation accuracy, rendered formatting, offline device acceptance or production distribution readiness.
- Fathers source candidate `ed0cfef` passed GitHub Actions push run 47884606124. Live backend deployment and remaining source coverage remain open.

### Populated TVT type compatibility follow-up
- Owner's local typecheck after installing the real TVT export reported TS2352 at scriptureCorpus.ts:16: explicit null passage_note was incompatible with the optional string type. Updated nullable metadata types and replaced the assertion with a checked assignment; added a synthetic populated JSON compilation regression. Original translation and generated files are unchanged. Owner's subsequent screenshot confirms `git pull --ff-only && npm run typecheck && npm test` completed successfully with the installed real TVT: 330 tests passed, zero failed, cancelled, skipped or todo. GitHub Actions push run 47886246263 for `f729656` also completed successfully. Physical-device acceptance and translation accuracy review remain open.

### Syriac and Maximian source expansion (December 7)
- Six short selections added to both the ancient library and the server retrieval index: Ephrem, Nativity IV and XV.39; Isaac, Wensinck (1923), discernment in prayer and patience (digital edition numbering recorded); Maximus, Chapters on Love I.1 and I.15, new working English renderings from Greek PG 90 with editorial review still required. Exact source URLs and contextual notes accompany each entry. No contemporary copyrighted translation or fabricated quotations used. All are labeled selections, not complete works.
- The candidate now has 310 indexed excerpts/selections across ten of 14 perspectives and 32 offline library entries. Four apostolic/Marian perspectives remain without live indexed evidence. The Mary no-author test remains meaningful (no authentic first-person writings survive). New server and offline tests cover author scope, bibliographic agreement and source navigation; CI and device acceptance pending. No live backend deployment, native build, publication or private content transfer.

### Apostolic Scripture grounding and citation regression follow-up (December 7)
- Previous candidate `6a4800d` CI run 47887682939: typecheck passed, 331/332 regressions passed; the lone failure was the stale expected count of selected passage pages (7 vs 13). Updated the count to 13 while preserving all per-page citation, edition and source assertions.
- Added 11 curated public-domain ASV (1901) reference excerpts for Paul (Romans/Galatians), John (Gospel), Peter (1/2 Peter), and Mary (biblical testimony in Luke and John). Exact chapter URLs, literary context, and retrieval keywords accompany each. ASV is a server-only reference, not a reader edition or substitute for the private TVT. No TVT content transmitted or committed. The index covers all 14 perspectives at a limited, curated level (310 patristic and 11 biblical excerpts). For Mary, explicit third-person companion guidance and reported biblical speech distinguish witness from authorship. 2 Peter and Johannine attribution cautions retained.
- Added mock-provider tests for profile boundaries, exact indexed verse lookup, thematic matches, missing-verse behavior, and translation/Marian labels. Explicit lookup currently supports full book names and the starting verse of a range; no complete Bible corpus or comprehensive citation verifier is claimed. CI pending; no live deployment, private media transfer, or paid build.

### Saved device-preview checkpoint (December 7)
- Candidate `fa6e040` passed [CI run 47888435053](https://github.com/patristicmystic/Patristic-mystic/actions/runs/47888435053): 333 tests passed, zero failed/cancelled/skipped/todo; TypeScript, tracked private content check, navigation and iOS JavaScript/assets export passed. Prior citation-count failure resolved. This is automated verification, not physical acceptance or a live backend deployment.
- For device preview, keep the private-content checkout and original recordings intact. Use a separate clean checkout of the verified candidate without manuscript, TVT, audio, private generated assets, or copied secrets for any Expo tunnel. Previously imported device-local library content may be used; import only through existing on-device Files UI if needed. Do not expose populated private assets via public ports or tunnels. Native lock-screen acceptance still requires an authorized native candidate. No paid build, merge or publication authorized.

### Formation and Sacred Spaces refinement (December 7)
- Protected local Sonship/lesson progress against malformed stored data, unconfirmed writes and cross-owner remote responses. Retained serialized saves and explicit completion, added retry UI. Mocked storage/account tests only; live sync and device acceptance not established.
- Added eight related primary-source entry points across five Sonship stages and three study lessons, reusing existing short selections rather than replacing their suggested ancient readings. Working Maximus rendering remains explicitly labeled. Cyril of Jerusalem mystagogical attribution is identified as traditional. No new quotations, manuscripts or artwork.
- Sacred Spaces reading buttons now retain full curated verse/chapter range labels and explicitly open the beginning of that passage, including numbered books; historical sources remain distinct and existing Josephus links preserved. Models remain illustrative. Added regression coverage; CI pending. No deployed backend, native build, payment, or publication.

### Sacred Spaces first-person station experience (December 7)
- Connected mapped historical study stations to initial camera viewpoints in all five existing offline scenes. Closed veil/doors views remain outside restricted inner sanctuaries; unmapped courtyards, Ark and other stations explicitly remain unmodeled. Existing station history/progress identifiers preserved.
- Added station viewpoint return, closed veil/door viewpoint, landscape side-by-side controls for wide screens, WebView process termination recovery, and readiness only after a nonzero-size scene renders. No new photographs, photorealistic meshes, commercial assets or external network dependencies. Existing 360 photographs and study diagrams remain available.
- Added simulated Canvas/viewpoint regressions. CI and actual iPhone/iPad rendering/smoothness pending; no paid build or deployment.

### Consolidated device candidate (December 7)

- See [consolidated checkpoint](CONSOLIDATED-CANDIDATE-CHECKPOINT-2026-12-07.md) for software fixes, private asset verification and remaining acceptance.
- Owner preview aliases bind to localhost. Prepare the test checkout separately from the populated private checkout and use the [private device acceptance protocol](DEVELOPMENT-ONLY.md).
- Candidate `7bd41e3` passed 343 regressions, TypeScript, private library audits and a separate tracked-only iOS JavaScript and asset export. Native device acceptance remains open.

### Master device and release readiness

- See the [device and release readiness report](MASTER-DEVICE-AND-RELEASE-READINESS-2026-12-07.md) for the isolated preview, acceptance matrix, current security findings, App Store preparation and approval gates.
- Expo Go served the clean candidate on loopback. The current protocol rules out a public tunnel, so remote iPhone and iPad acceptance is still open. No private inputs or copied credentials entered the running checkout.
- Direct EAS production now calls the existing audiobook gate. The Fathers endpoint bounds request input before quota or provider use. Backend functions and migrations now trigger feature-branch CI. These source changes have not been deployed.
- Local TypeScript, private-path checks and all 345 source regressions passed. The existing three moderate advisory entries remain, with zero high or critical entries. Previous TVT, EPUB, cover and recordings verification stands.
- Tracked-only JavaScript and asset exports passed on iOS and Android. Expo Go host verification, source regressions and exports do not certify native execution on a physical device.

### Owner device feedback — visual recovery (December 7)
- Owner reports opening animation, actual-history back swipe, clipping/lag, page turns, Fathers keyboard and all audiobook controls failed in the clean preview. Reports messy library covers, Bible reader, Fathers page and overfilled sanctuary drawer; appearance and smoothness rated 7/10. Untested features remain unverified. Missing private audiobook in isolated preview is not evidence of lost recordings; check device-local imports and restore privately. Native background behavior requires native device test.
- First scoped visual recovery: replace dense two-column menu tiles with a single-column, five-destination Explore list, compact profile/streak/formation summary, Settings and a collapsed More collections entry. All former routes remain accessible; previous tests requiring every tile to be shown at once superseded by owner feedback. Retain edge gesture, reduced-motion handling and single destination delivery. CI and owner visual acceptance pending. No changes to private content or release gates.

### Premium experience recovery — Pass 1

- Hand startup from the native splash to the original closed door as soon as the root layout and artwork are ready. Keep the door closed until hydration, account and library initialization finish. Overlap the opening and travel animations.
- Give actual tab history priority over the Today drawer on a left-edge swipe. Keep drawer access from the top-left door and from Today at the root of history. Run Glass lens motion on the UI thread and choose the destination on release. Preserve tab order and local dismissal.
- Keep the drawer header and Settings visible, with one scrollable Explore list and the remaining destinations under More collections. Keep the original branding, theme and reader interfaces.
- Owner device acceptance remains open. Check cold and warm startup, Reduce Motion, two-way swipes across all six tabs, actual back order after jumping tabs, Glass drag and cancellation, drawer dismissal, and clipping on iPhone and on iPad in landscape and split view with larger text.

### Sacred-scroll Bible reader

- Retained the local navigation recovery at `25ac8cb`. Reviewed `feature/premium-reader-recovery` through `29caa44` and adapted its passage and edition accessibility states. The prior reader styling and branch-specific workflow were excluded.
- Introduced warm parchment in light mode, dark parchment in dark mode, serif chapter typography and a small decorative ornament. Kept passage navigation visible and placed the edition selector and gesture hint in reading tools. Chapter listening remains opt-in.
- All 48 targeted tests and TypeScript passed. Body, verse number and red-letter contrast on both parchment palettes met 4.5:1 in the color check. The private TVT audit matched the installed verse and metadata outputs exactly for 27 books, 260 chapters and 7,953 verses. The npm production audit found three moderate dependency entries and no high or critical entries.
- Owner device acceptance remains open for readability, VoiceOver, large type, iPhone and iPad orientation and Split View, chapter gestures, and access to verse study, bookmarks, notes and edition selection. The native audiobook and App Store release gates remain open.

### Master production revision — Pass 1

- Baseline `de660db` was saved as local recovery ref `recovery/master-production-baseline`. The latest physical-device experience is rated 5/10 and visual acceptance is open.
- Preserve private audiobook imports across manuscript revisions. The original inventory is retained, known missing files keep their chapter position, and the book offers a recheck before a replacement import. Native and fallback playback supply the book, author and chapter metadata. Exact cover display on iOS lock screen remains open.
- See the [Pass 1 checkpoint](MASTER-PRODUCTION-PASS-1-2026-12-08.md) for the protected feature inventory, secure local native device procedure, and eventual authorized content-delivery approach. Customer delivery, native playback acceptance and the audiobook release gate remain open.

### Master production revision — Pass 2

- Preserved audiobook recovery at `1d5b0e5` with local ref `recovery/master-pass-2-baseline`. Today now keeps a single reading and listening continuation, direct prayer and formation, and secondary collections under one disclosure. The Sanctuary menu shares its row sizing, icon treatment and spacing with Today.
- Main-tab and chapter gestures yield early at the reserved edge. The audiobook scrubber cancels multi-touch and stale layout seeks while preserving the native playback path. The original door, Glass lens and chronological tab history remain in place.
- See the [Pass 2 checkpoint](MASTER-PRODUCTION-PASS-2-2026-12-08.md) for gesture priority and the physical test matrix. Visual approval and device gesture acceptance are open.

### Master production revision — Pass 3

- Preserved the Pass 2 checkpoint `6507c5b` with local ref `recovery/master-pass-3-baseline`. Refined chapter openings, EPUB reading controls and Ancient Library presentation. EPUB continuous-reading offsets now survive reopen and resize without snapping to a whole screen.
- Locally verified the exact installed TVT text and annotations, complete EPUB bytes and exact embedded cover. Pass 1 audiobook recovery and existing private installations remain in place.
- See the [Pass 3 checkpoint](MASTER-PRODUCTION-PASS-3-2026-12-08.md) for the reader verification and iPhone/iPad acceptance matrix. Visual and physical gesture acceptance remain open.

### Master production revision — Pass 4

- Preserved `f5ae6cf` with local ref `recovery/master-pass-4-baseline`. Refined the Fathers directory and conversation, prayer and stillness controls, School of Sonship and related subcategories.
- The Fathers source action reveals its section from a scrolled conversation, and floating keyboards retain the bottom safe area. The prayer timer catches up after delayed ticks, and malformed personal Psalter progress cannot be overwritten by the default plan.
- See the [Pass 4 checkpoint](MASTER-PRODUCTION-PASS-4-2026-12-08.md) for the hardware checklist. Historical and devotional content and the private TVT, EPUB, cover and recordings were outside the change set.

### Master production revision — Pass 5

- Preserved Pass 4 at `dd4913f` with local ref `recovery/master-pass-5-baseline`. Refined the five illustrative walk-throughs with scene-specific surfaces, architectural detail, lighting, shadows and eased camera movement. Historical access restrictions remain in place.
- First-person guided viewpoints offer opt-in narration and a direct return to their existing station studies. Photos, panoramas, diagrams, source links and saved progress remain available.
- See the [Pass 5 checkpoint](MASTER-PRODUCTION-PASS-5-2026-12-08.md) for the RealityKit pilot recommendation and device acceptance matrix. Realism and device performance remain open for physical acceptance.

### Master production revision — Pass 6

- [x] Preserve the five-pass baseline at `9ce104a` with local recovery ref `recovery/master-pass-6-baseline`.
- [x] Fix saved audiobook playback preferences, stale tab swipe dispatch after a layout change, and the private content checker’s intake path.
- [x] Recheck the original EPUB and exact cover, 36 readable sections, 19 chapters, the full TVT corpus, 46 source recordings and all 35 prepared track byte matches.
- [x] Document and implement source-only staging for the [private native iOS acceptance plan](OWNER-NATIVE-IOS-TEST-PLAN.md).
- [ ] Obtain owner authorization and validate EAS project, quota, signing team and both device registrations before building.
- [ ] Complete native iPhone and iPad acceptance with the actual private library. Verify lock-screen playback, interruptions and artwork, plus visual and gesture acceptance.
- [ ] Validate deployed account isolation with authorized staging accounts. Resolve human narration review and rights, and approve a RealityKit pilot if needed before investing in detail beyond the existing illustrative scenes.
