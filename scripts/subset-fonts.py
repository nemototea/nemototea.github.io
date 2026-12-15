"""Build the site's WOFF2 files from Fontsource's unmodified distribution."""
from pathlib import Path
import sys

from fontTools import subset

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1]) / "@fontsource" / "zen-kaku-gothic-new" / "files"
dest = root / "assets" / "fonts"
# Include kana, punctuation and the kanji used on the site, including UI strings.
pages = list(root.rglob("index.html")) + list((root / "assets").rglob("*.js"))
chars = set(range(0x3000, 0x3100)) | set(range(0xFF01, 0xFFF0))
for page in pages:
    if "node_modules" not in page.parts and "vendor" not in page.parts and "presentation" not in page.parts:
        chars.update(ord(c) for c in page.read_text(encoding="utf-8") if ord(c) > 255)

for weight in (400, 500, 700):
    name = f"zen-kaku-gothic-new-{weight}"
    (dest / f"{name}.woff2").write_bytes((source / f"zen-kaku-gothic-new-latin-{weight}-normal.woff2").read_bytes())
    subset.main([
        str(source / f"zen-kaku-gothic-new-japanese-{weight}-normal.woff2"),
        "--unicodes=" + ",".join(f"{c:X}" for c in sorted(chars)),
        "--flavor=woff2",
        f"--output-file={dest / (name + '-ja.woff2')}",
    ])
