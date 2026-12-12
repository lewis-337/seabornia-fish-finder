# v13 fishing guide acceptance

See FISHING-GUIDE-AUDIT-v13.md for source scope, editorial limits and test coverage. Data is canonical in data/fishing-guides-v13.json; source and checked-date links are visible inside each guide.

User flow: 魚種図鑑 → 魚を選択 → 釣り方・道具・組み方. Multiple verified methods have a selector. Checkboxes support preparation on the current screen, diagrams open in the image viewer, and references distinguish dedicated from related/withheld guidance. Search recognizes newly verified methods such as テキサス without requiring a guide to have been opened first.

Commands:

```sh
python3 scripts/build_guide_search.py
python3 scripts/draw_rigs_v13.py
.venv/bin/python -m unittest discover -s tests -v
node --test tests/*.cjs
SEABORNIA_PLAYWRIGHT=/path/to/playwright node scripts/check_guides_v13.cjs
SEABORNIA_PLAYWRIGHT=/path/to/playwright node scripts/check_upgrade_v13.cjs
python3 scripts/build_site.py
python3 scripts/deploy_owner_site.py
```

Publication receipt follows actual deployment. No new provider account, subscription or paid imagery is needed.
