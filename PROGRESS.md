# Project continuation

## Intended app

An iPhone PWA for fishing trips from Seabornia Marina, with month-selectable planning:

- Month/year filters, 47 fish and squid entries, searchable catalogue and reference photos.
- Ten approximate area markers, marina distances, squid information and clearly identified source reports.
- Latest published catches refreshed by a scheduled collector.
- GPS, saved waypoints, personal catch logs, optional compressed photos, JSON backup/import and CSV export.
- GEBCO bathymetric imagery, explanatory seabed layers, and readable numbered map markers.

Personal records stay in the device browser. Public-source catch data is stored in the repository. This is not a marine navigation chart.

## 2026-10-22 setup

- Recovered the original v4 ZIP and full original conversation. Private conversation exports and unmodified source archive are kept outside this public repository in Lewis's canonical vault.
- GitHub connector access verified. Lewis explicitly approved changing this repository to public to use GitHub Pages.
- Imported v4 source, installed isolated local Python dependencies, enabled Pages, and configured six-hour collection/deployment.
- Fixed cached-photo manifest initialization, stale app-shell caching, timestamped offline JSON caching, unrelated-cache deletion, catch parsing of multiple species and separate quantities, stable automatic record IDs, and duplicate source/date/fish rows.
- Added regression tests and an allowlist-based static-site packaging script.
- First GitHub Actions run `39667307643` completed successfully and published the HTTPS app. Hosted catch collection succeeded from all five sources, with 107 retained records.
- Production checks passed for the mobile layout, month filter, service worker activation, offline app reload and offline catch JSON under a new timestamp. Local waypoint and catch-log persistence passed after reload; synthetic QA records were removed.
- All 47 catalogue entries have decoded, attributed local reference images. Commons HTML and canonical asset URLs handle API rate limits. Visual review replaced a squid food photo and a related-species fish photo using reviewed CC BY iNaturalist references, selected a live-animal spear-squid image, and replaced the remaining four fish illustrations with licensed whole-fish photographs.
- Ten focused regression tests cover parsing, source license metadata, and offline caching. GEBCO returned a valid 1050×950 JPEG.
- Final deployment `39668842547` succeeded for source commit `58cd2ec`; published manifest and browser audit both confirm 47/47 images, with no missing images or browser errors. Workflow state is active. Physical iPhone Home Screen installation and on-device GPS permission remain user actions.

## Local development

```sh
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python -m unittest discover -s tests -v
node --test tests/test_service_worker.cjs
python3 -m http.server 8765 --bind 127.0.0.1
```

Production URL: https://lewis-337.github.io/seabornia-fish-finder/

## 2026-10-22 iPhone UI/UX redesign

- Lewis approved the researched calm outdoor design with map/control priority and explicitly requested implementation and publication.
- Replaced the crowded map toolbar with area/layer panels, larger fixed-screen-size numbered markers, GPS/zoom controls, responsive camera fitting and collapsible area sheets that keep selected points visible.
- Added shared/testable camera and pointer handling: anchored two-finger zoom/pan, single-finger pan, double-tap, wheel and button controls, cancellation/finger transitions, and no accidental activation after gestures. Photographs use the same controller in a full-screen viewer.
- Added temporary point confirmation and accessible in-app save/delete/import flows. Improved GPS errors and save-after-acquisition; preserve unsaved forms, searches and scroll across tabs. Storage failures retain drafts and records; partial import rollback is tested.
- Fixed area catch links, dynamic seasonal filtering, mobile group filtering and remembered period. Recent/monthly report modes are explicit; collection timestamps display in Japanese local time.
- Separated behavior/styles into app.js/styles.css/map-gestures.js, retaining public data formats and all three existing personal-data keys. The v5.0 worker precaches the new modules, data and all 47 licensed reference images and marks offline JSON responses explicitly. Packaging excludes scripts/tests/private material.
- Found and repaired two visual defects during testing: expanded sheets could obscure selected markers after tab changes, and GEBCO's SVG hidden attribute could prevent successfully loaded imagery from appearing. GEBCO now retries and falls back gracefully.
- Local verification: 7 Python +15 Node tests,27 Chromium/WebKit browser scenarios,18 failure/worker-upgrade scenarios passed. Automated WCAG A/AA scans found no violations on five main screens. Verified320–430px,landscape,tablet/desktop,200% text,photo credits/decoding,JSON/CSV,persistence,quota errors and GPS emulation. Chromium native two-touch tests cover map and photo zoom.
- Existing v4 worker/data upgrade passed in both engines. Chromium browser-offline reload passed. WebKit's network-offline navigation hit an engine internal error; an unreachable-origin reload passed instead. Physical iPhone Safari/Home Screen/GPS/VoiceOver/safe-area/keyboard checks are still required.
- Detailed checklist and repeatable commands: QA.md. Deployment verification is recorded there after publication.

- Production release complete: source296bdef, successful Pages run39699440275 and collector data commit9da7e0d. All27 core scenarios also passed on the actual HTTPS app in Chromium/WebKit. Production cache is seabornia-v5.0 with all47 photos and the three new modules/styles. Only physical iPhone acceptance remains; see QA.md.


## 2026-10-22 travel time, tides and conditions (v6)

- Implemented the approved plan: initially unset cruising speed, five-minute straight-line ETA and optional JST arrival across midnight; area/list/private-point estimates; independent trip date/hour; sea conditions tab with weather, marine waves, daylight, Oil/Aburatsubo tide predictions, interactive curve, official warnings and foreground-only return countdown/reminder.
- Public reports retain unknown catch time and use day-level Oil reference only. Conditions comparison separates public/private samples, fish/date filters and source/record links, without summing inconsistent quantities or claiming success rates. Optional personal time can capture available predicted tide and recent regional forecasts with provenance; missing history stays unknown.
- Preserved all three existing data keys; optional fields and backup v5 retain v4 import. Third-write settings import failure rolls back both records and preferences. Private coordinates are only compared locally against public locations.
- Added standard-library collector, normalized public conditions/tides JSON, hourly conditions Actions workflow, and six-hour catch workflow integration. Verified11 public locations and63 tide dates; failed updates retain last successful values/timestamps, with delayed/expired/missing UI states.
- Date/time controls own mobile rows with bounded native inputs, wrapping labels and16px minimum text. WebKit and Chromium screenshots inspected at320–430px, landscape,200% text. No actual iPhone keyboard/native picker/VoiceOver certification is implied.
- Found an installed-v5 upgrade race: its worker could pair new HTML with cached old JS and recreate a retired cache during activation. Release files are now app-v6.js/styles-v6.css, and the v6 worker reads only its own cache. Actual v4 and v5 worker upgrades and offline/unreachable-origin reopening pass with records/favourites intact.
- Local verification:10 Python +26 Node tests;27 core +26 conditions +24 failure/upgrade browser scenarios passed across Chromium/WebKit. Automated WCAG A/AA scan: no violations on five screens. Source remains in this repository; private receipts/screenshots are filed in the vault. Live verification is added below after publishing.

- Production UI source d89a338 passed Pages run39713073895; collector hardening69fff7a/c72f6de passed run39713251683. All53 core/conditions scenarios passed on the live URL in Chromium/WebKit. Live worker is seabornia-v6.0 with47 cached photos, new modules/JSON, offline conditions and a legacy personal record verified. A queued hourly refresh initially conflicted on generated JSON because checkout used the event SHA;8d318db makes both workflows check out current main after the shared lock. Standalone hourly verification follows.

- Final queue fix8d318db passed full Pages run39713502322. Standalone hourly collection/deployment39713599922 also succeeded after starting from current main; its data commit is bea8a59. Final live smoke confirms11 locations,22 successful forecast parts,63 tide dates, Oil station14/16 and no runtime errors (retrieval11:51 JST). Release is complete; only physical iPhone acceptance remains.


## 2026-10-22 depth and fish-area discovery (v7)

- Lewis approved named-area map filtering, a boat-and-compass icon and sourced area research, then requested implementation. Numerical GEBCO2026 reference cells collected for all10 public markers; sample/release/source/time and raw elevation preserved. Never substitute general fish habitat depth or claim these are soundings/whole-area depth ranges.
- Shared association resolver supports fish detail area lists and reverse catalogue filtering. Reviewed all47 entries;30 now have one or more area associations,17 remain海域未確認. Individual source evidence distinguishes reports, guides and unknown trip dates. No port-to-catch-location inference. See FISH-AREA-AUDIT.md.
- Map picker temporarily previews a named area with explicit confirm/cancel; restores the previous map/sheet/filters and keeps draft records. Photos and gesture module retained. Flowing map bottom actions, text-responsive toolbar, measured sheet limits and landscape layout repair enlarged-text collisions. Native date/time inner clipping at320px/200% repaired, with full-width mobile rows and keyboard-sized checks.
- New vector boat/compass icon plus180/192/512,32px favicon and separate safe-zone maskable512; Apple-touch icon/manifest/header updated. Release-versioned app-v7.js/styles-v7.css and SW7.0 prevent old-worker asset mixing. Storage keys and v5/v4 backups unchanged.
- Local unit/browser/worker checks and publication receipts are maintained in QA-v7.md. User-reported v6 Safari/Home Screen date/time/keyboard and map/photo pinch baseline passed; post-v7 physical acceptance/model/iOS remain separate pending steps. Source remains in the original repo.

- v7 live: sourcec20b09c, successful Pages39766332886.45 unit tests,104 local grouped browser scenarios and76 repeated live scenarios passed;8 automated accessibility states have zero WCAG A/AA violations. Both live workers cache47 photos/new assets/10 depth samples, and Chromium live offline reopening passes. Full expected/actual table: QA-v7.md. Physical post-v7 Safari/Home Screen picker/keyboard/pinch checks have been requested from Lewis; model/iOS/results not supplied yet.

- Compatibility steering: Lewis reports iPhone13Pro/iOS26.6.1 and wants other models/iOS supported. Required browser API audit establishes iOS15.5+ as the target; responsive viewport tests are model-independent. README/QA distinguish this target from unperformed older-iOS/device tests. No runtime change was needed; physical post-v7 pass/fail still awaits Lewis. Documentation Pages39766748876 succeeded; current public data bed85c9.

## 2026-10-23: Kanto and Okinawa v8

Implemented marina discovery and isolated local workspaces. 34 directory entries audited: 19 fishing-use sources, 6 uncertain, 9 excluded. One remembered map per base; last-used startup; automatic all-base offline saving; source-backed fish/month/method discovery; independent ETA/conditions/tides and foreground reminder; backup v6 with v4/v5 compatibility. Original local keys remain Seabornia-only, other records are isolated from old app tabs. See MARINA-AUDIT.md and QA-v8.md for evidence and verification.

Local tests pass. Public catch-detail availability remains incomplete; physical iPhone checks are pending. Publication/live receipt follows.

- v8 source d569767/data efaca55 published successfully through Pages39929936145. Live core27, marina11 and WebKit6 smoke checks passed. A follow-up v8.1 clears conflicting saved group/area/season filters when choosing an explicit fish; two real-browser regressions and installed-v8→v8.1 upgrades pass. Distinct app filename/worker prevent stale asset mixing. Historical weather test clock now uses a labelled deterministic fixture. Final v8.1 deployment receipt follows.

- v8.1 source b0ecf44 published successfully via Pages39931356254. Live visual review found WebKit's native menulist forced closed selects down to23px. v8.2 normalizes the closed control to48px while retaining native picker semantics. Regional markers now measure CSS pixels for48px hit targets, cluster zoom and reset; all22 marina checks,18 layout/discovery checks and10 accessibility states pass locally. Distinct styles/discovery-module filenames and worker8.2 protect installed clients. Final publication receipt follows.

- v8.2 source0cca6c8 published successfully through Pages39933125613. Live core27, Chromium marina11, conditions26 (fixed-date fixture), WebKit9 and explicit-fish-filter2 checks passed. v8.3 adds evidence ordering/provenance and matching-ground depth/ETA previews, with19 Python,46 JavaScript,22 marina and10 accessibility-state checks passing locally. Distinct module filenames and worker8.3 protect installed clients. Final upgrade/publication receipts follow.

- Final v8.3 source20f4ba6/data10d3a00 published successfully via Pages39935507298.19 Python+46 JavaScript,22 marina,24 installed upgrade/offline,5 multi-touch and10 automated accessibility screens pass locally. Final live11 Chromium marina+9 WebKit+2 explicit-fish-filter checks pass;10 live accessibility screens have no violations. Current40 forecast points/80 provider parts and Okinawa都屋/泡瀬 stations verified.100 public offline assets cached, never-visited-base offline reopening passes. Full receipt and physical-device pending checklist are in QA-v8.md. Implementation/publication complete; follow-up is actual iPhone Safari/Home Screen and older-iOS/device acceptance, plus unavailable upstream catch articles.

## 2026-10-23: v9 source-rich content, photos and top navigation

Re-read all34 directory entries;25 researched profiles,24 selectable (20 fishing-use sources/4 uncertain/10 excluded). Closed/suspended entries are omitted from all visible discovery lists; Oil-tsubo Keikyu is excluded for no currently listed club boats, without claiming business closure. Added63 reviewed fish-evidence facts, unique access/hours/parking/preparation and tackle/depth context, plus four named broad map grounds with separate GEBCO cells. Repaired Kachidoki/YBM source URLs; direct-source outages are labelled. See MARINA-CONTENT-AUDIT.md.

All57 fish entries have real attributed photos:7 new regional photos, labelled group examples/adult growth-stage references, correctedカマス and OpenCage credit.54 deduplicated current image assets; old URLs retained for upgrades. See PHOTO-AUDIT-v9.md. Mobile reading screens now use document scrolling with sticky header/base context; app-header and dialog ↑ controls return to top while preserving filters/drafts and independent tab/base positions. Actual iOS system-status-bar interaction still requires physical-device checks.

23 Python+47 JS tests;27 core,26 conditions,18 discovery/layout,22 marina,46 resilience/upgrades,5 native touch and12 new content/root-scroll browser cases pass.10 automated accessibility states clear. Publication/live receipt follows; full checklist QA-v9.md. Source stays in the original repo; private records/storage/backupv6 unchanged.

- v9 source51fafb6/dataa4d579a published successfully via scheduled Pages39947555927; identical queued push cancelled to avoid redundant collection.59 final live grouped checks and10 automated accessibility screens pass. All24 marina profiles open in both engines;57/57 photos,97 offline assets, source metadata and release-asset byte match verified. Full receipt QA-v9.md. Implementation/publication complete; remaining follow-up is physical iPhone status-bar/picker/keyboard/pinch/GPS/VoiceOver acceptance and unavailable upstream sources.

## 2026-10-24: v10 in progress
Approved fuller24-marina research (last24months plus older seasonal references), locally bundled Leaflet1.9.4/GSI standard-pale-aerial layers, independent overlays and camera compatibility. Initial27 browser cases pass. Source-specific parsers/backfill and24 research receipts prepared;fish-name/photo review, full regression and release remain. Published app is still v9.


## v10 local review complete, 2026-10-24
- Implemented the approved no-billing GSI standard/pale/aerial/offline backgrounds with Leaflet1.9.4; SVG/Leaflet share the existing gesture camera. Independent overlays/GEBCO opacity, metric scale, geographic camera persistence and v9 view migration retain workspaces and records. Fixed selected-label/sheet clearance and enlarged landscape footer layout; failed new viewport tiles now trigger fallback despite previous successful buffered tiles.
-24 marina research receipts,191 source URLs,104 reviewed guide facts and10,039 distinct public fish-report rows including retained Seabornia history. Source-specific parsers/refresh adapters preserve archived successes and source classes. Unknown species remain a review queue. New practical grounds: 大磯沖,真鶴沖, and sourced shared亀城根 access from芦名; missing exact locations stay unknown.
-141/141 catalogue photos decode,84 additions visually reviewed and unrelated/illustrative images replaced. Three reviewed CC BY-NC4.0 entries are explicitly marked for the approved personal/non-commercial app scope. No synthetic identification images.
-36 Python,53 JavaScript,144 grouped browser scenarios and10 zero-violation accessibility states pass locally. Both engines cover 320–430px/landscape/200%/keyboard-sized fields, layers, sources, offline, backups and installed-v9 upgrades. Physical iPhone Safari/Home Screen, native keyboard/picker/GPS/VoiceOver remain a separate pending device step. See QA-v10.md, FISHING-RESEARCH-v10.md and PHOTO-AUDIT-v10.md. Publication/live verification follows.

## v10.1 final filter guard, 2026-10-24
- Final missing-evidence check: preserve the selected fish in report and destination dropdowns when no matching evidence exists; show empty results and keep clear-filter behavior. Added four cross-engine fixture checks and direct v9/v10 installed-worker upgrade checks. New app/discovery filenames and `seabornia-v10.1` preserve cache correctness. No record-format change.
- Source-window and split-name regressions resolved. Active public packs contain10,042 distinct source entries at this checkpoint;195 older Katakura entries are retained separately in the archive.36 Python+53 JavaScript tests pass. Reviewed-data push deployment is separated from the unchanged six-hour/hourly collection schedules.


## v10.1 publication complete, 2026-10-24
- Runtime/datadb11313, successful Pages40030089133. Final HTML/modules/worker/data hashes match; new cache filenames and installed-v9/v10→v10.1 upgrades pass.85 initial live functional checks and10zero-violation accessibility states; final map/content/filter/data-integrity repeats pass.36Python+53JS tests.24active packs,10,042distinct active source entries,195archived historical entries,141photo entries,100offline assets and45active regional forecast points.
- All reviewed implementation/publication work is complete. Physical iPhone acceptance and restricted/unavailable source evidence remain explicit follow-up items; no private records were accessed or transmitted. See QA-v10.md and the vault release-verification.json receipt.


## v11 fishing chat candidate, 2026-11-20
- Lewis requested chat answers for 大潮 and fishing tips using app data and online information. Implemented a sixth 相談 screen, per-marina in-memory conversations/drafts, JMA-sourced Japanese/English tide references and public fish/guide/report lookup. Prepared a private Node backend for real follow-up chat and optional cited web search; public refresh is fixed-path/allowlisted, keys remain server-side and personal phone records are excluded.
- Candidate remains local and unpublished. `data/chat-config-v11.json` is disabled with no endpoint. Asked Lewis for backend/API-spending preference; no answer or paid activation is recorded. Approximate illustrative API cost is US$1–$2/100 short single-search answers, plus hosting; not a cap or approved budget. See server/README.md for protected setup and limits.
- 36 Python+63 Node tests, 28 existing Chromium/WebKit app checks, 16 new chat browser groups and 8 installed-v10.1/v9 upgrade/offline checks pass. Chat accessibility scans clear. A 33-file public-only backend bundle loads its handler/retrieval; real deployment/API/model/CORS/answer-quality acceptance remains unperformed. Source stays here; QA receipts/screenshots linked from the vault SFF project note.
- Next: obtain backend/spending decision, configure the approved host/account without exposing keys, perform bounded real AI/web acceptance, then publish the reviewed app and verify hosted installation. Existing physical iPhone and inaccessible-source follow-ups remain separate.


## Subscription funding clarification, 2026-11-20
- Lewis asked to use his subscription and reports Pro. Corrected the earlier assumption that extra paid API credit is required: eligible Pro/Business API credits cover regular Responses and web search; supported local/open-source apps also have a separate Sign in with ChatGPT route. Official docs reviewed.
- Live API billing sign-in succeeded through the existing saved account. Existing Personal Organization offers $57 prorated Pro benefit now and $100 on2026-12-07; auto-reload is OFF. The final claim screen warns that linking disables Codex through this organization's API keys, including purchased-credit use, while subscription-signed-in Codex and regular API usage remain available. Asked Lewis to approve that account-wide consequence; acknowledgment and final Link & claim have not been submitted. No credit purchased or grant claimed at this checkpoint.
- OpenAI Developers plugin exists but is not installed/connected; suggested, no claimed connection. Existing Vercel CLI is logged out. Neither is assumed usable. Backend/API key/deployment and real inference remain pending. See server/README.md.


## v11 chat activation, 2026-11-20
- Lewis waived the incomplete iMac check and requested continuing. Linked the Pro subscription, verified the $57 grant through December 7 and offered $100 renewal then. Auto-reload stays OFF; no new purchase/hosting upgrade. Dedicated API project has a $5 monthly hard spend limit, subject to provider enforcement delay; purchased credits can still follow grant exhaustion. Subscription-signed-in Codex remains available; this organization’s API-key Codex restriction is accepted through the linking step.
- Deployed the public-only backend on Lewis’s existing active Vercel Pro team: `https://sff-fishing-chat-api.vercel.app/api/chat`, deployment `dpl_ALMhDXGtL7gNS5txJQPKWdNQEcpi`. Standard Responses + gpt-6-luna, protected provider key and separate owner code, 45-second provider timeout. Hosted preflight/auth/origin/method checks pass. Real Japanese tide, English follow-up and online manufacturer-source fishing answers pass; hosted answers cite JMA/Shimano.
- Added safe inline bold/HTTPS links without HTML interpretation, friendly non-JSON connection failures and optional this-device owner-code storage/copy/removal. No provider key or private phone data enters browser configuration.
- Latest 64 Node tests and 18 chat browser groups pass; chat WCAG A/AA scans clear. Browser fixtures wait for background pack saving before reload to avoid WebKit cache-write cancellation noise. The installed upgrade test explicitly chooses local references when testing offline with enabled AI configuration.
- A temporary Vercel token appeared in diagnostics and was immediately revoked before use; replacement token is short-lived and revoked after deployment. No OpenAI key was exposed.
- Public release/source and installed-worker verification receipt follows. Physical iPhone/Safari/Home Screen acceptance and existing unavailable-source gaps remain separate.

- Release hardening: worker network requests now time out after eight seconds so cached public JSON can load when a connection stalls. A stalled-network cache fallback regression test passes.


## Direct Vercel publication, 2026-11-20

- Vercel CLI login authorized and verified as lewis-337. Published the existing reviewed public frontend separately at https://sff-fishing-app.vercel.app/ (`dpl_E2rFC8psRT2FZYgCkfancg3e2pgm`), retaining the protected API project. Backend `dpl_A4gsGcRZHrfxzL45a8mK2ng3KRsh` allows both exact production origins. No hosting plan change.
- 36 Python/65 Node tests and18 published-site chat browser groups pass. Real owner-browser AI answers return200; 大潮 includes JMA links. Latest browser online searches complete but yield no usable results, explicitly disclosed in answers; fresh web-source retrieval is not confirmed by these calls. See QA-v11.md.
- New-origin records require existing JSON backup/import; no user records transferred or removed. Owner code is privately filled in the Mac tab, not stored without the owner's checkbox selection. GitHub case5031002 remains Open; Actions collectors remain blocked. Physical phone acceptance is separate.


## v11.1 simple iPhone owner access, 2026-11-20

- Lewis requested finishing setup and providing one iPhone URL. https://sff-fishing-app.vercel.app/ now uses existing-account Vercel sign-in and a protected same-origin gateway; no SFF code copying is needed. Whole project including functions is protected for All Deployments; no paid add-on. Browser never receives the provider key/service token.
- Added guarded owner-build/deploy helpers, release-versioned chat UI/worker, credentialed app manifest and meaningful gateway tests. 36 Python/68 Node/20 chat-browser/4 installed-v11 upgrade-offline groups pass. Real owner-session 大潮 answer200 with JMA source/web search, no browser bearer/code.
- Search now permits two bounded calls and avoids guessed domains; direct diagnostic found Shimano primary sources after earlier empty results. $5 provider project spend setting unchanged. Physical phone acceptance, old-origin backup/import if needed and GitHub5031002/blocked Actions collection remain separate. See QA-v11.md and protected publishing instructions.

## v11.3 owner feed repair, 2026-11-28

- Reproduced the November 19 catch timestamp after sign-in. The private Vercel site was serving its November 20 deployment snapshot. The owner app and fishing chat now read public collector files from the main branch. Offline copies retain the source timestamps. The catch screen shows the collection date and the latest dated fishing report.
- The November 28 collection returned 322 home catch records from five responding sources, through November 27. Production browser checks confirmed 71 active feed URLs, including all active marinas and tide stations. The packaged regional forecast grid was collected at 10:16 JST. The same owner URL subsequently served the 10:19 JST grid, with 90 fresh weather/marine components across 45 points.
- Both workflows were re-registered on main. Catches are scheduled at 03:17, 09:17, 15:17 and 21:17 JST. Conditions are scheduled hourly at minute 27. The collection and Pages deployment jobs are separate. The hourly workflow ran successfully on explicit dispatch. GitHub Support confirmed the account restriction was cleared.
- 36 Python and 69 Node tests passed. An installed v11.2 copy upgraded and reopened offline with saved records in Chromium and WebKit. The signed-in production acceptance was on Mac Chrome. Lewis reported the original stale-data symptom after signing in on his device. Post-fix physical iPhone confirmation is open.


## v12 repair, 2026-12-06

- Lewis accepted the complete repair plan and requested implementation. Reproduced the signed-in old-date/current-forecast mismatch. Current-mode forecasts, separate saved plans, explicit return clear/current-marina reset and source-state display are implemented. Existing private record keys and reusable boat speed are preserved.
- Expanded configured catch sources 11 to 13, fixed Naturum pagination and reconciled reviewed Nakagusuku IDs/quantities instead of duplicating events. All 24 source inventories and selected live/social checks are documented in FISHING-SOURCE-AUDIT-v12.md.
- Independent second review found and prompted repairs for persistent storage denial, cross-tab unsaved inputs, cache downgrade/error JSON, midnight following and parser negation/date boundaries. Final local tests: 52 Python/83 Node/20 v12 browser/6 installed-v11.3 upgrade-offline/27 core/10 clear accessibility screens. See QA-v12.md. 20 chat fixture groups also pass. Protected publication acceptance follows; physical-device boundaries remain separate.

- v12 protected production is Ready as dpl_DYGEoEFNQZiqCcYVbKuuyAa91xjV at the same owner URL.24active marinas/67public feed files and real owner AI200/JMA/web search pass; no browser bearer. Catch47588507347 and sequential hourly47588909139 succeeded, and the hosted forecast advanced09:17 to09:39 without redeploy. The cloud run exposed3source-page transport failures, so a bounded public Reader fallback and9regressions are added; final61Python tests pass. Collector re-dispatch verifies the additional route. Source audit and QA-v12.md retain the distinction between real and simulated failures.

- Final collector follow-up47589384502 and47589781251 both completed:18/19scheduled pages per run; together all19responded. Latest D-marina two pages recovered via Reader; Masahiro had a transient Reader422 after direct timeout and retains its preceding62rows. No single19/19cloud run is claimed. Latest data6ee2d4e; real failure/status receipts preserved separately from fixtures. All implementation and publication checks are complete; physical-phone operation and full social-history ingestion remain outside verified coverage.


## v13 fish-by-fish fishing guides, 2026-12-12

- Lewis requested fact-based methods, tackle lists, setup instructions and illustrations. Added all141 catalogue entries with21 profiles and17 original diagrams,107 references.79direct /54related /8withheld or identification-first entries; no invented dedicated dimensions for sparse fish or ambiguous regional names. Professional-publisher facts and current agency restrictions are linked in-app.
- New verified-method search, temporary preparation checks, source scope, setup text, image enlargement and end-of-article close/focus. No private storage migration. New release assets, builder and worker are aligned; static guide JSON rejects invalid HTTP200 replacement and all diagrams preload offline.
- Two local rounds plus91Node/61Python,24guide/8installed-upgrade/27core groups,8clear accessibility screens. Exact-species screening rejected a ギンメダイ→キンメダイ response. Source limits and deployment receipt are in FISHING-GUIDE-AUDIT-v13.md and QA-v13.md.

- v13 is published at the same protected owner URL, deployment dpl_GUPCds3xjFpcYDYDy5MmYRJ49VRx Ready. Live owner guide/image-viewer check and21exact-hash assets pass;141entries/107references/21profiles active,3private record stores unchanged. Build48913508696 succeeded. Detailed QA/source scope and physical-phone boundary are retained in QA-v13.md.
