"""Refresh reviewed public sources, retain old records and explicit provenance.

Normal scheduled runs read the newest two archive pages. The initial 24-month
backfill is reviewed and retained in each public marina pack. A new source must
declare its parser, marina association and evidence class before collection.
"""
import concurrent.futures
import hashlib
import json
import re
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urljoin
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

from bs4 import BeautifulSoup

from fishing_reports import PARSERS, fish_name, named_fish

ROOT = Path(__file__).resolve().parents[1]


def catch_cutoff(today):
    d=date.fromisoformat(today)
    try:
        return d.replace(year=d.year-2).isoformat()
    except ValueError:
        return d.replace(year=d.year-2,day=28).isoformat()


def reviewed_names(species):
    # Older catalogues keep prose in `aliases`; never split prose into characters.
    return list(dict.fromkeys(name for f in species for name in
        [f['name']] + (f.get('aliases', []) if isinstance(f.get('aliases'), list) else [])))


def validate_source(html, adapter):
    selectors = {'fishing-index': '.fishing_index', 'katakura-table': 'table',
        'newport-table': '#main .post', 'central-list': '#blog_list article',
        'naturum': '.blogbody', 'iwataya-list': '.infoListBox', 'yado-feed': '.blogbody',
        'masahiro-list': '.-w-blog-text', 'sannory-list': '.p-blog-archive__item'}
    selector = selectors.get(adapter)
    if selector and not BeautifulSoup(html, 'html.parser').select_one(selector):
        raise ValueError('Expected fishing source structure missing')


def retain_review(row, previous):
    r = dict(row)
    # These reviewed factual enrichments must survive an unchanged scheduled fetch.
    for key in ['area_id', 'location_note', 'kind', 'fish_reported', 'identity_status']:
        if previous.get(key) is not None:
            r[key] = previous[key]
    r['fish'] = fish_name(r['fish'])
    return r


def reconcile_reviewed_row(source, row, records):
    """Use an explicitly reviewed article-to-record identity, never date alone.

    Backfilled facts may predate an automatic source adapter. Once its exact
    article has been identified, enrich that stable record instead of keeping a
    second, less complete automatic row for the same outing and species.
    """
    stable_id = source.get('reviewedRecordIds', {}).get(row.get('source'))
    if not stable_id:
        return row
    previous = records.get(stable_id)
    if previous and (previous.get('date') != row.get('date') or
                     fish_name(previous.get('fish')) != fish_name(row.get('fish'))):
        raise ValueError('Reviewed article identity conflicts with its catch date/species')
    merged = dict(row, id=stable_id)
    if previous:
        # Existing reviewed quantities and individual sizes are more informative
        # than the abbreviated archive. Keep their provenance class as well.
        for key in ['amount', 'size', 'depth', 'method', 'ground_text',
                    'evidence_kind', 'date_basis', 'detail']:
            if previous.get(key) is not None:
                merged[key] = previous[key]
        merged = retain_review(merged, previous)
    duplicates = [key for key, saved in records.items() if key != stable_id and
                  saved.get('source_id') == source['id'] and
                  saved.get('source') == row.get('source') and
                  saved.get('date') == row.get('date') and
                  fish_name(saved.get('fish')) == fish_name(row.get('fish'))]
    for key in duplicates:
        del records[key]
    return merged


def shared_kind(source, row):
    if source.get('sharedKind') == 'other-rental-report':
        return 'other-rental-report' if row.get('evidence_kind') == 'rental-report' else 'other-marina-report'
    return source.get('sharedKind', 'nearby-report')


def aggregate_coverage(reports, names, free_sources):
    """Keep the original combined field instead of duplicating its components.

    Applies only to free-text adapters with no fish-specific quantity. Structured
    tables can legitimately contain distinct quantified rows in one outing.
    """
    covers = {}
    for r in reports:
        if r.get('source_id') not in free_sources or r.get('amount') not in ['数量未掲載','数量未確認']:
            continue
        fish = named_fish(r['fish'], names)
        if len(fish) > 1:
            covers.setdefault((r['source_id'],r.get('event_id')),set()).update(fish)
    return covers


def deduplicate_aggregates(reports, names, free_sources):
    covers = aggregate_coverage(reports,names,free_sources)
    return [r for r in reports if not (r.get('amount') in ['数量未掲載','数量未確認'] and
        fish_name(r['fish']) in covers.get((r.get('source_id'),r.get('event_id')),set()))]


class FetchedHTML(str):
    """A string-compatible source result with non-secret transport diagnostics."""
    def __new__(cls, value, fetch_route='direct', direct_error=None):
        result = super().__new__(cls, value)
        result.fetchRoute = fetch_route
        result.directError = direct_error
        return result


class PublicSourceFetchError(RuntimeError):
    def __init__(self, direct_error, reader_error):
        super().__init__('Public source reader fallback failed')
        self.fetchRoute = 'reader'
        self.directError = direct_error
        self.readerError = safe_fetch_error(reader_error)


def safe_fetch_error(error):
    diagnostic = {'type': type(error).__name__}
    if isinstance(error, HTTPError):
        diagnostic['httpStatus'] = error.code
    elif isinstance(error, URLError):
        diagnostic['reasonType'] = type(error.reason).__name__
    return diagnostic


def fetch_diagnostics(value):
    result = {'fetchRoute': getattr(value, 'fetchRoute', 'direct')}
    for name in ['directError', 'readerError']:
        diagnostic = getattr(value, name, None)
        if diagnostic:
            result[name] = diagnostic
    return result


def robots_denied(error):
    # Do not route around an explicit publisher/reader robots denial. Inspect
    # only a bounded error body; never copy its text into public diagnostics.
    message = str(getattr(error, 'reason', ''))
    if isinstance(error, HTTPError):
        try:
            message += ' ' + error.read(4096).decode('utf-8', 'replace')
        except Exception:
            pass
    denial = r'denied|disallow|forbid|block|拒否|禁止'
    return bool(re.search(r'robots?(?:\.txt)?[^<>\n]{0,100}(?:' + denial + r')|(?:' + denial + r')[^<>\n]{0,100}robots?(?:\.txt)?', message, re.I))


def read_source(request):
    with urlopen(request, timeout=25) as response:
        raw = response.read(3_000_001)
    if len(raw) > 3_000_000:
        raise ValueError('source too large')
    return raw


def decode_source(raw):
    # cp932 includes the boat numerals in legacy Japanese marina tables.
    if b'shift_jis' in raw[:2500].lower() or b'shift-jis' in raw[:2500].lower():
        return raw.decode('cp932', 'replace')
    return str(BeautifulSoup(raw, 'html.parser'))


def fetch(url):
    headers = {'User-Agent': 'SeaborniaFishFinder/12 (public fishing facts; personal app)'}
    try:
        return FetchedHTML(decode_source(read_source(Request(url, headers=headers))))
    except HTTPError as error:
        if error.code not in [403, 429] or robots_denied(error):
            raise
        direct_error = safe_fetch_error(error)
    except URLError as error:
        if robots_denied(error):
            raise
        direct_error = safe_fetch_error(error)
    # Only public configured source URLs reach this collector. No cookies,
    # Authorization headers or API keys are forwarded. One request, no retry.
    # Options documented at https://github.com/jina-ai/reader#using-request-headers
    reader_headers = dict(headers, **{'X-Respond-With': 'html', 'X-Respond-Timing': 'html',
                                     'X-Cache-Tolerance': '0'})
    try:
        raw = read_source(Request('https://r.jina.ai/' + url, headers=reader_headers))
        if b'<html' not in raw[:4096].lower():
            raise ValueError('Reader did not return source HTML')
        return FetchedHTML(decode_source(raw), 'reader', direct_error)
    except Exception as error:
        raise PublicSourceFetchError(direct_error, error) from error


def pages(config):
    yield config['url']
    # Naturum never uses WordPress /page/2/. An omitted paging option used to
    # silently lose the second page of D-marina's scheduled coverage.
    for page in range(2, min(max(int(config.get('pages', 1)), 1), 10) + 1):
        mode = config.get('paging', 'naturum' if config.get('adapter') == 'naturum' else 'wordpress')
        if mode == 'pagecount':
            yield config['url'] + '?pagecount=' + str(page)
        elif mode == 'naturum':
            yield urljoin(config['url'], 'index_' + str(page) + '.html')
        else:
            yield config['url'].rstrip('/') + '/page/' + str(page) + '/'


def collected_evidence(reports, names=None):
    """One summary per species/method/source class; event counts are not rates."""
    groups = {}
    for r in reports:
        kind = 'report' if r.get('evidence_kind') == 'rental-report' else 'reference'
        fish = named_fish(r['fish'], names) if names is not None else [r['fish']]
        for name in fish:
            key = (name, r.get('method_kind', 'unknown'), r.get('source_id', ''), kind)
            groups.setdefault(key, []).append(r)
    out = []
    for (fish, method, source_id, kind), rows in groups.items():
        latest = max(rows, key=lambda r: r.get('date') or '')
        dated = [r for r in rows if r.get('date')]
        recent = sorted(rows, key=lambda r:r.get('date') or '', reverse=True)
        def facts(key):
            return ' / '.join(list(dict.fromkeys(r.get(key) for r in recent if r.get(key) and r[key] not in ['未掲載','未確認','非公開','不明']))[:3])
        out.append(dict(fish=fish, kind=kind, method=method, date=latest.get('date'),
                        depth=facts('depth'), tackle=facts('method'), ground=facts('ground_text'),
                        months=sorted({int(r['date'][5:7]) for r in dated}),
                        source=latest['source'], sourceType=latest.get('evidence_kind'),
                        source_id=source_id, collected_record_id=latest['id'],
                        sampleCount=len({r.get('event_id', r['id']) for r in rows}),
                        period=[min(r['date'] for r in dated), max(r['date'] for r in dated)] if dated else [],
                        note='公開された釣行日の分布。通年の釣れやすさ・成功率ではありません。複数魚名の一括数量は種別に配分しません。水深・仕掛けは最近の掲載例で、個別の記録は元の情報へ。' + ('レンタル艇の記録。' if kind == 'report' else '周辺・利用区分未確定の参考記録。レンタル航行可否は別確認。')))
    return out


def refresh(root=ROOT, fetcher=fetch, now=None):
    source_file = root / 'data/fishing-sources.json'
    sources = json.loads(source_file.read_text())['sources']
    registry_path = root / 'data/marinas.json'
    registry = json.loads(registry_path.read_text())
    species = json.loads((root / 'data/seed.json').read_text())['species'] + json.loads((root / 'data/marina-evidence.json').read_text())['species']
    names = reviewed_names(species)
    free_sources = {s['id'] for s in sources if s.get('adapter') in ['naturum','central-list']}
    clock = now or datetime.now(timezone.utc)
    stamp = clock.astimezone(timezone.utc).isoformat(timespec='seconds')
    today = clock.astimezone(timezone(timedelta(hours=9))).date().isoformat()
    cutoff = catch_cutoff(today)
    review_path = root / 'data/fish-name-review.json'
    review = json.loads(review_path.read_text()) if review_path.exists() else dict(unresolved=[])
    unresolved = {q['name']:q for q in review['unresolved']}

    def one(source):
        config = dict(source, fishNames=names)
        rows, statuses = [], []
        for url in pages(config):
            html = None
            try:
                html = fetcher(url)
                validate_source(html, config['adapter'])
                parsed = PARSERS[config['adapter']](html, url, config)
                parsed = [r for r in parsed if r.get('date') and cutoff <= r['date'] <= today]
                rows += parsed
                statuses.append(dict(source=url, name=source.get('name', source['id']), source_id=source['id'], ok=True, checkedAt=stamp,
                                     records=len(parsed), newestCatch=max((r['date'] for r in parsed), default=None),
                                     contentHash=hashlib.sha256(html.encode()).hexdigest(), **fetch_diagnostics(html)))
            except Exception as e:
                diagnostic = fetch_diagnostics(html if html is not None else e)
                if html is None and diagnostic['fetchRoute'] == 'direct':
                    diagnostic['directError'] = safe_fetch_error(e)
                statuses.append(dict(source=url, name=source.get('name', source['id']), source_id=source['id'], ok=False, checkedAt=stamp, error=type(e).__name__, **diagnostic))
        return source, rows, statuses

    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as ex:
        results = list(ex.map(one, [s for s in sources if s.get('adapter') in PARSERS and s.get('scheduled', True)]))
    for m in registry['marinas']:
        if m['status'] == 'excluded':
            continue
        path = root / 'data/marinas' / (m['id'] + '.json')
        pack = json.loads(path.read_text())
        original = {r['id']: r for r in pack.get('reports', [])}
        before = json.dumps(original, sort_keys=True, ensure_ascii=False)
        old = {r['id']:r for r in deduplicate_aggregates(list(original.values()),names,free_sources)}
        covers = aggregate_coverage(list(old.values()),names,free_sources)
        by_event = {(r.get('source_id'),r.get('event_id'),fish_name(r['fish'])):r for r in old.values() if r.get('event_id')}
        statuses = []
        for source, rows, checks in results:
            if m['id'] not in source['marinaIds']:
                continue
            statuses += checks
            for row in rows:
                if row.get('amount') in ['数量未掲載','数量未確認'] and fish_name(row['fish']) in covers.get((row.get('source_id'),row.get('event_id')),set()):
                    continue
                r = dict(row, marinaId=m['id'])
                # A shared nearby source never becomes another base's rental catch.
                if m['id'] != source['marinaIds'][0]:
                    r['evidence_kind'] = shared_kind(source, r)
                r = reconcile_reviewed_row(source, r, old)
                previous = old.get(r['id']) or by_event.get((r.get('source_id'),r.get('event_id'),fish_name(r['fish'])), {})
                if previous:
                    r['id'] = previous['id']  # Keep links stable after reviewed alias normalization.
                # Keep reviewed ground associations on re-collection.
                r = retain_review(r, previous)
                if not named_fish(r['fish'], names):
                    r['identity_status'] = '原文魚名・同定未確認'
                    q = unresolved.setdefault(r['fish'],dict(name=r['fish'],recordIds=[],sources=[],firstSeen=stamp))
                    q['recordIds'] = sorted(set(q['recordIds'] + [r['id']]))
                    q['sources'] = sorted(set(q['sources'] + [r['source']]))
                old[r['id']] = r
                if r.get('event_id'):
                    by_event[(r.get('source_id'),r['event_id'],r['fish'])] = r
        changed = before != json.dumps(old, sort_keys=True, ensure_ascii=False)
        pack.update(reports=sorted(old.values(), key=lambda r: r.get('date') or '', reverse=True),
                    checkedAt=stamp, source_status=statuses, changed=changed)
        if any(s['ok'] for s in statuses):
            pack['last_checked'] = stamp
        if changed:
            pack['last_success'] = stamp
        path.write_text(json.dumps(pack, ensure_ascii=False, separators=(',', ':')) + '\n')
        m['evidence'] = [e for e in m.get('evidence', []) if not e.get('collected_record_id')]
        m['evidence'] += [dict(e, marinaId=m['id']) for e in collected_evidence(pack['reports'], names)]
    registry_path.write_text(json.dumps(registry, ensure_ascii=False, separators=(',', ':')) + '\n')
    review['unresolved'] = list(unresolved.values())
    review_path.write_text(json.dumps(review, ensure_ascii=False, indent=2) + '\n')
    print('Public fishing sources:', len(results), '; successful pages:', sum(s['ok'] for _, _, ss in results for s in ss))
    return results


if __name__ == '__main__':
    refresh()
