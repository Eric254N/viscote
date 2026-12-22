"""Copy only the public website files into dist/ for Cloudflare Pages.

Cloudflare's `wrangler pages deploy` uploads a whole folder and has no
ignore file, so private or internal files (logs, .env, tools, docs) must
never be in the folder it uploads. This builds that folder from an allowlist.

Usage:  python tools/build_dist.py
"""
from pathlib import Path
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

count = sum(1 for p in DIST.rglob("*") if p.is_file())
bad = [p for p in DIST.rglob("*") if p.suffix in (".log",) or p.name.startswith(".env")]
assert not bad, f"private files in dist: {bad}"
print(f"dist/ ready: {count} files")
