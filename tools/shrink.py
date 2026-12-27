"""Makes images web-sized: upright, sRGB, 2000 px at most, no metadata (so no location).
Usage: python tools/shrink.py [folder or files]   Files that are already fine are left alone."""
import hashlib, io, json, sys
from pathlib import Path
from PIL import Image, ImageCms, ImageOps

MAX, LIMIT = 2000, 700_000
paths = [Path(a) for a in sys.argv[1:]] or [Path("images")]
files = [f for p in paths for f in (p.rglob("*") if p.is_dir() else [p])]
for f in files:
    ext = f.suffix.lower()
    if ext not in {".jpg", ".jpeg", ".png", ".webp"}:
        continue
    im = Image.open(f)
    meta = bool(im.getexif()) or any(k in im.info for k in ("exif", "xmp", "XML:com.adobe.xmp", "photoshop", "comment", "icc_profile"))
    if max(im.size) <= MAX and not meta and (f.stat().st_size <= LIMIT or ext == ".png"):
        continue
    before, icc = f.stat().st_size, im.info.get("icc_profile")
    im = ImageOps.exif_transpose(im)
    if icc:
        try:
            mode = "RGBA" if "A" in im.getbands() else "RGB"
            im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile("sRGB"), outputMode=mode)
        except Exception as e:
            print(f"{f}: colour profile not converted ({e})")
    im.thumbnail((MAX, MAX), Image.LANCZOS)
    if ext == ".png":
        clean = Image.new(im.mode, im.size); clean.paste(im)
        if im.mode == "P": clean.putpalette(im.getpalette())
        clean.save(f)
    else:
        im = im.convert("RGB") if ext != ".webp" else im
        for q in (84, 78, 70):
            buf = io.BytesIO()
            im.info.clear()
            im.save(buf, "WEBP" if ext == ".webp" else "JPEG", quality=q, **({} if ext == ".webp" else {"optimize": True, "progressive": True}))
            if buf.tell() <= LIMIT: break
        f.write_bytes(buf.getvalue())
    print(f"{f}: {before//1024} KB -> {f.stat().st_size//1024} KB")

# A smaller copy of each large picture, for phones. The originals above are what opens when you enlarge.
SMALL = 1100
seen = Path("_data/small.json")  # which version of each picture the copy was made from
made = json.loads(seen.read_text()) if seen.exists() else {}
now = {}
for f in sorted(Path("images").rglob("*")):
    if f.suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp"}:
        continue
    out = Path("small") / f.relative_to("images").parent / (f.name + ".webp")
    mark = now[f.as_posix()] = hashlib.sha1(f.read_bytes()).hexdigest()[:12]
    if made.get(f.as_posix()) == mark:
        continue
    out.unlink(missing_ok=True)
    with Image.open(f) as im:
        if im.width < SMALL * 1.15:
            continue
        im = im.convert("RGBA" if "A" in im.getbands() or "transparency" in im.info else "RGB")
        im = im.resize((SMALL, round(im.height * SMALL / im.width)), Image.LANCZOS)
        buf = io.BytesIO(); im.save(buf, "WEBP", quality=80, method=5)
    if buf.tell() < f.stat().st_size * .8:
        out.parent.mkdir(parents=True, exist_ok=True); out.write_bytes(buf.getvalue())

for f in Path("small").rglob("*.webp"):  # copies whose picture is gone
    if "images/" + f.relative_to("small").as_posix()[:-5] not in now:
        f.unlink()
seen.write_text(json.dumps(now, indent=0) + "\n")

# Remember every image's size, so pages keep their shape while images load.
sizes = {}
for f in [*sorted(Path("images").rglob("*")), *sorted(Path("small").rglob("*"))]:
    if f.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}:
        with Image.open(f) as im:
            sizes[f"/{f.as_posix()}"] = list(im.size)
Path("_data/sizes.json").write_text("{\n" + ",\n".join(f"{json.dumps(k)}: {v}" for k, v in sizes.items()) + "\n}\n")
