"""Assemble the public site from the reviewed release tree."""
import os
import re
import shutil
from pathlib import Path
from urllib.parse import unquote

base = os.environ.get("PAGES_BASE", "").rstrip("/")
out = Path("publish")
shutil.copytree("site", out)
for first in out.rglob("*.part-00"):
    name = first.name.removesuffix(".part-00")
    with first.with_name(name).open("wb") as target:
        for part in sorted(first.parent.glob(name + ".part-*")):
            with part.open("rb") as source:
                shutil.copyfileobj(source, target)
            part.unlink()

asset_path = re.compile(r"""(?<=[\x22'\x60(])/(?:assets|audio|experiments|saved-audio)/""")
for path in out.rglob("*"):
    if path.suffix in {".js", ".html", ".css", ".json"} and "head-tracking" not in path.parts:
        content = path.read_text()
        content = asset_path.sub(lambda match: base + match[0], content)
        if path.suffix == ".js":
            content = content.replace("Saved to the local project", "Saved in this browser")
            content = content.replace("The same project can read it in another browser.", "Edits belong to this browser.")
        path.write_text(content)
for page in [out / "index.html", *out.glob("experiments/*.html")]:
    contents = page.read_text()
    contents = contents.replace("</head>", f'<script src="{base}/assets/pages-local-saves.js"></script></head>', 1)
    contents = contents.replace('Saved to the local project', 'Saved in this browser')
    page.write_text(contents)
    for url in re.findall(r'(?:src|href)="([^"]+)"', page.read_text()):
        if url.startswith(base + "/assets/"):
            assert (out / unquote(url[len(base)+1:])).is_file(), url
assert sum(p.stat().st_size for p in out.rglob("*") if p.is_file()) < 1_000_000_000
