# Fish-specific methods, tackle and assembly

2026-12-12. Lewis requested fish-by-fish techniques, equipment lists and setup instructions based on reliable professional fishing material, with illustrations where useful. The species sheet now puts the guide ahead of geographic/report evidence, with method selection, preparation checkboxes, setup diagrams and source links. Existing catches, points, boat speed, return plans and account protection retain their storage and behavior.

## Editorial scope

`data/fishing-guides-v13.json` is the manually reviewed catalogue. It covers all141 registered IDs. The primary method has79 direct species/explicit same-species growth-stage references,54 clearly labelled related-method references, and8 entries that prioritize identification, handling or current restrictions without recommending a dedicated rig. A related guide is not an unsupported claim that a nearby species shares the same exact line, hook or weight. Generic/local names such as ミーバイ, ガーラ and フエフキ類 retain that distinction.

There are21 method profiles and17 original vector diagrams:16 tackle schematics and one identification/method confirmation flow. Deep/shallow or shore/boat methods can share a connection structure while explicitly retaining different gear requirements. Texas and jighead rigs are separate, as are squid-metal and plastic-jig branch rigs. Diagram dimensions are schematic. The actual rig order is also described in text, and diagrams enlarge in the existing image viewer.

Every cited source has a publisher, direct URL, checked date, scope and SHA256 of the retrieved Reader text. The107 referenced URLs are recorded with each article; this is not a count of107 independently verified local catch locations. Main sources are Honda釣り倶楽部, Shimano, DAIWA, DUEL, Yamaha's 小野信昭 boat column, つり人, TSURINEWS's 山下洋太 report, Yamaria釣り百科, local fishing specialists and the official agencies for the specific restrictions/handling notes. Their authors did not supervise or endorse SFF. Publisher images and full articles are not copied. Existing licensed fish photographs stay separate from the original tackle diagrams.

Numerical equipment examples remain attached to the article's method, location and conditions. Avoid universal weight/depth rules, guessed hook dimensions, inferred fishing permission or catch guarantees. The novice Shimano tie-in explains why the base head weight and lighter/heavier alternatives depend on the boat/conditions. The FG connection has a nearby link to the manufacturer's illustrated instructions.

## Rejected evidence and limits

- Honda's アカヤガラ page includes a metal-jig unit written as100–200号. That anomalous number is not imported or silently changed to grams.
- Additional exact-name screening tried43 Yamaria candidates. Only the exact-name オジサン and コブシメ articles were adopted. ギンメダイ returned a キンメダイ article and was excluded; remaining missing articles did not become successful references. A missing page does not prove no valid fishing technique exists.
- Rare incidental-catch entries with insufficient dedicated evidence show related structure and its actual source scope. The system does not fabricate an expert specification to fill every cell.
- クロマグロ links to current Fisheries Agency notices rather than treating an old technique page as permission. Fugu handling follows the MHLW notice and never declares a pictured fish safe to prepare or eat.
- A shore article is not proof that a rental boat can fish the same point. No public catch GPS, seasons, marina permissions or private fishing records are inferred from these guides.

## Implementation and maintenance

Current runtime files are `app-v13.js`, `styles-v13.css` and `fishing-guide-v13.js`; the unchanged v12 trip/feed modules retain their existing behavior. HTML, worker shell and the static/owner builder use the same release filenames. `scripts/draw_rigs_v13.py` generates original SVGs. After editing reviewed data, run `python3 scripts/build_guide_search.py`; only directly supported method titles enter this small synchronous index. Reference-only species cannot become precise-method search recommendations accidentally.

The worker preloads the catalogue and every diagram, validates the new catalogue on install, and refuses HTTP200 login HTML/error JSON in place of a healthy saved guide. The reading UI reports a failed load and supports retry. Delayed responses cannot overwrite a more recently selected fish. Preparation checkboxes are temporary UI state and do not write private storage. The end-of-guide close action restores the fish catalogue and focus.

## Verification

Two local review/check rounds completed, including correction of a missing script include during integration, exact-species source review, illustration zoom/close usability, synchronous method search and invalid-guide cache protection. Isolated browser contexts only; no synthetic points/catches are added to the owner's browser.

- 61 Python regression tests.
- 91 Node tests, including catalogue/source/diagram coverage, direct-only search and invalid HTTP200 guide cache preservation.
- 24 new guide browser groups across Chromium and WebKit, rendering every catalogue entry and every method, method search, preparation checks, image enlargement, disclosure boundaries, failed-load retry, late responses, escaping, narrow/landscape/large-type reading and close/focus behavior.
- 8 installed-v12→v13 upgrade/offline/recovery groups across both engines. Existing synthetic records and speed survive; cleared reminders do not return; guides and SVGs decode and enlarge offline.
- 27 existing map, photo, filter, record import/export, GPS-fixture and accessibility interaction groups.
- 8 guide accessibility screens: zero WCAG A/AA violations.

WebKit cancellation diagnostics from rapid test reloads were traced to unfinished background offline-pack fetches. The final guide harness waits for pending network activity before a reload rather than misclassifying those cancellations as guide failures. An early SVG self-containment assertion incorrectly matched the standard xmlns namespace URL; the corrected check rejects script/external-image/href dependencies while allowing that namespace. Physical iPhone operation is distinct from these browser checks.

Protected production is Ready as dpl_GUPCds3xjFpcYDYDy5MmYRJ49VRx. The actual owner browser verified guide reading and image enlargement;21served asset hashes match the release and3private record stores are unchanged. See QA-v13.md for the production receipt and authentication checks.
