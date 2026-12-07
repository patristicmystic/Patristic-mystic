# Audiobook reconciliation checkpoint · December 7, 2026

Branch `feature/navigation-security-candidate`, starting checkpoint `88f1f6b`. Read the December 7 device checkpoint and completion charter for earlier physical-device results and release gates.

## Recovered private inputs and verification

- The prepared archive and the original archive are both present in the Codespace. ZIP CRC checks passed for all 35 prepared and all 46 original MP3 entries. The 35 working copies in the private audio directory are byte-identical to the prepared archive.
- 32 prepared files match 32 originals byte for byte. For the remaining three, the full ordered FFprobe SHA-256 sequence of audio packets exactly matches the concatenated packet sequences from original tracks 31–33 (section 13, 45,665 packets), 34–39 (section 14, 65,346 packets), and 40–44 (section 15, 19,930 packets). This accounts for all 46 originals. No recordings were changed or re-encoded.
- Searched the workspace, home and temporary folders for the complete JSON and EPUB, including alternate JSON names and ZIP members. Inspected relevant Metro cache matches. The generated book placeholder contains `null`. The prior approved cover and manuscript could not be recovered from these inputs.
- The private, owner-readable inventory report is at `private-book-audio/archive-audit.json`. The report lists byte matches and the three composites separately from the packet comparison above. No private content appears in the tracked checkpoint.
- `python3 scripts/audit-audiobook-archive.py --inventory-only` runs the partial audit without the book. The default command still fails when 36-section comparison is unavailable. It reads the preferred source JSON directly, accepts `--manuscript` for an alternate copy, and reports missing core and unmatched section IDs when the book is available.

## Runtime changes and acceptance

- An older imported copy with the same edition and exact section text can use the corresponding reviewed bundled recording after an app update. Different text or editions cannot use that bundled recording. Existing local recordings retain precedence and position keys.
- Book playback speed and the opt-in Lock Screen listening switch now carry across tracks in the open reader. In-app Play can resume after a remote pause without an extra tap to release narration ownership. The Expo native background configuration was already enabled.
- The earlier iPhone Expo Go checks passed speed, same-position relaunch, foreground auto-next and in-session airplane-mode playback. Scrubbing worked with a reported visual hitch. The earlier screen-lock test failed. This pass does not establish native-device continuity or background cross-chapter advancement. The player still advances automatically only in the foreground.

## Resume from here

Restore the approved `Patristic_Mystic_Complete_Book.json` privately or recover it from the original EPUB. The repository now ignores EPUB files. Once restored, run `npm run book:install -- --require-book`, `npm run book:audit`, and `python3 scripts/audit-audiobook-archive.py`. Compare the embedded cover to the approved artwork and review the spoken content against all 36 sections, including the three composites. Record only verified coverage and rights. The existing bundle path includes reviewed audio and manuscript at install time. The release gate still requires complete reviewed coverage or explicitly documented non-core omissions, and a packaged offline test is outstanding.

On an authorized native iPhone/iPad candidate, verify cold launch offline, screen lock, remote pause/resume, interruptions, cross-track playback, scrubber smoothness, saved position and playback speed. No build, upload, publication, merge or submission was initiated.

## Automated verification

- Local TypeScript and all 324 regression tests passed. The branch's observed remote run 47843552037 failed on an obsolete assertion expecting automatic device narration. The working-tree test now checks explicit fallback. That failure is superseded by the successful candidate run below.
- Expo Audio config introspection produced iOS `UIBackgroundModes` with `audio` and the Android media playback foreground service. The check evaluated the configured plugin without generating a build or launching a device.
- The production dependency gate found no high or critical advisories. It reported three moderate findings in Expo's transitive fingerprint/minimatch dependency chain. No dependency changes were applied.
- A synthetic 36-section comparison passed. The private book install still fails at the missing source. That remains the blocker for the real manuscript audit and final packaging.

## Private manuscript intake

- The existing authenticated Codespace has a Git-ignored `private-manuscript/` folder with owner-only directory permissions. Use the browser editor's Files Explorer to upload `Patristic_Mystic_Complete_Book(5).json` directly to this folder. No upload server or forwarded port is required.
- On iPad, open the existing Codespace in Safari while signed into GitHub. Switch to Request Desktop Website if needed. In the editor's Files Explorer, touch and hold or secondary-click `private-manuscript`, select Upload, and select the JSON from Files or iCloud Drive. Wait for it to appear in the folder. Leave the original filename and tell the developer the upload is complete.
- Once present, verify the file is ignored and validate it before changing the canonical input. Install and audit using the explicit file path. After confirming the approved edition, retain the uploaded original and place a validated copy at the canonical ignored root path for the default release checks. Continue with artwork, spoken-text and coverage review.


## Reviewed branch result

- Runtime commit `a442020d772ee58909c433732f6681cf3ca594ca` was pushed to `feature/navigation-security-candidate`. GitHub Actions [run 47858654195](https://github.com/patristicmystic/Patristic-mystic/actions/runs/47858654195) passed the private-path guard, typecheck, all 324 regressions, navigation behavior, iOS JavaScript and asset export, and the high/critical dependency gate. Local typecheck and all 324 regressions also passed.
- The staged file allowlist, tracked-path guard and added-line credential-pattern scan passed. The intake directory is ignored and owner-only. The requested iPad JSON has not arrived.
- Confirmed archive reconciliation remains 35 prepared tracks and 46 originals. The complete 36-section manuscript audit and native lock-screen behavior remain open. No assets were regenerated, distributed or submitted.
