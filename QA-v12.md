# v12 repair and acceptance

2026-12-06. The owner entry remains https://sff-fishing-app-lewis-337s-projects.vercel.app/ . This release fixes stale viewing dates, explicit trip clearing, source coverage and cache correctness without changing private catch/point storage keys.

## Reproduced problem

The signed-in production app was viewing the saved November 20 date while `/data/conditions.json` supplied successful December 6 forecasts. Scheduled collectors were active; a saved out-of-range date looked like missing forecasts. Return plans had no dedicated clear action and were copied between global, marina preference and workspace state. Explicit null also triggered the old legacy migration.

## Behavior

- Open with the current forecast, keep saved trip dates separately, show the provider range and an explicit return-to-now action. Follow the clock through midnight while in current mode. Selecting an area keeps current mode; selecting a date/time makes it explicit.
- Clear the active return plan from any marina. Reset only the selected marina's current trip. Preserve private records, reusable boat speed and other marina plans. Reset does not create a new saved trip.
- Update related plan copies together, roll back only successful writes on failure, never delete untouched workspace data, and report incomplete rollback accurately. A storage event never saves another tab's workspace or erases unsaved inputs.
- Validate public feed schema/marina identity on service-worker installation, network refresh and offline-pack downloads. Merge forecast components, tides and catch history monotonically; serialize same-URL cache writes across tabs. Error-shaped JSON does not replace healthy cached data.
- Display wind/wave summaries before controls, source timestamps, ranges and recovery actions. Distinguish data collection, available reports, missing values and failed sources.
- 13 configured public source adapters, including corrected Naturum pagination and new Manazuru/Nakagusuku references. Retain reviewed IDs/quantities and avoid duplicate Nakagusuku records. Source classes, fishing dates and publication dates remain distinct.

## Review and two verification rounds

Round 1: 48 Python tests, 76 Node tests and 16 new Chromium/WebKit regression groups passed. Independent review then found persistent-write rollback deletion, cross-tab draft overwrites, cache rollback/error JSON, duplicated legacy/source IDs, parser negation scope and current-time/reset edge cases. These were corrected before publication.

Final checks before publication:

- 61 Python tests (including 9 public Reader fallback cases), 83 Node tests.
- 20 v12 Chromium/WebKit groups: old saved dates, restart, cross-marina clear, another tab, quota failure, reset/private-record preservation, stale response, offline/recovery, phone sizes and midnight.
- 6 genuine installed-v11.3 upgrade/offline/recovery groups, both engines. Network outage is simulated by rejecting the test HTTP server connections; WebKit's expected network/access-control errors are counted separately from unexpected runtime errors.
- 27 existing core groups: maps, gestures, fish/photos, filters, private point/catch drafts, save/export/import and malformed import, GPS fixtures, 200% type, focus and layout.
- 10 accessibility screens have zero WCAG A/AA violations.
- 20 chat fixture groups passed across Chromium/WebKit, including sources, marina conversations, offline lookup, cancellation/errors, owner session and absence of browser bearer credentials. These are fixture responses, not live AI proof. The protected production receipt is added after publication.

Useful commands:

```sh
.venv/bin/python -m unittest discover -s tests -v
node --test tests/*.cjs
SEABORNIA_PLAYWRIGHT=/path/to/playwright node scripts/check_v12.cjs
SEABORNIA_PLAYWRIGHT=/path/to/playwright node scripts/check_upgrade_v12.cjs
```

## Source and privacy boundaries

See `FISHING-SOURCE-AUDIT-v12.md` and `data/fishing-source-audit-v12.json`: all 24 prior inventories/191 URLs were reconciled; targeted live fetches and three public social browser samples are separately labelled. Dedicated social CLI absence did not prevent public browser reading. A selected post, relative catch date, old X post or unknown species does not become a new dated catch. Full social history and authenticated scheduled social ingestion are not claimed.

No private browser records were used in isolated QA. Synthetic records were confined to disposable contexts. Provider/service keys stay server-side; the owner deployment guard requires whole-project Vercel Authentication. No new subscription, paid API or hosting tier was added.

Physical iPhone GPS accuracy, native pickers, Home Screen and background behavior remain device-specific. Browser tests are not a claim to have operated the phone. Return reminders remain foreground-only. GitHub schedule registration and individual runs are verifiable, but execution every exact clock hour is not guaranteed.

## Protected production acceptance

- Source/frontend release eb0d3a9; protected owner deployment dpl_DYGEoEFNQZiqCcYVbKuuyAa91xjV is Ready on both existing aliases. Vercel Authentication remains All Deployments. Signed-out root, gateway and config return 401 with JSON acceptance headers.
- The signed-in stable owner URL serves all six v12 runtime modules. All 24 active marinas and 67 public catch/forecast/tide feed files returned valid JSON, HTTP200, collector headers and no offline fallback at the hosted check.
- Actual owner-session AI request returned200, completed web search and cited JMA. The browser sent no bearer credential; payload keys were question, marinaId, web and history. No private catches/points/photos were transmitted.
- Catch workflow47588507347 and hourly workflow47588909139 succeeded. The owner forecast advanced from09:17 to09:39 after collection without another frontend deployment. The first manually queued hourly run47588503998 was superseded by the catch run under the shared workflow concurrency group; a separate sequential hourly run was then completed.
- The cloud catch run exposed three source-page failures (16/19 pages) despite local19/19. Added one bounded, unauthenticated HTML Reader fallback for direct403/429/connection failures. Keep original citations, request fresh raw HTML and validate selectors before counting success. Never route around an explicit authentication/robots denial. Real fallback samples parsed D-marina88 and Masahiro62 rows; their direct failures in that sample were deliberately injected and are not a new cloud-success claim. Real cloud follow-up47589384502 recovered18/19 pages: D-marina first page and Masahiro succeeded through Reader, while D-marina second page received a Reader422. A separate sequential run47589781251 also succeeded18/19: both D-marina pages recovered, while Masahiro received a Reader422 after a direct timeout. Thus every configured page succeeded across the two real runs; the latest run still has one transient transport failure and retains the preceding successful62 Masahiro rows. Do not describe this as a single19/19 cloud run. Safe per-page route/status receipts distinguish current failures from retained successful data.

Detailed synthetic/public QA and the protected receipt are stored in the vault project QA directory for December6. Physical-phone acceptance and unverified social history remain explicitly separate.

## Final cloud and dynamic-feed verification

Both fallback verification workflows completed successfully. Latest collector data commit6ee2d4e3892d6ec7b7620d658a9c858995e142f9. Thirteen configured adapters cover19scheduled pages; latest18successful,16direct/3Reader attempts. No source was disabled to improve this count. The old Yamaha article-only failures in historical source metadata are separate from these19scheduled pages. Direct/fallback timeouts remain bounded, and an unavailable publisher never deletes prior catches.
