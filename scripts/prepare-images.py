"""Generate static responsive derivatives of the existing portrait, with no external network."""
from pathlib import Path
import hashlib
import json
import shutil
import tempfile
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "static" / "ar.jpeg"
DEST = ROOT / ".generated-profile"
NAMES = {
    (240, "JPEG"): "arun-rathore-ai-engineer-240.jpeg",
    (480, "JPEG"): "arun-rathore-ai-engineer.jpeg",
    (240, "WEBP"): "arun-rathore-ai-engineer-240.webp",
    (480, "WEBP"): "arun-rathore-ai-engineer-480.webp",
}
if json.loads((ROOT / "config" / "site.json").read_text(encoding="utf-8")).get("portraitEnabled") is False:
    if DEST.exists():
        shutil.rmtree(DEST)
    print("Profile portrait disabled; no image derivatives generated.")
    raise SystemExit(0)
source_bytes = SOURCE.read_bytes()
with tempfile.TemporaryDirectory(dir=ROOT, prefix=".profile-build-") as tmp:
    work = Path(tmp)
    files = {}
    with Image.open(SOURCE) as original:
        image = ImageOps.exif_transpose(original).convert("RGB")
        for (size, fmt), name in NAMES.items():
            square = ImageOps.fit(image, (size, size), Image.Resampling.LANCZOS, centering=(0.5, 0.5))
            # Preserve oriented pixels, but do not propagate EXIF, XMP, comments or other metadata.
            square.info.clear()
            output = work / name
            if fmt == "JPEG":
                square.save(output, format=fmt, quality=85, optimize=True, progressive=True)
            else:
                square.save(output, format=fmt, quality=83, method=6)
            with Image.open(output) as check:
                check.load()
                assert check.size == (size, size) and check.format == fmt, name
                if len(check.getexif()) or any(k.lower() in {"exif", "xmp", "xml:com.adobe.xmp", "comment", "iptc", "photoshop"} for k in check.info):
                    raise ValueError(f"Unexpected embedded metadata in public portrait: {name}")
            data = output.read_bytes()
            if len(data) >= len(source_bytes) or len(data) > 150_000:
                raise ValueError(f"Portrait derivative exceeds size budget: {name}: {len(data)}")
            files[name] = {"bytes": len(data), "width": size, "height": size, "format": fmt, "sha256": hashlib.sha256(data).hexdigest()}
    manifest = {"sourceSha256": hashlib.sha256(source_bytes).hexdigest(), "sourceBytes": len(source_bytes), "files": files}
    (work / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    if DEST.exists():
        shutil.rmtree(DEST)
    shutil.copytree(work, DEST)
    print(json.dumps(manifest, indent=2))
