"""Package only browser assets for GitHub Pages; never publish repository internals."""
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'dist'
if OUT.exists():
    shutil.rmtree(OUT)  # Generated, ignored output only; prevent publishing stale releases.
OUT.mkdir()
for name in ['index.html', 'styles-v13.css', 'app-v13.js', 'fishing-guide-v13.js', 'chat-v11.css', 'fishing-chat-core-v11.js', 'fishing-chat-ui-v11.2.js', 'marina-core-v10.js', 'marina-discovery-v12.js', 'basemap-v10.js', 'fish-areas-v10.js', 'map-gestures.js', 'trip-conditions-v12.js', 'trip-ui-v12.js', 'trip-state-v12.js', 'public-data-v12.js', 'sw.js', 'manifest.webmanifest', '.nojekyll']:
    shutil.copy2(ROOT / name, OUT / name)
for name in ['data', 'icons', 'images', 'vendor']:
    shutil.copytree(ROOT / name, OUT / name, dirs_exist_ok=True)
print('Static app ready in dist/')
