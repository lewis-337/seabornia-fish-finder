"""Sync the small synchronous search index from reviewed, direct guide methods."""
from pathlib import Path
import json,re
ROOT=Path(__file__).resolve().parents[1]
d=json.loads((ROOT/'data/fishing-guides-v13.json').read_text())
index={k:' '.join(dict.fromkeys(d['profiles'][m['profile']]['title'] for m in v['methods'] if m['scope']=='direct')) for k,v in d['fish'].items()}
p=ROOT/'fishing-guide-v13.js';s=p.read_text();replacement='  // BEGIN GUIDE SEARCH\n  const searchIndex='+json.dumps(index,ensure_ascii=False,separators=(',',':'))+';\n  // END GUIDE SEARCH'
s,count=re.subn(r'  // BEGIN GUIDE SEARCH\n.*?  // END GUIDE SEARCH',lambda _:replacement,s,flags=re.S);assert count==1;p.write_text(s)
