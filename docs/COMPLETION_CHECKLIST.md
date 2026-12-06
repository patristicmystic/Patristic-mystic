# Patristic Mystic — completion checklist

Private development only. No App Store or Google Play submission without explicit approval.
Do not commit unpublished TVT, manuscript or private recordings. Book/TVT device installation is deferred by the author, not marked complete.
A code change is not a device test. Check off each item only after its acceptance criteria are met.

| Priority | Workstream | Acceptance criteria | Status |
|---|---|---|---|
| 1 | Listening | One active audio source; pause/resume; saved positions; quality voice selection; intelligible pronunciation; verify recorded audio | Playback coordination and voice ranking: CI passed (47596364303); device/studio checks pending |
| 2 | Navigation/layout | Left-edge back in readers and modals; safe areas; large text; keyboard; no clipping on small iPhone and iPad | Adaptive tab bar and Bible panel back gestures committed; cumulative CI and device checks pending |
| 3 | Fathers | New answers start at top; relevant Scripture; distinguish selected author's writings from related authors; accurate citations; offline and optional live AI | Code refinements; device and editorial review needed |
| 4 | Journey | Offline completion survives relaunch; sync after reconnect; account isolation | Automated tests exist; device test needed |
| 5 | Sacred Spaces | Clear models, responsive rotation/zoom, visible landmarks, history and typology distinguished; realistic assets with attribution | In progress; current models illustrative |
| 6 | Prayer | Modern-English offline morning prayers, traditional option, sources and permission audit; narration | Adaptation exists; official OCA wording not licensed/verified |
| 7 | Visual polish | Consistent gold/ivory and dark themes; readable type; smooth door arrival/opening; no obstructive overlays | Device review needed |
| 8 | Shop/teachings | Correct store links and product presentation; working video and playback; no broken links | Device review needed |
| 9 | Security/performance | Dependency audit; auth, recovery and account deletion; private preview only; error handling | Review needed |
| 10 | Complete book and TVT | All 36 manuscript sections and cover; 27 books/260 chapters/7953 verses; offline reader and narration | Deferred: device import not confirmed |
| 11 | Release QA | iPhone/iPad/Android tests; airplane mode; accessibility; author approval | Not started |

## Test record
- Record commit, platform, device, test and result.
- Automated typechecking and bundle builds do not prove physical-device behavior.
- Studio recordings and photorealistic environments require separate asset production; do not label device speech or illustrative models as those deliverables.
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
