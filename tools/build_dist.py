"""Copy only the public website files into dist/ for Cloudflare Pages.

Cloudflare's `wrangler pages deploy` uploads a whole folder and has no
ignore file, so private or internal files (logs, .env, tools, docs) must
never be in the folder it uploads. This builds that folder from an allowlist.

Usage:  python tools/build_dist.py
"""
from pathlib import Path
import re
import shutil

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"

# Allowlist: everything else stays out of the deploy.
FILES = ["index.html", "about.html", "services.html", "service.html",
         "resin-flooring.html", "concrete-flooring.html", "waterproofing.html", "paint-works.html",
         "projects.html", "contact.html", "404.html",
         "robots.txt", "sitemap.xml", "_headers", "favicon.ico"]
DIRS = ["assets"]

if DIST.exists():
    shutil.rmtree(DIST)
DIST.mkdir()
for name in FILES:
    shutil.copy2(ROOT / name, DIST / name)
for name in DIRS:
    shutil.copytree(ROOT / name, DIST / name)

# Cloudflare serves about.html at /about, so point every link straight there. Google then sees one
# address per page and no redirects. The source keeps .html so the local preview still works.
PAGE_LINK = re.compile(r"""(["'`])((?:[a-z0-9-]+)|(?:\$\{[a-z]+\.slug\}))\.html(?=["'`?#])""")
def clean(text):
    return PAGE_LINK.sub(lambda m: m[1] + ("/" if m[2] == "index" else "/" + m[2]), text)
for p in [*DIST.glob("*.html"), DIST / "assets/js/layout.js", DIST / "assets/js/data.js", DIST / "assets/js/main.js"]:
    p.write_text(clean(p.read_text(encoding="utf-8")), encoding="utf-8")
    left = PAGE_LINK.findall(p.read_text(encoding="utf-8"))
    assert not left, f"links still using .html in {p.name}: {left}"

count = sum(1 for p in DIST.rglob("*") if p.is_file())
bad = [p for p in DIST.rglob("*") if p.suffix in (".log",) or p.name.startswith(".env")]
assert not bad, f"private files in dist: {bad}"
print(f"dist/ ready: {count} files")
