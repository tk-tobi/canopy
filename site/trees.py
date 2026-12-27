"""Draw each track as a tree seen from above, the way a planting plan does.

One leaf per topic. The shapes are random but seeded by the track's id, so a tree
looks the same on every page and changes only when topics are added.
"""

from __future__ import annotations

import math
import random
from dataclasses import dataclass
from html import escape

# Foliage: how many lobes a leaf has, and how deep they are cut.
LEAVES = {
    "foundations": (6, 0.12),
    "backend": (5, 0.26),
    "llm": (5, 0.17),
    "agents": (8, 0.2),
    "production": (12, 0.15),
    "solutions": (4, 0.16),
    "data": (7, 0.12),
    "security": (10, 0.24),
    "adtech": (3, 0.18),
    "languages": (6, 0.25),
    "circuits": (9, 0.1),
    "power": (3, 0.12),
    "converters": (4, 0.28),
    "hardware": (6, 0.18),
    "firmware": (8, 0.13),
    "switching": (5, 0.13),
    "routing": (7, 0.2),
    "cloudnet": (9, 0.18),
    "scale": (4, 0.21),
}

# Where each tree stands on the map: wide screens, then narrow ones.
WIDE = {
    "foundations": (125, 288), "backend": (345, 120), "llm": (555, 285), "agents": (765, 118),
    "production": (980, 285), "solutions": (1190, 118),
    "languages": (140, 575), "data": (415, 548), "adtech": (665, 580), "security": (890, 580),
    "circuits": (1165, 520), "power": (1130, 858), "converters": (850, 880), "hardware": (575, 868), "firmware": (300, 885),
    "switching": (215, 1195), "routing": (510, 1218), "cloudnet": (815, 1192), "scale": (1110, 1215),
}
WIDE_BRANCHES = [("foundations", "languages"), ("backend", "data"), ("data", "adtech"), ("production", "security"), ("solutions", "circuits"), ("firmware", "languages"), ("firmware", "switching"), ("power", "scale")]
# Shorter names, for where two trees share the width of a phone.
SHORT = {
    "llm": "LLMs", "production": "Production", "solutions": "Solutions", "data": "Data", "adtech": "Ad tech",
    "converters": "Power electronics", "circuits": "Circuits", "power": "Power",
    "switching": "Switching", "routing": "Routing", "cloudnet": "Cloud and Linux",
}
MAIN = ["foundations", "backend", "llm", "agents", "production", "solutions"]
ELECTRICAL = ["circuits", "power", "converters", "hardware", "firmware"]
NETWORK = ["switching", "routing", "cloudnet", "scale"]
PATHS = [MAIN, ELECTRICAL, NETWORK]
BRANCHES = ["data", "security", "adtech", "languages"]


@dataclass
class Leaf:
    x: float
    y: float
    size: float
    path: str
    branch: str


def radius(count: int) -> float:
    return 48 + 3.9 * count


def blob(x: float, y: float, size: float, lobes: int, depth: float, turn: float) -> str:
    """A closed, smooth outline with evenly spaced lobes."""
    steps = lobes * 4
    points = []
    for i in range(steps):
        angle = 2 * math.pi * i / steps
        r = size * (1 + depth * math.cos(lobes * angle)) / (1 + depth * 0.5)
        points.append((x + r * math.cos(angle + turn), y + r * math.sin(angle + turn)))
    middle = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    start = middle(points[-1], points[0])
    path = f"M{start[0]:.1f} {start[1]:.1f}"
    for i, point in enumerate(points):
        end = middle(point, points[(i + 1) % steps])
        path += f"Q{point[0]:.1f} {point[1]:.1f} {end[0]:.1f} {end[1]:.1f}"
    return path + "Z"


def leaves(track_id: str, count: int, scale: float = 1.0) -> list[Leaf]:
    rng = random.Random(track_id)
    lobes, depth = LEAVES[track_id]
    size = radius(count) * scale
    outer = count if count <= 7 else round(count * 0.68)
    result = []
    for ring, number, reach in ((0, outer, 0.8), (1, count - outer, 0.35)):
        for i in range(number):
            angle = -math.pi / 2 + 2 * math.pi * i / number + rng.uniform(-0.05, 0.05) + ring * math.pi / max(number, 1)
            distance = size * (reach + rng.uniform(-0.02, 0.02))
            x, y = distance * math.cos(angle), distance * math.sin(angle)
            space = math.pi * size * reach / number * 1.02 if number > 1 else size * 0.3
            leaf = min(space, size * (0.25 if ring == 0 else 0.19))
            bend = rng.uniform(-0.3, 0.3)
            cx, cy = x * 0.5 - y * bend, y * 0.5 + x * bend
            result.append(Leaf(x, y, leaf, blob(x, y, leaf, lobes, depth, angle), f"M0 0Q{cx:.1f} {cy:.1f} {x:.1f} {y:.1f}"))
    return result


def crown(track_id: str, count: int, scale: float = 1.0) -> str:
    rng = random.Random(track_id + "crown")
    return blob(0, 0, radius(count) * scale * 1.08, rng.choice((9, 10, 11)), 0.035, rng.uniform(0, 1))


def group(track, scale: float = 1.0) -> str:
    """The drawing itself, centred on 0,0. Leaves carry the topic id, so a script can colour them in."""
    drawn = leaves(track.id, len(track.topics), scale)
    twigs = "".join(f'<path d="{leaf.branch}"/>' for leaf in drawn)
    foliage = "".join(f'<path class="leaf" data-topic="{t.id}" d="{leaf.path}"/>' for t, leaf in zip(track.topics, drawn))
    return (
        f'<path class="crown" d="{crown(track.id, len(track.topics), scale)}"/>'
        f'<g class="twigs">{twigs}</g>{foliage}<circle class="trunk" r="{5 * scale + 1:.1f}"/>'
    )


def small(track, current: str | None = None) -> str:
    """One tree on its own, as decoration beside a topic."""
    r = radius(len(track.topics)) * 1.14
    here = ""
    if current:
        leaf = leaves(track.id, len(track.topics))[[t.id for t in track.topics].index(current)]
        here = f'<circle class="here" cx="{leaf.x:.1f}" cy="{leaf.y:.1f}" r="{leaf.size + 5:.1f}"/>'
    return f'<svg class="tree t-{track.id}" viewBox="{-r:.0f} {-r:.0f} {2 * r:.0f} {2 * r:.0f}" aria-hidden="true">{group(track)}{here}</svg>'


def large(track, href) -> str:
    """The track page's tree: every leaf is a numbered link."""
    scale = 230 / radius(len(track.topics))
    drawn = leaves(track.id, len(track.topics), scale)
    twigs = "".join(f'<path d="{leaf.branch}"/>' for leaf in drawn)
    links = "".join(
        f'<a href="{href(t)}" aria-label="{n}. {escape(t.title)}" data-tip="{escape(t.title)}">'
        f'<path class="leaf" data-topic="{t.id}" d="{leaf.path}"/>'
        f'<text x="{leaf.x:.1f}" y="{leaf.y + 6:.1f}">{n}</text></a>'
        for n, (t, leaf) in enumerate(zip(track.topics, drawn), 1)
    )
    return (
        f'<svg class="tree big t-{track.id}" viewBox="-262 -262 524 524" role="group" aria-label="{escape(track.title)}, one leaf for each topic">'
        f'<path class="crown" d="{crown(track.id, len(track.topics), scale)}"/><g class="twigs">{twigs}</g>'
        f'<circle class="trunk" r="11"/>{links}</svg>'
    )


def curve(a: tuple[float, float], b: tuple[float, float], upright: bool = False) -> str:
    (x1, y1), (x2, y2) = a, b
    if upright:
        return f"M{x1} {y1}C{x1} {(y1 + y2) / 2} {x2} {(y1 + y2) / 2} {x2} {y2}"
    return f"M{x1} {y1}C{(x1 + x2) / 2} {y1} {(x1 + x2) / 2} {y2} {x2} {y2}"


def scene(tracks, places, paths, size, scale, href, name) -> str:
    trees = ""
    for track in tracks:
        x, y = places[track.id]
        r = radius(len(track.topics)) * scale
        days = f"Days {track.days}. " if track.days else ""
        trees += (
            f'<a class="plot t-{track.id}" data-track="{track.id}" href="{href(track)}" aria-label="{escape(track.title)}: {days}{len(track.topics)} topics">'
            f'<g transform="translate({x} {y})"><circle class="ground" r="{r * 1.1:.0f}"/>{group(track, scale)}'
            f'<text class="name" y="{r * 1.1 + 25:.0f}">{escape(SHORT.get(track.id, track.title) if name == 'tall' else track.title)}</text>'
            f'<text class="tally" y="{r * 1.1 + 45:.0f}">{len(track.topics)} topics</text></g></a>'
        )
    lines = "".join(f'<path class="{kind}" d="{d}"/>' for kind, d in paths)
    return f'<svg class="map {name}" viewBox="0 0 {size[0]} {size[1]}" role="group" aria-label="Map of everything to learn"><g class="paths">{lines}</g>{trees}</svg>'


def wide_map(tracks, href) -> str:
    paths = [("branch", curve(WIDE[a], WIDE[b], upright=a != "data")) for a, b in WIDE_BRANCHES]
    paths += [("main", curve(WIDE[a], WIDE[b], upright=a == "circuits")) for row in PATHS for a, b in zip(row, row[1:])]
    return scene(tracks, WIDE, paths, (1310, 1398), 1.0, href, "wide")


def tall_map(tracks, href) -> str:
    order = MAIN + BRANCHES + ELECTRICAL + NETWORK
    places, y = {}, 0.0
    counts = {track.id: len(track.topics) for track in tracks}
    for i, name in enumerate(order):
        r = radius(counts[name]) * 0.82
        y += r + (18 if i == 0 else 26)
        places[name] = (118 if i % 2 == 0 else 282, round(y))
        y += r * 0.62
    paths = [("main" if any({a, b} <= set(row) for row in PATHS) else "branch", curve(places[a], places[b], upright=True)) for a, b in zip(order, order[1:])]
    return scene(tracks, places, paths, (400, round(y + 100)), 0.82, href, "tall")
