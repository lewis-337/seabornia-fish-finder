"""Bundle the owner app for the SSO-protected sff-fishing-app Vercel project only."""
from pathlib import Path
import argparse
import json
import runpy
import shutil

ROOT = Path(__file__).resolve().parents[1]


def build(destination):
    out = Path(destination).resolve()
    out.mkdir(parents=True, exist_ok=False)
    runpy.run_path(str(ROOT / 'scripts/build_site.py'))
    shutil.copytree(ROOT / 'dist', out, dirs_exist_ok=True)
    for name in ['api/owner-chat.js', 'api/public-feed.js', 'server/owner-chat-gateway.cjs']:
        target = out / name
        target.parent.mkdir(exist_ok=True, parents=True)
        shutil.copy2(ROOT / name, target)
    (out / 'data/chat-config-v11.json').write_text(json.dumps({
        'enabled': True, 'auth': 'session',
        'endpoint': '/api/owner-chat',
    }, indent=2) + '\n')
    # Keep the public collector feeds on their original /data URLs for installed apps.
    data = out / 'data'
    files = [data / name for name in (
        'latest.json', 'conditions.json', 'tides.json', 'marinas.json',
        'marina-forecast-grid.json', 'fish-name-review.json', 'offline-packs.json',
    )]
    files += sorted((data / 'marinas').glob('*.json'))
    files += sorted((data / 'tide-stations').glob('*.json'))
    rewrites = []
    for path in files:
        name = path.relative_to(data).as_posix()
        backup = out / 'feed-backup' / name
        backup.parent.mkdir(parents=True, exist_ok=True)
        path.rename(backup)
        rewrites.append({'source': '/data/' + name, 'destination': '/api/public-feed?file=' + name})
    (out / 'server/public-feed-files.json').write_text(json.dumps([p.relative_to(data).as_posix() for p in files]))
    (out / 'vercel.json').write_text(json.dumps({
        '$schema': 'https://openapi.vercel.sh/vercel.json', 'framework': None,
        'functions': {'api/owner-chat.js': {'maxDuration': 70}},
        'rewrites': rewrites,
        'headers': [{'source': '/feed-backup/:path*', 'headers': [
            {'key': 'Cache-Control', 'value': 'no-store'},
            {'key': 'X-Seabornia-Cache', 'value': 'offline'},
        ]}],
    }, indent=2) + '\n')
    (out / 'package.json').write_text(json.dumps({
        'name': 'sff-owner-app', 'private': True, 'engines': {'node': '22.x'},
    }, indent=2) + '\n')
    (out / '.vercelignore').write_text('.env\n.env.*\n.vercel\nnode_modules\n')
    return out


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destination')
    print(build(parser.parse_args().destination))
