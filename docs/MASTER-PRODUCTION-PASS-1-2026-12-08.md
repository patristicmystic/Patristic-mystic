# Master production revision · Pass 1

## Recovery baseline

The owner rated the latest physical-device experience 5/10. The feature branch was clean and matched GitHub at `de660db`. The local ref `recovery/master-production-baseline` preserves that checkpoint. The rejected reader branch was left separate.

The strongest prior positive evidence is the owner's iPad report of 35 imported recordings with the original EPUB and cover, and earlier iPhone confirmation of speed, saved position, foreground advancement and offline playback in an already-open preview. The owner also reported a glitchy scrubber and failed iPhone screen-lock playback. Those earlier observations apply to their tested builds. The latest rating blocks visual acceptance.

## Audiobook install and recovery

- The existing account-scoped inventory is read in place. On-device imports now preserve the original inventory entries and store new recordings by section and text revision. Updating a chapter for one edition leaves older edition recordings recoverable. A missing file still occupies its known chapter position, so a temporary file problem does not skip a chapter or discard the saved section. A listening link now waits for inventory restoration and leaves the reading position alone.
- The player shows checking, imported, recorded and unavailable states. Recheck reloads the stored inventory and validates file presence and size. Use the existing local Files import to recover an unavailable original. ZIP ingestion validates entry names, size and CRC before committing the inventory. A direct MP3 import checks its chapter name and size and requires listening to establish alignment. System narration is opt-in.
- Both players submit the chapter, title and author as media metadata. The exact installed EPUB cover is used in the audiobook view. The app also passes its on-device file URI to the native metadata API when available. The current iOS library uses a URLSession artwork loader, so display of that local file on the lock screen still requires native verification.
- The native queue, release checks, private source paths, and read/listen position keys remain in place. The release gate rejects the current package because the required review, rights and title-page coverage evidence is outstanding.

## Production feature inventory and regression anchors

| Area | Preserved inventory | Verification anchor |
| --- | --- | --- |
| Professional audio | 35 prepared tracks from 46 originals, ordered by the manuscript. One unrecorded title page. | Read-only archive audit, private recording revision regression, native playlist and release-gate tests. |
| Books | Complete EPUB, exact embedded JPEG, 36 readable sections, 19 chapters and independent read/listen positions. | Private manuscript and EPUB comparison, exact byte checks, EPUB, reader and persistence tests. |
| Scripture | Installed TVT with 27 NT books, 260 chapters, 7,953 verses and original annotations. | Private TVT structural and exact data audit, chapter swipe and reader tests. |
| Foundation | Original opening door and Today → Bible → Book → Prayer → Fathers → Account. Sanctuary menu retains approved destinations. | Startup, tab history, swipe, drawer and release-navigation tests. |
| Study and formation | Fathers and citations, Ancient Library, prayer, Secret Place, School of Sonship, timeline and five Sacred Spaces. | Source fidelity, private progress, library and Sacred Spaces regressions. |
| Personal and ministry | Account-scoped journal, bookmarks and progress, Community, Teachings, Shop, Invite and Membership. | Journal and account isolation, route integrity and ministry link regressions. |

## Owner-only native test

Keep existing installations and their app data. For an authorized standalone iOS development build, use a trusted Mac and registered device with the owner's signing access. The app declares bundle identifier `com.patristicmystic.app` and Expo Audio background playback. Signing and a native binary remain unverified. Install the source-only native candidate, then import the approved EPUB, TVT and prepared ZIP directly from Files on each device if needed. Existing imports in another host such as Expo Go remain in that host. Do not point the native app at a private Metro bundle or use a tunnel to transfer media.

Test with the real 35-track inventory on iPhone and iPad: cold-launch offline, play and pause, seek while playing and paused, restore chapter and offset after relaunch, speed, sleep expiry, chapter advance with the screen locked, remote transport, lock-screen cover, calls and Bluetooth or headphone changes. Repeat with Auto-next off and with a missing recording in a disposable test installation. Keep the owner's current installation intact.

For eventual authorized distribution, keep the local install independent of app updates. Use authenticated entitlements and short-lived media URLs backed by private storage, a signed edition manifest with per-track hashes and lengths, resumable staged downloads, and atomic activation after integrity validation. Preserve the prior installed set until replacement completes. Distribution, backend activation and signing remain approval gates.

## Next pass

Review global design, homepage hierarchy, gesture priority and Sanctuary navigation with a recoverable checkpoint. Compare the foundation on iPhone and iPad before major visual adoption. Native playback, rendered visual quality, and the complete owner experience remain separate acceptance gates.

## Verification

- The private archive comparison confirmed CRCs for both archives, 46 original entries, 35 prepared and installed byte matches, the correct manuscript ordering and no missing core sections. The title page is the only unrecorded section. Existing narration samples and full-length comparison results remain evidence for review only.
- All 36 manuscript sections matched the original EPUB body tokens, including all 19 chapters. The standalone installed EPUB and generated cover match the original EPUB and its embedded JPEG byte for byte. The manuscript JSON embeds a different JPEG and remains unchanged.
- The installed TVT text and annotation outputs exactly matched the original private source. TypeScript and 347 source regressions passed. The dependency audit reported three moderate transitive entries and zero high or critical entries. No dependency or release gate was changed.
