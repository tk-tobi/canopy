"""Rules the content has to keep, and proof that every lab can be solved."""

import asyncio
import re
import sys
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(ROOT / "site"), str(ROOT / "site" / "static")]

import build  # noqa: E402
import content  # noqa: E402
import harness  # noqa: E402
import trees  # noqa: E402

LIBRARY = content.load()
TOPICS = list(LIBRARY.topics.values())
PYTHON = [lab for lab in LIBRARY.labs if lab.kind == "python"]
SQL = [lab for lab in LIBRARY.labs if lab.kind == "sql"]
by_id = lambda item: item.id


def test_ids_are_unique():
    ids = [t.id for track in LIBRARY.tracks for t in track.topics]
    assert [i for i, n in Counter(ids).items() if n > 1] == []
    cards = [c.id for t in TOPICS for c in t.cards]
    assert len(cards) == len(set(cards))


@pytest.mark.parametrize("topic", TOPICS, ids=by_id)
def test_topic_is_complete(topic):
    assert topic.why and topic.drill and topic.drill_mins
    assert len(topic.can) == 3
    assert len(topic.cards) == 3
    assert any(r.core for r in topic.resources), "needs a free resource to start with"
    urls = [r.url for r in topic.resources]
    assert len(urls) == len(set(urls))
    assert all(u.startswith(("https://", "http://flaws", "http://mocha-java")) for u in urls)
    assert all(need in LIBRARY.topics for need in topic.needs)


def test_nothing_builds_on_itself():
    done, path = set(), []

    def visit(name):
        assert name not in path, f"goes round in a circle: {' > '.join([*path, name])}"
        if name in done:
            return
        path.append(name)
        for need in LIBRARY.topics[name].needs:
            visit(need)
        done.add(path.pop())

    for topic in TOPICS:
        visit(topic.id)


def test_quests_use_real_topics():
    for quest in LIBRARY.quests:
        assert quest.uses and all(name in LIBRARY.topics for name in quest.uses)
        assert len(quest.steps) >= 4 and quest.done and quest.stretch and quest.hours


def test_every_track_has_a_place_on_the_map():
    names = {track.id for track in LIBRARY.tracks}
    assert names == set(trees.WIDE) == set(trees.LEAVES) == set(sum(trees.PATHS, trees.BRANCHES))
    stored = re.search(r"const TRACKS = \[(.*?)\]", (ROOT / "site/static/store.js").read_text())[1]
    assert re.findall(r'"([\w-]+)"', stored) == [track.id for track in LIBRARY.tracks]


def test_every_exam_objective_has_a_topic():
    goals = [goal for domain in LIBRARY.exam.domains for goal in domain.goals]
    covered = {goal for topic in TOPICS for goal in topic.ccna}
    assert len(goals) == len(set(goals)) == 29
    assert covered == set(goals)
    assert sum(int(domain.weight.rstrip("%")) for domain in LIBRARY.exam.domains) == 100


@pytest.mark.parametrize("lab", PYTHON, ids=by_id)
def test_python_lab(lab):
    solved = asyncio.run(harness.grade(lab.code["solution"], lab.code["checks"]))
    assert solved["error"] is None
    assert [c for c in solved["checks"] if not c["ok"]] == []
    assert len(solved["checks"]) >= 3
    started = asyncio.run(harness.grade(lab.code["starter"], lab.code["checks"]))
    assert started["error"] is None, "the starting point should at least run"
    assert any(not c["ok"] for c in started["checks"]), "the starting point already passes"


def plain(cell):
    return str(float(cell)) if cell is not None and re.fullmatch(r"-?\d+(\.\d+)?", cell) else cell


@pytest.mark.parametrize("lab", SQL, ids=by_id)
def test_sql_lab(lab):
    rows = lambda query: sorted([[plain(c) for c in row] for row in build.sql_rows(lab, query)["rows"]], key=str)
    assert rows(lab.code["solution"]) == rows(lab.code["solution"]) != []
    assert rows(lab.code["solution"]) != rows(lab.code["starter"]), "the starting point is already right"


def test_grader_explains_mistakes():
    run = lambda source: asyncio.run(harness.grade(source, "# check: one\nassert f() == 1, 'should be 1'"))
    assert "line 2" in run("def f():\n    return (")["error"]
    assert run("def f():\n    return 2")["checks"][0]["why"] == "should be 1"
    assert "ZeroDivisionError on line 2" in run("def f():\n    return 1 / 0")["checks"][0]["why"]


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.ids, self.links, self.headings = [], [], 0
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.append(attrs["id"])
        self.headings += tag == "h1"
        for name in ("href", "src", "action"):
            if name in attrs:
                self.links.append(attrs[name])


@pytest.fixture(scope="session")
def built(tmp_path_factory):
    return build.build(tmp_path_factory.mktemp("site") / "canopy")


def test_built_pages_hold_together(built):
    pages = {path: Page(path.read_text()) for path in built.rglob("*.html")}
    parts = (LIBRARY.tracks, TOPICS, LIBRARY.quests, LIBRARY.labs)
    assert len(pages) == sum(map(len, parts)) + 9  # and the nine pages in the menu, or like them
    for path, page in pages.items():
        assert len(page.ids) == len(set(page.ids)), f"{path.name} repeats an id"
        assert page.headings == 1 or path.name in ("session.html",), f"{path.name} has {page.headings} main headings"
        for link in page.links:
            if re.match(r"(https?|data|mailto):", link) or link.startswith("/canopy/"):
                continue
            name, _, anchor = link.partition("#")
            target = (path.parent / name.partition("?")[0]).resolve() if name else path
            assert target.exists(), f"{path.name} links to {link}, which is not there"
            if anchor:
                assert anchor in pages[target].ids, f"{path.name} links to {link}, but there is no such place"


def test_bad_lines_are_refused(tmp_path):
    bad = tmp_path / "x.md"
    bad.write_text("# x: X\n\n## a: A\nWhy.\n\n- [Title](https://a.b) by Someone | reed 5m | note\n")
    with pytest.raises(ValueError, match="cannot read this resource"):
        content.read_track(bad)
