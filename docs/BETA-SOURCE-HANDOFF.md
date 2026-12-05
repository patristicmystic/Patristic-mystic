# Patristic Mystic — beta source handoff

Canonical development branch: feature/door-launch. This is the advanced branch, preserving the original immutable antique-gold door, installed icon, account management, privacy, study room, podcast, and teaching player. Main is an older, simpler parallel branch; do not overwrite or merge until release acceptance.

## Current code changes
- The daily Scripture is read from the installed English reference corpus (KJV NT / Brenton LXX OT), with a daily rotation and exact in-app verse navigation. NASB remains online and clearly attributed; no full NASB text is redistributed. KJV is a separately labeled reference edition, not a replacement or relabeling of NASB. Scripture focus includes the selected verse, chapter, and an optional NASB link.
- Offline Fathers research displays English alongside original Greek, ranks relevant installed Christian works, distinguishes selected and other authors, and deep-links to exact app reading pages. Live AI remains separate, consent-gated and server-dependent.
- Canonical Hour selections include the three traditional Psalms of each Little Hour (LXX numbering); Vespers remains a selection, not a complete office. Source links are to the OCA prayer book and Hapgood.
- Device text-to-speech for Scripture, ancient texts, prayer selections, and research replies. Uses system voice synthesis (not an actor or an authentic historical voice), with stop on leaving the screen or app background. On iOS silent mode may suppress speech.
- Refined navigation sizing and door animation, preserving locked artwork.
- Source snapshot and iOS JS export are part of CI. The simulator build profile is not a standalone distribution.

## Run from the source
Install Node 22.13 or newer and run npm ci. Copy .env.example to .env and configure only public Supabase settings in the app. Never put the server API key in the app. Run npm run typecheck and npm run test:server. Start via npx expo start. Review docs/RELEASE-ACCEPTANCE.md before publishing.

## Not a released build
Native device UI, audio quality and playback, launch and gestures, authentication isolation, cloud journal behavior, backend deployment and live AI billing must be tested. Full licensed NASB integration, authorized TVT text, photorealistic Temple reconstruction and production App Store delivery remain outstanding. The branch must not be promoted until the documented acceptance gates are complete.
