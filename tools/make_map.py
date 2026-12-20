"""Builds assets/img/coverage-map.svg: a real map of East Africa from Natural Earth borders.

Run from the site folder:  python tools/make_map.py
Data: tools/data/countries-50m.json (world-atlas 2.0.2, Natural Earth 1:50m, public domain).
Pins use published coordinates and are checked to fall inside their country's border.
"""
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOPO = json.loads((ROOT / "tools/data/countries-50m.json").read_text(encoding="utf-8"))

# Map window (degrees) and size
LON_MIN, LON_MAX, LAT_MIN, LAT_MAX = 27.5, 52.5, -12.5, 15.5
W = 760
K = W / ((LON_MAX - LON_MIN) * math.cos(math.radians(1.5)))  # equirectangular, true scale near the equator
H = round((LAT_MAX - LAT_MIN) * K)


def xy(lon, lat):
    return ((lon - LON_MIN) * K * math.cos(math.radians(1.5)), (LAT_MAX - lat) * K)


# --- decode TopoJSON arcs (quantized, delta-encoded) ---
sx, sy = TOPO["transform"]["scale"]
tx, ty = TOPO["transform"]["translate"]
ARCS = []
for arc in TOPO["arcs"]:
    x = y = 0
    pts = []
    for dx, dy in arc:
        x += dx
        y += dy
        pts.append((x * sx + tx, y * sy + ty))
    ARCS.append(pts)


def arc_points(i):
    return ARCS[i] if i >= 0 else ARCS[~i][::-1]


def ring_points(ring):
    pts = []
    for i in ring:
        a = arc_points(i)
        pts.extend(a if not pts else a[1:])
    return pts


def polygons(geom):
    return [geom["arcs"]] if geom["type"] == "Polygon" else geom["arcs"]


GEOMS = {}
for g in TOPO["objects"]["countries"]["geometries"]:
    name = g.get("properties", {}).get("name")
    if name and g["type"] in ("Polygon", "MultiPolygon"):
        GEOMS[name] = g

SERVED = {"Kenya", "Uganda", "Tanzania", "Rwanda", "Somalia", "Ethiopia"}
MERGE = {"Somaliland": "Somalia"}  # Natural Earth splits Somaliland out; VisCote's profile names Somalia


def country_rings(name):
    names = [name] + [k for k, v in MERGE.items() if v == name]
    out = []
    for n in names:
        for poly in polygons(GEOMS[n]):
            out.append([ring_points(r) for r in poly])
    return out


def in_ring(lon, lat, ring):
    inside = False
    for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
        if (y1 > lat) != (y2 > lat) and lon < (x2 - x1) * (lat - y1) / (y2 - y1) + x1:
            inside = not inside
    return inside


def in_country(lon, lat, name):
    return any(in_ring(lon, lat, poly[0]) and not any(in_ring(lon, lat, h) for h in poly[1:]) for poly in country_rings(name))


def visible(rings):
    return any(LON_MIN - 3 < lon < LON_MAX + 3 and LAT_MIN - 3 < lat < LAT_MAX + 3 for poly in rings for ring in poly for lon, lat in ring[::5])


def path_d(points):
    """SVG path; drops points closer than ~0.9px to the last kept one (invisible detail, smaller file)."""
    kept = []
    for lon, lat in points:
        x, y = xy(lon, lat)
        if not kept or abs(x - kept[-1][0]) + abs(y - kept[-1][1]) > 0.9:
            kept.append((x, y))
    end = xy(*points[-1])
    if kept[-1] != end:
        kept.append(end)
    return "M" + "L".join(f"{x:.0f},{y:.0f}" if abs(x - round(x)) < .25 else f"{x:.1f},{y:.1f}" for x, y in kept)


# --- pins: published coordinates (Wikipedia / GeoNames), country they must fall in ---
PINS = [
    # label, lon, lat, country, label dx, dy, anchor, kind
    ("Nairobi · HQ", 36.800, -1.267, "Kenya", 12, 16, "start", "hq"),
    ("Nyeri", 36.950, -0.417, "Kenya", 10, -6, "start", "site"),
    ("Tilisi", 36.642, -1.114, "Kenya", -10, -4, "end", "site"),
    ("Mombasa", 39.667, -4.050, "Kenya", 10, 5, "start", "site"),
    ("Chwele", 34.579, 0.737, "Kenya", -10, -4, "end", "site"),
    ("Kampala", 32.581, 0.314, "Uganda", -10, 14, "end", "site"),
]
for label, lon, lat, country, *_ in PINS:
    assert in_country(lon, lat, country), f"{label} ({lat}, {lon}) is not inside {country}"

# Country label positions (lon, lat), placed inside each country by eye and checked below
LABELS = {
    "Ethiopia": (39.2, 8.3), "Somalia": (46.2, 4.3), "Kenya": (38.3, 2.0),
    "Uganda": (32.4, 2.0), "Rwanda": (29.9, -1.9), "Tanzania": (34.8, -6.2),
}
for c, (lon, lat) in LABELS.items():
    assert in_country(lon, lat, c), f"label for {c} falls outside it"

# --- borders: every arc once; skip the Somalia/Somaliland line so Somalia reads as one country ---
arc_users = {}
for name, g in GEOMS.items():
    for poly in polygons(g):
        for ring in poly:
            for i in ring:
                arc_users.setdefault(i if i >= 0 else ~i, set()).add(MERGE.get(name, name))
border_d = []
for i, users in arc_users.items():
    if len(users) == 1 and any(MERGE.get(n, n) == "Somalia" for n in users) and \
       {"Somalia", "Somaliland"} <= {n for n, g in GEOMS.items() for poly in polygons(g) for r in poly for a in r if (a if a >= 0 else ~a) == i}:
        continue  # internal Somalia/Somaliland edge
    pts = ARCS[i]
    if any(LON_MIN - 3 < lon < LON_MAX + 3 and LAT_MIN - 3 < lat < LAT_MAX + 3 for lon, lat in pts):
        border_d.append(path_d(pts))

# --- assemble SVG ---
out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" '
       'aria-labelledby="t d"><title id="t">Where VisCote\' works</title>'
       '<desc id="d">Map of East Africa. Kenya, Uganda, Tanzania, Rwanda, Somalia and Ethiopia are highlighted. '
       'Pins mark the Nairobi head office and project sites in Nyeri, Tilisi, Mombasa, Chwele and Kampala.</desc>',
       '<style>.land{fill:#1a2d52}.served{fill:#24418f}.kenya{fill:#3a5be0}.b{fill:none;stroke:#7d8fc4;stroke-width:.7;stroke-linejoin:round;opacity:.55}'
       '.c{font:600 12px "IBM Plex Mono",ui-monospace,Consolas,monospace;letter-spacing:.08em;fill:#fff}'
       '.p{font:500 11px "IBM Plex Mono",ui-monospace,Consolas,monospace;fill:#dfe5ff}'
       '.hq{font:600 12px "IBM Plex Mono",ui-monospace,Consolas,monospace;fill:#fff}'
       '.n{font:400 10px "IBM Plex Mono",ui-monospace,Consolas,monospace;fill:#8a98c4;letter-spacing:.06em}</style>',
       f'<rect width="{W}" height="{H}" fill="#0c1e3a"/>']
for name in GEOMS:
    if name in MERGE:
        continue
    rings = country_rings(name)
    if not visible(rings):
        continue
    cls = "kenya" if name == "Kenya" else "served" if name in SERVED else "land"
    d = "".join(path_d(r) + "Z" for poly in rings for r in poly)
    out.append(f'<path class="{cls}" d="{d}" fill-rule="evenodd"/>')
out.append(f'<path class="b" d="{"".join(border_d)}"/>')
for c, (lon, lat) in LABELS.items():
    x, y = xy(lon, lat)
    out.append(f'<text class="c" x="{x:.0f}" y="{y:.0f}" text-anchor="middle">{c.upper()}</text>')
for label, lon, lat, country, dx, dy, anchor, kind in PINS:
    x, y = xy(lon, lat)
    if kind == "hq":
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="11" fill="#9b1c1f" opacity=".35"/>'
                   f'<circle cx="{x:.1f}" cy="{y:.1f}" r="5.5" fill="#9b1c1f" stroke="#fff" stroke-width="2"/>')
        out.append(f'<text class="hq" x="{x + dx:.0f}" y="{y + dy:.0f}" text-anchor="{anchor}">{label.upper()}</text>')
    else:
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="3.6" fill="#ff8a8d" stroke="#0c1e3a" stroke-width="1.4"/>')
        out.append(f'<text class="p" x="{x + dx:.0f}" y="{y + dy:.0f}" text-anchor="{anchor}">{label}</text>')
out.append(f'<text class="n" x="10" y="{H - 10}">NATURAL EARTH BORDERS · EQUIRECTANGULAR</text>')
out.append("</svg>")

dest = ROOT / "assets/img/coverage-map.svg"
dest.write_text("".join(out), encoding="utf-8")
print(f"wrote {dest.relative_to(ROOT)} ({dest.stat().st_size // 1024} KB, {W}x{H}); all pins and labels inside their countries")


# --- GeoJSON of the six served countries for the interactive (Leaflet) map ---
def simplify(ring, tol=0.02):
    kept = [ring[0]]
    for lon, lat in ring[1:-1]:
        if abs(lon - kept[-1][0]) + abs(lat - kept[-1][1]) > tol:
            kept.append((lon, lat))
    kept.append(ring[-1])
    return [[round(lon, 3), round(lat, 3)] for lon, lat in kept]


features = []
for name in sorted(SERVED):
    polys = [[simplify(r) for r in poly] for poly in country_rings(name)]
    features.append({"type": "Feature", "properties": {"name": name, "hq": name == "Kenya"},
                     "geometry": {"type": "MultiPolygon", "coordinates": polys}})
gj = ROOT / "assets/data/served-countries.geojson"
gj.parent.mkdir(parents=True, exist_ok=True)
gj.write_text(json.dumps({"type": "FeatureCollection", "features": features}, separators=(",", ":")), encoding="utf-8")
print(f"wrote {gj.relative_to(ROOT)} ({gj.stat().st_size // 1024} KB)")
