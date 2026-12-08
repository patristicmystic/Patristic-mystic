# Master production revision · Pass 5

The active branch started clean and synchronized at `dd4913f`. Local recovery ref `recovery/master-pass-5-baseline` preserves Passes 1–4.

## Sacred Spaces

| Environment | Changes in the first-person study |
| --- | --- |
| Garden of Eden | The riverbank has reeds, shallow-water glints, contact shadows and a clearer distinction between the path, grass and water. The tree forms use fewer facets to bound the rendering work. The scene remains a symbolic landscape inspired by Genesis. |
| Tabernacle | Woven surfaces and a more distinct floor treatment improve the view along the aisle. Local light and contact shadows help the furnishings read separately. The veil stays closed; the seven-branched lampstand and two groups of six loaves are preserved. |
| Solomon’s Temple | Gilt seams, floor sheen and differentiated light mark the wood-and-gold interpretation. Ten lampstands and ten tables remain in the model. The inner doors stay closed. |
| Herodian Second Temple | Staggered stone courses, stronger floor joints and the textile veil distinguish it from Solomon’s Temple. The closed inner veil and restricted camera path remain. No Ark appears in the Herodian scene. |
| Orthodox sanctuary | Vault ribs, nave base trim, stone joints and subdued shadows make the approach to the iconostasis clearer. The nave remains representative and the Royal Doors stay closed. Existing credited photographs and panoramas remain accessible. |

The first-person camera eases between bounded positions and stops scheduling frames at rest. Reduce Motion keeps viewpoint changes immediate. Coarse frustum rejection skips geometry outside the view before projecting its vertices. The overview batches drag updates to one per animation frame. The viewer uses procedural color and gradients and precomputed contact shading, within the existing Canvas painter’s algorithm. It remains an educational reconstruction.

Guided viewpoints retain their distinct roles from the complete study-station list. Each mapped viewpoint can play opt-in device narration using its existing historical and theological text. The explicit station study action returns to the matching notes and citations, and uses the existing account-scoped station position. Retrying the viewer restores the selected guided viewpoint. Photograph, panorama, floor plan, study progress, and existing source links remain available.

## Higher-fidelity path

Pilot a single historically reviewed, rights-cleared environment in a native RealityKit view using a locally bundled USDZ. Author the mesh and physically based materials offline, including color, normal and roughness textures, baked ambient occlusion and mobile levels of detail. Reuse the current station identifiers and preserve navigation bounds and historical access restrictions. Assess frame time and memory on supported iPhone and iPad hardware before expanding beyond the pilot. Keep the existing photographs and illustrative viewer as fallbacks. Use glTF with GPU-compressed KTX2 textures if a cross-platform asset pipeline is needed. No renderer dependency or external asset purchase was made in this pass. [Apple RealityKit material documentation](https://developer.apple.com/documentation/realitykit/applying-realistic-material-and-lighting-effects-to-entities) · [Khronos glTF and KTX documentation](https://www.khronos.org/gltf/)

## Device acceptance

Check all five scenes on iPhone and iPad in portrait, landscape and Split View. Compare drag, walking controls, zoom, stop-to-stop movement and Reduce Motion. Confirm each viewpoint’s spoken content, return to the correct station, primary-source links, and saved location after reopening. Test WebView restart recovery, offline study and the credited-image fallback. Measure frame time and peak memory on older supported hardware. Artwork, geometry and device performance remain subject to owner acceptance.

The audiobook, EPUB, exact cover, TVT and previous application passes remain outside the change set. Pass 6 covers consolidated device, privacy, security and release readiness.

## Verification

TypeScript, all 353 regressions, the staged diff check and tracked private-path guard passed. The five-scene harness exercised finite drawing, camera movement, frame settling, Reduce Motion and viewpoint routing. All five scene stills were rasterized off-device from captured Canvas draw commands and visually inspected. The npm audit reported three existing moderate entries and no high or critical findings.

The isolated iOS and Android Hermes and asset exports passed with empty private content placeholders. Drawing-command snapshots and exports do not measure device frame time, memory, touch response or narration behavior.
