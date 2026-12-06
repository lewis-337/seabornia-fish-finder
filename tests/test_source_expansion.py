"""Regression cases found while checking real public source structures."""
import sys
import json
import tempfile
from datetime import datetime
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from collect_fishing_sources import pages, validate_source, shared_kind, reconcile_reviewed_row, refresh
from fishing_reports import parse_masahiro, parse_sannory

CONFIG = dict(id='source', name='source', url='https://example.com/catch/',
              marinaIds=['J14-0190'], fishNames=['アマダイ', 'シロアマダイ', 'アジ', 'タマン'])


class PublicSourceExpansion(unittest.TestCase):
    def masahiro(self, title='2026年12月4日（金）午前、アマダイ五目船',
                 body='アマダイ…2匹〜4匹。他、アジ。', published='2026/12/04'):
        return '<div><h4>' + title + '</h4><div class="-w-date">' + published + '</div><div class="-w-blog-text">' + body + '</div><a href="/catch/20261204-1/">MORE</a></div>'

    def sannory(self, body='令和８年７月７日 釣師 テスト 釣場 中城 魚名 タマン 62cm 3kg'):
        return '<article class="p-blog-archive__item"><a href="/2026/07/09/catch/"><p class="p-blog-archive__item-excerpt">' + body + '</p><time datetime="2026-07-09">2026.07.09</time></a></article>'

    def test_naturum_uses_native_archive_even_for_legacy_config(self):
        self.assertEqual(list(pages(dict(url='https://blog.naturum.ne.jp/', adapter='naturum', pages=3))),
                         ['https://blog.naturum.ne.jp/', 'https://blog.naturum.ne.jp/index_2.html', 'https://blog.naturum.ne.jp/index_3.html'])

    def test_archive_page_counts_remain_bounded(self):
        result = list(pages(dict(url='https://example.com/', pages=500)))
        self.assertEqual(len(result), 10)
        self.assertEqual(result[-1], 'https://example.com/page/10/')

    def test_masahiro_imports_body_fish_not_target_in_title(self):
        rows = parse_masahiro(self.masahiro(body='アジ2匹。'), CONFIG['url'], CONFIG)
        self.assertEqual([r['fish'] for r in rows], ['アジ'])
        self.assertEqual(rows[0]['date'], '2026-12-04')
        self.assertEqual(rows[0]['evidence_kind'], 'nearby-report')
        self.assertIsNone(rows[0]['area_id'])

    def test_masahiro_rejects_missing_trip_date_and_real_year_conflict(self):
        self.assertEqual(parse_masahiro(self.masahiro(title='午前、アマダイ五目船'), CONFIG['url'], CONFIG), [])
        self.assertEqual(parse_masahiro(self.masahiro(title='2025年12月4日（木）午前、アマダイ五目船'), CONFIG['url'], CONFIG), [])

    def test_masahiro_rejects_weekday_conflict_and_non_catch(self):
        self.assertEqual(parse_masahiro(self.masahiro(title='2026年12月4日（土）午前、アマダイ五目船'), CONFIG['url'], CONFIG), [])
        self.assertEqual(parse_masahiro(self.masahiro(body='アマダイ釣果なし'), CONFIG['url'], CONFIG), [])

    def test_masahiro_negative_scope_does_not_erase_other_catches(self):
        for body in ['アマダイ2匹。アジは釣れず。', 'アマダイ2匹。明日はアジで出船予定です。',
                     'アマダイ2匹\nアジは釣れず。', 'アマダイ2匹とアジは釣れず。']:
            rows = parse_masahiro(self.masahiro(body=body), CONFIG['url'], CONFIG)
            self.assertEqual([r['fish'] for r in rows], ['アマダイ'], body)

    def test_masahiro_alias_negatives_and_joint_targets_are_not_catches(self):
        config = dict(CONFIG, fishNames=CONFIG['fishNames'] + ['シロギス'])
        rows = parse_masahiro(self.masahiro(body='キスは釣れず。アマダイ2匹。'), config['url'], config)
        self.assertEqual([r['fish'] for r in rows], ['アマダイ'])
        self.assertEqual(parse_masahiro(self.masahiro(body='アマダイとアジを狙って出船予定。'), config['url'], config), [])

    def test_masahiro_zero_targets_are_excluded_but_zero_to_six_are_catches(self):
        rows = parse_masahiro(self.masahiro(body='アマダイ…0匹。他、アジ。'), CONFIG['url'], CONFIG)
        self.assertEqual([r['fish'] for r in rows], ['アジ'])
        rows = parse_masahiro(self.masahiro(body='アマダイ…0匹〜6匹。'), CONFIG['url'], CONFIG)
        self.assertEqual([r['fish'] for r in rows], ['アマダイ'])
        self.assertEqual(parse_masahiro(self.masahiro(body='アマダイ…0匹〜0匹。'), CONFIG['url'], CONFIG), [])

    def test_year_boundary_keeps_explicit_previous_year_without_relabelling(self):
        rows = parse_masahiro(self.masahiro(title='2025年12月31日（水）午前、アマダイ五目船', published='2026/01/02'), CONFIG['url'], CONFIG)
        self.assertEqual(rows[0]['date'], '2025-12-31')
        self.assertEqual(rows[0]['publishedAt'], '2026-01-02')

    def test_latin_model_names_and_tackle_are_not_fish(self):
        self.assertEqual(parse_masahiro(self.masahiro(body='AアジXとアジング用品。'), CONFIG['url'], CONFIG), [])

    def test_shared_shop_catches_stay_generic_at_both_bases(self):
        row = parse_sannory(self.sannory(), CONFIG['url'], CONFIG)[0]
        self.assertEqual(shared_kind(dict(kind='nearby-report'), row), 'nearby-report')

    def test_reviewed_article_identity_rejects_other_fish_or_dates(self):
        source = dict(id='shop', reviewedRecordIds={'https://example.com/article': 'stable'})
        previous = dict(id='stable', fish='タマン', date='2026-07-07')
        for wrong in [dict(fish='アジ', date='2026-07-07'), dict(fish='タマン', date='2026-07-08')]:
            with self.assertRaises(ValueError):
                reconcile_reviewed_row(source, dict(wrong, source='https://example.com/article'), {'stable': previous})

    def test_legacy_review_and_duplicate_auto_rows_converge_at_both_bases(self):
        source = dict(CONFIG, id='shop', adapter='sannory-list', marinaIds=['A', 'B'])
        days = [('2026-07-07', '2026-07-09'), ('2026-06-08', '2026-06-10'),
                ('2026-06-04', '2026-06-06'), ('2025-06-15', '2025-06-15')]
        html = ''.join('<article class="p-blog-archive__item"><a href="/article/' + day + '"><p class="p-blog-archive__item-excerpt">' + day + ' 釣場 中城 魚名 タマン 62cm 3kg</p><time datetime="' + posted + '"></time></a></article>' for day, posted in days)
        parsed = parse_sannory(html, source['url'], source)
        self.assertEqual(len(parsed), 4)
        source['reviewedRecordIds'] = {r['source']: 'stable-' + r['date'] for r in parsed}
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            data = root / 'data'
            (data / 'marinas').mkdir(parents=True)
            (data / 'fishing-sources.json').write_text(json.dumps(dict(sources=[source])))
            (data / 'seed.json').write_text(json.dumps(dict(species=[dict(name='タマン')])))
            (data / 'marina-evidence.json').write_text('{"species":[]}')
            (data / 'marinas.json').write_text(json.dumps(dict(marinas=[dict(id=m, status='active', evidence=[]) for m in ['A', 'B']])))
            for marina in ['A', 'B']:
                old = [dict(id='stable-' + r['date'], event_id='legacy:' + r['date'], source_id='legacy',
                            marinaId=marina, date=r['date'], fish=r['fish'], source=source['url'],
                            amount='2尾', size='62cm 3kg / 54cm 2kg', evidence_kind='community-report') for r in parsed]
                duplicate = [dict(r, marinaId=marina) for r in parsed]
                (data / 'marinas' / (marina + '.json')).write_text(json.dumps(dict(reports=old + duplicate)))
            for attempt in range(2):
                refresh(root, lambda url: html, now=datetime.fromisoformat('2026-12-06T10:00:00+09:00'))
                for marina in ['A', 'B']:
                    pack = json.loads((data / 'marinas' / (marina + '.json')).read_text())
                    self.assertEqual(len(pack['reports']), 4)
                    for r in pack['reports']:
                        self.assertEqual(r['id'], 'stable-' + r['date'])
                        self.assertEqual((r['amount'], r['size']), ('2尾', '62cm 3kg / 54cm 2kg'))
                        self.assertEqual(r['evidence_kind'], 'community-report')
                        self.assertNotEqual(r['source'], source['url'])
                        self.assertIsNotNone(r['publishedAt'])
                    if attempt:
                        self.assertFalse(pack['changed'])

    def test_sannory_preserves_explicit_trip_day_separate_from_posting(self):
        row = parse_sannory(self.sannory(), CONFIG['url'], CONFIG)[0]
        self.assertEqual((row['date'], row['publishedAt'], row['fish']), ('2026-07-07', '2026-07-09', 'タマン'))
        self.assertEqual(row['ground_text'], '中城')
        self.assertEqual(row['evidence_kind'], 'nearby-report')

    def test_sannory_does_not_promote_title_posting_or_unrelated_places(self):
        self.assertEqual(parse_sannory(self.sannory('釣果情報 タマン 釣場 中城 魚名 タマン'), CONFIG['url'], CONFIG), [])
        self.assertEqual(parse_sannory(self.sannory('令和８年７月７日 釣場 那覇 魚名 タマン'), CONFIG['url'], CONFIG), [])
        self.assertEqual(parse_sannory(self.sannory('令和８年７月１０日 釣場 中城 魚名 タマン'), CONFIG['url'], CONFIG), [])

    def test_new_sources_fail_closed_on_maintenance_html(self):
        for adapter in ['masahiro-list', 'sannory-list']:
            with self.assertRaises(ValueError):
                validate_source('<h1>メンテナンス</h1>', adapter)


if __name__ == '__main__':
    unittest.main()
