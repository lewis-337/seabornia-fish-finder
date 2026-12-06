"""Bounded public Reader recovery without changing parser/source semantics."""
import io
import json
import sys
import tempfile
import unittest
from datetime import datetime
from pathlib import Path
from unittest.mock import patch
from urllib.error import HTTPError, URLError

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from collect_fishing_sources import fetch, FetchedHTML, PublicSourceFetchError, refresh

URL = 'https://public.example.com/fishing/'
HTML = b'<html><body><div class="blogbody">public source</div></body></html>'


class PublicFetchFallback(unittest.TestCase):
    def error(self, code, body=b'Access denied'):
        return HTTPError(URL, code, 'request failed', {}, io.BytesIO(body))

    def test_direct_success_remains_string_compatible_and_single_request(self):
        with patch('collect_fishing_sources.urlopen', return_value=io.BytesIO(HTML)) as opener:
            result = fetch(URL)
        self.assertIsInstance(result, str)
        self.assertEqual(result.fetchRoute, 'direct')
        self.assertIsNone(result.directError)
        self.assertEqual(opener.call_count, 1)
        self.assertEqual(opener.call_args.kwargs['timeout'], 25)

    def test_only_allowed_http_codes_use_one_uncached_html_reader_request(self):
        for code in [403, 429]:
            with patch('collect_fishing_sources.urlopen', side_effect=[self.error(code), io.BytesIO(HTML)]) as opener:
                result = fetch(URL)
            self.assertEqual(result.fetchRoute, 'reader')
            self.assertEqual(result.directError, {'type': 'HTTPError', 'httpStatus': code})
            self.assertEqual(opener.call_count, 2)
            request = opener.call_args.args[0]
            self.assertEqual(request.full_url, 'https://r.jina.ai/' + URL)
            headers = {k.lower(): v for k, v in request.header_items()}
            self.assertEqual(headers['x-respond-with'], 'html')
            self.assertEqual(headers['x-respond-timing'], 'html')
            self.assertEqual(headers['x-cache-tolerance'], '0')
            self.assertNotIn('authorization', headers)
            self.assertNotIn('cookie', headers)
            self.assertEqual(opener.call_args.kwargs['timeout'], 25)

    def test_connection_error_recovery_keeps_diagnostics_free_of_reason_text(self):
        with patch('collect_fishing_sources.urlopen', side_effect=[URLError('private diagnostic text'), io.BytesIO(HTML)]):
            result = fetch(URL)
        self.assertEqual(result.directError, {'type': 'URLError', 'reasonType': 'str'})
        self.assertNotIn('private diagnostic', str(result.directError))

    def test_auth_not_found_and_explicit_robots_denials_never_use_reader(self):
        for error in [self.error(401), self.error(404), self.error(500),
                      self.error(403, b'Disallowed by robots.txt'), URLError('robots denied')]:
            with patch('collect_fishing_sources.urlopen', side_effect=error) as opener:
                with self.assertRaises((HTTPError, URLError)):
                    fetch(URL)
            self.assertEqual(opener.call_count, 1)

    def test_generic_noindex_meta_is_not_an_explicit_robots_denial(self):
        with patch('collect_fishing_sources.urlopen', side_effect=[self.error(403, b'<meta name="robots" content="noindex"><h1>Forbidden</h1>'), io.BytesIO(HTML)]) as opener:
            result = fetch(URL)
        self.assertEqual(result.fetchRoute, 'reader')
        self.assertEqual(opener.call_count, 2)

    def test_reader_transport_failure_has_both_safe_diagnostics_and_no_retry(self):
        with patch('collect_fishing_sources.urlopen', side_effect=[self.error(403), self.error(429)]) as opener:
            with self.assertRaises(PublicSourceFetchError) as caught:
                fetch(URL)
        self.assertEqual(opener.call_count, 2)
        self.assertEqual(caught.exception.directError['httpStatus'], 403)
        self.assertEqual(caught.exception.readerError['httpStatus'], 429)

    def test_reader_json_and_plain_error_payloads_are_not_html_successes(self):
        for body in [b'{"error":"quota reached"}', b'Error fetching source', b'']:
            with patch('collect_fishing_sources.urlopen', side_effect=[self.error(403), io.BytesIO(body)]):
                with self.assertRaises(PublicSourceFetchError) as caught:
                    fetch(URL)
            self.assertEqual(caught.exception.readerError['type'], 'ValueError')

    def test_oversized_direct_source_is_not_retried_via_reader(self):
        with patch('collect_fishing_sources.urlopen', return_value=io.BytesIO(b'x' * 3_000_001)) as opener:
            with self.assertRaises(ValueError):
                fetch(URL)
        self.assertEqual(opener.call_count, 1)

    def test_reader_maintenance_html_stays_failed_and_preserves_previous_rows(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            data = root / 'data'
            (data / 'marinas').mkdir(parents=True)
            source = dict(id='public', name='public', url=URL, marinaIds=['A'], adapter='naturum')
            (data / 'fishing-sources.json').write_text(json.dumps(dict(sources=[source])))
            (data / 'seed.json').write_text(json.dumps(dict(species=[dict(name='アジ')])))
            (data / 'marina-evidence.json').write_text('{"species":[]}')
            (data / 'marinas.json').write_text(json.dumps(dict(marinas=[dict(id='A', status='active', evidence=[])])))
            previous = dict(id='old', source_id='public', event_id='old', date='2026-12-01', fish='アジ', source=URL)
            pack = data / 'marinas/A.json'
            pack.write_text(json.dumps(dict(reports=[previous], last_success='original')))
            fallback = FetchedHTML('<html><h1>maintenance</h1></html>', 'reader', {'type': 'HTTPError', 'httpStatus': 403})
            refresh(root, lambda url: fallback, now=datetime.fromisoformat('2026-12-06T10:00:00+09:00'))
            result = json.loads(pack.read_text())
            self.assertEqual(result['reports'], [previous])
            self.assertEqual(result['last_success'], 'original')
            self.assertFalse(result['source_status'][0]['ok'])
            self.assertEqual(result['source_status'][0]['fetchRoute'], 'reader')
            self.assertEqual(result['source_status'][0]['directError']['httpStatus'], 403)


if __name__ == '__main__':
    unittest.main()
