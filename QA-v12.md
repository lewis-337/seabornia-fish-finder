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

- 52 Python tests, 83 Node tests.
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
