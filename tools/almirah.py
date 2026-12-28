"""Checks the almirah: every thing in _data/almirah.yml is hidden somewhere, every hidden link leads to a thing, and "where" is right.
Usage: python3 tools/almirah.py <folder of the built site>"""
import re, sys, yaml
from pathlib import Path
site = Path(sys.argv[1]); things = {t["id"]: t for t in yaml.safe_load(Path("_data/almirah.yml").read_text())["things"]}
seen = {}
for f in site.rglob("*.html"):
    page = "/" + f.relative_to(site).as_posix().replace("index.html", "")
    for i in re.findall(r'href="/almirah/#([\w-]+)"', f.read_text()):
        seen.setdefault(i, set()).add(page)
bad = [f"{i}: not hidden anywhere" for i in things if i not in seen] + [f"{i}: linked on {p} but not in the list" for i, p in seen.items() if i not in things]
bad += [f"{i}: should be on {t['where']}, is on {sorted(seen[i])[:4]}" for i, t in things.items() if i in seen and t["where"] not in seen[i]]
print("\n".join(bad) or f"All {len(things)} things can be found."); sys.exit(bool(bad))
