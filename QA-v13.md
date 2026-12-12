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

## Protected production acceptance

- Source a1ac74412a926ac9975fd5329828455bd34dc4e9; Vercel production dpl_GUPCds3xjFpcYDYDy5MmYRJ49VRx is Ready. The existing owner URL remains https://sff-fishing-app-lewis-337s-projects.vercel.app/ . Whole-project authentication remains all deployments. Signed-out root, guide catalogue and owner gateway return401.
- The signed-in owner browser opened the fish guide, its method selector, nearby knot link and the setup illustration in the existing image viewer. All21 versioned runtime/catalogue/diagram paths returned200 and matched local SHA256 hashes. The actual catalogue has141 entries,107 references and21 method profiles; the active worker cache is seabornia-v13.
- The3 original/private record stores were hashed in the browser before the production update and after the guide/illustration checks. Hashes match; private contents were not copied into the receipt. No synthetic personal records were inserted into the owner session.
- Build workflow48913508696 completed successfully.91Node/61Python,24guide browser groups,8installed-v12 upgrade/offline groups,27core browser groups and8zero-violation guide accessibility screens are recorded. Physical iPhone operation remains unverified.
- No provider credentials, hosting protection, new subscription, paid image service, fishing location coordinates or marina permissions were changed. Current agency notices remain authoritative at the time of fishing.
