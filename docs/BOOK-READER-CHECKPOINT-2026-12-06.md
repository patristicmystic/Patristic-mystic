# Premium book reader checkpoint — December 6, 2026

Candidate only: feature/navigation-security-candidate. Previous verified commit 36e89f7, successful workflow 47681081978. Preserve feature/door-launch and main.

## Author edition
Owner supplied 1_PAPERBACK_Interior(3).pdf (294 pages), 2_PAPERBACK_Cover_Wrap_STANDARD_COLOR(1).pdf, and 3_EBOOK_Manuscript(1).epub. Private import Patristic_Mystic_Complete_Book.json prepared and checked locally: format pm-audiobook-v1, edition 2026 EPUB · 434688be889f, 888827 bytes, 36 sections, all 19 chapter IDs, 29 narration IDs, 346295 text characters, embedded JPEG cover. Below 1.5 MB limit. This structural check does not constitute a full textual or quotation audit. No author content committed; package must be installed privately from Files. No new recordings generated.

## Changes
- 5e7d343: installed shelf now offers book-only replacement with explicit approval, exact staged read-back verification and recovery copy. Replacement failure does not deliberately use the old AsyncStorage fallback. Existing edition remains active on failure. Remount reader on successful import. Account-specific paper, sepia, night or app-default reading-page colors and approximate manuscript progress by text position; no change to global theme or gesture handlers.
- 43b448f: provider startup restores combined library first, then a valid newer standalone manuscript (primary before recovery) without replacing TVT. File modification time determines precedence across import types.
- f0026af: three source-wiring regression tests for replacement, startup precedence and reader themes. They do not prove device storage behavior.
- At time of checkpoint, workflows 47682498107 and 47682521410 were in progress. Latest test-bearing commit still requires completed CI.

## Device acceptance
After exact-head CI passes, test first install and replacement with actual file, cancellation, malformed package, interrupted write, force-close and reopen, combined library TVT retained, same/new edition reading resume, separate account theme preferences, cover artwork, font size, all page themes, search, page and tab swipes. Test iPad portrait/landscape and iPhone. Verify old audiobook progress does not incorrectly carry across changed manuscript text before claiming edition-safe audio resume.

Remaining: actual installation, native PDF print reader, rich EPUB layout and illustrations, full-screen page rendering, real recorded narration and synchronization, content audit, account/journal fixes, physical performance and security tests. Do not publish, initiate paid builds, submit to stores, merge to main, upload private manuscript to GitHub or make live backend changes. Verify digital distribution rights before public release.
