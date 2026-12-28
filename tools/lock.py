"""Put a project page (and its deep dive) behind a password.

  python3 tools/lock.py <private folder> <page name> "<password>"     lock it
  python3 tools/lock.py --open <page name> "<password>" <folder>      get the source back

The private folder holds the page exactly as it would sit in this repository
(_projects/<name>.md, _deep/<name>.md, images/...). It must never be committed.
Everything goes into assets/locked/<name>.bin, encrypted (AES-256-GCM, key from PBKDF2).
The page in _projects/ is only a front door: title, a line, and `locked: true`.
"""
import base64, html, json, os, re, shutil, struct, subprocess, sys, tempfile, zipfile, io
from pathlib import Path
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.hashes import SHA256
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
ROUNDS = 600_000
REPO = Path(__file__).resolve().parent.parent
TYPES = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".json": "application/json"}
key = lambda pw, salt: PBKDF2HMAC(SHA256(), 32, salt, ROUNDS).derive(pw.strip().lower().encode())
def unpack(raw, pw):
    data = AESGCM(key(pw, raw[:16])).decrypt(raw[16:28], raw[28:], None)
    n = struct.unpack(">I", data[:4])[0]
    return json.loads(data[4:4 + n]), data[4 + n:]
if sys.argv[1] == "--open":
    _, _, name, pw, out = sys.argv
    head, rest = unpack((REPO / f"assets/locked/{name}.bin").read_bytes(), pw)
    zipfile.ZipFile(io.BytesIO(rest[-head["source"]:])).extractall(out); print("opened into", out); sys.exit()
src, name, pw = Path(sys.argv[1]).resolve(), sys.argv[2], sys.argv[3]
with tempfile.TemporaryDirectory() as t:
    t = Path(t); shutil.copytree(REPO, t / "site", ignore=shutil.ignore_patterns(".git", "_site")); shutil.copytree(src, t / "site", dirs_exist_ok=True)
    subprocess.run([sys.executable, "tools/shrink.py", "images"], cwd=t / "site", check=True, stdout=subprocess.DEVNULL)
    subprocess.run(["/usr/bin/ruby", "/usr/bin/jekyll", "build", "-q", "-s", ".", "-d", str(t / "out"), "--disable-disk-cache"], cwd=t / "site", check=True)
    pages, files, blob = {}, [], b""
    for kind in ("work", "deep"):
        f = t / "out" / kind / name / "index.html"
        if not f.exists(): continue
        s = f.read_text(); a = s.index('<div class="body'); a = s.index(">", a) + 1
        b = min(x for x in (s.find('<p class="deeper"', a), s.find('<section class="connected"', a), s.find('<p class="next"', a), s.find('</article>', a)) if x > 0)
        s = s[a:s.rindex("</div>", a, b)]
        s = re.sub(r'\s(srcset|sizes)="[^"]*"', "", s)
        own = {"/" + p.relative_to(src).as_posix() for p in src.rglob("*") if p.suffix.lower() in TYPES}
        for u in own:
            if f'"{u}"' in s:
                if u not in [x["path"] for x in files]:
                    d = (t / "site" / u[1:]).read_bytes(); files.append({"path": u, "type": TYPES[Path(u).suffix.lower()], "size": len(d)}); blob += d
                s = s.replace(f'data-lines="{u}"', f'data-file="{u}"').replace(f'href="{u}"', f'data-href="{u}"').replace(f'src="{u}"', f'data-src="{u}"')
        pages[kind] = s
z = io.BytesIO()
with zipfile.ZipFile(z, "w", zipfile.ZIP_STORED) as q:
    for p in sorted(src.rglob("*")):
        if p.is_file(): q.write(p, p.relative_to(src))
source = z.getvalue(); head = json.dumps({"pages": pages, "files": files, "source": len(source)}).encode()
salt, iv = os.urandom(16), os.urandom(12)
out = REPO / f"assets/locked/{name}.bin"; out.parent.mkdir(exist_ok=True)
out.write_bytes(salt + iv + AESGCM(key(pw, salt)).encrypt(iv, struct.pack(">I", len(head)) + head + blob + source, None))
assert unpack(out.read_bytes(), pw)[0]["pages"].keys() == pages.keys()
print(out.relative_to(REPO), round(out.stat().st_size / 1e6, 2), "MB,", len(files), "pictures,", ", ".join(pages))
