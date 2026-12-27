#!/usr/bin/env python3
"""Build the site from content/ into _site/."""

from __future__ import annotations

import json
import shutil
import sys
from pathlib import Path

import duckdb
from jinja2 import Environment, FileSystemLoader, StrictUndefined
from markdown_it import MarkdownIt
from markupsafe import Markup

sys.path.insert(0, str(Path(__file__).resolve().parent))
import content  # noqa: E402
import trees  # noqa: E402

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / "_site"
REPO = "https://github.com/tk-tobi/canopy"

md = MarkdownIt("commonmark", {"html": False})


def inline(text: str) -> Markup:
    return Markup(md.renderInline(text))


def block(text: str) -> Markup:
    return Markup(md.render(text))


def duration(mins: int) -> str:
    """90 -> '1 h 30 min'. Long estimates are rounded, because they are only estimates."""
    if mins < 60:
        return f"{mins} min"
    if mins >= 600:
        return f"{round(mins / 60)} h"
    hours, rest = divmod(mins, 60)
    return f"{hours} h" + (f" {rest} min" if rest else "")


def json_script(value) -> Markup:
    """JSON that is safe inside a <script> element."""
    return Markup(json.dumps(value, ensure_ascii=False).replace("<", "\\u003c"))


def sql_rows(lab: content.Lab, query: str) -> dict:
    """Run a query on the lab's tables. Every cell comes back as text, as it does in the browser."""
    with duckdb.connect() as db:
        db.execute(lab.code["setup"])
        db.execute(f"CREATE TEMP TABLE answer AS {query}")
        result = db.execute("SELECT COLUMNS(*)::VARCHAR FROM answer")
        return {"columns": [c[0] for c in result.description], "rows": [list(r) for r in result.fetchall()]}


def sql_tables(lab: content.Lab) -> list[dict]:
    with duckdb.connect() as db:
        db.execute(lab.code["setup"])
        names = [row[0] for row in db.execute("SELECT table_name FROM duckdb_tables() ORDER BY table_oid").fetchall()]
        tables = []
        for name in names:
            result = db.execute(f'SELECT COLUMNS(*)::VARCHAR FROM "{name}"')
            tables.append({"name": name, "columns": [c[0] for c in result.description], "rows": result.fetchall()})
        return tables


def catalog(library: content.Library) -> dict:
    """What the scripts need to plan sessions, forecasts and reviews."""
    return {
        "tracks": [{"id": t.id, "title": t.title, "days": t.days, "path": t.path, "topics": [x.id for x in t.topics]} for t in library.tracks],
        "topics": {
            t.id: {
                "title": t.title,
                "track": t.track.id,
                "needs": t.needs,
                **({"ccna": t.ccna} if t.ccna else {}),
                "core": t.core_mins,
                "all": t.all_mins,
                "can": [content.short_id(t.id, c) for c in t.can],
                "res": [{"id": r.id, "title": r.title, "url": r.url, "by": r.by, "kind": r.kind, "mins": r.mins, "core": r.core, "paid": r.paid, "note": str(inline(r.note))} for r in t.resources],
                "drill": t.drill_mins,
                "drillText": str(inline(t.drill)),
                "cards": [c.id for c in t.cards],
                "labs": [{"id": lab.id, "title": lab.title, "mins": lab.mins, "kind": lab.kind} for lab in t.labs],
            }
            for t in library.topics.values()
        },
        "quests": {q.id: {"title": q.title, "track": q.track, "steps": len(q.steps)} for q in library.quests},
    }


def build(out: Path = OUT) -> Path:
    library = content.load()
    env = Environment(loader=FileSystemLoader(HERE / "templates"), autoescape=True, undefined=StrictUndefined, trim_blocks=True, lstrip_blocks=True)
    env.filters.update(inline=inline, block=block, duration=duration, short_id=content.short_id)
    env.globals.update(lib=library, kinds=content.KINDS, repo=REPO, trees=trees, Markup=Markup)

    if out.exists():
        shutil.rmtree(out)
    shutil.copytree(HERE / "static", out / "assets", ignore=shutil.ignore_patterns("__pycache__"))
    (out / ".nojekyll").touch()

    def page(path: str, template: str, **values) -> None:
        depth = path.count("/")
        target = out / path
        target.parent.mkdir(parents=True, exist_ok=True)
        html = env.get_template(template).render(root="../" * depth or "./", path=path, **values)
        target.write_text(html, encoding="utf-8")

    page("index.html", "home.html",
         wide=Markup(trees.wide_map(library.tracks, lambda t: f"track/{t.id}.html")),
         tall=Markup(trees.tall_map(library.tracks, lambda t: f"track/{t.id}.html")))
    for name in ("session", "review", "plan", "library", "labs", "about", "ccna"):
        page(f"{name}.html", f"{name}.html")
    page("404.html", "404.html")

    for track in library.tracks:
        page(f"track/{track.id}.html", "track.html", track=track, drawing=Markup(trees.large(track, lambda t: f"../topic/{t.id}.html")))
        for i, topic in enumerate(track.topics):
            leads = [t for t in library.topics.values() if topic.id in t.needs]
            page(f"topic/{topic.id}.html", "topic.html", topic=topic, track=track, leads=leads,
                 before=track.topics[i - 1] if i else None,
                 after=track.topics[i + 1] if i + 1 < len(track.topics) else None,
                 cards=json_script([{"id": c.id, "q": str(inline(c.question)), "a": str(inline(c.answer))} for c in topic.cards]))
        for quest in track.quests:
            page(f"quest/{quest.id}.html", "quest.html", quest=quest, track=track)

    for lab in library.labs:
        task = {"id": lab.id, "topic": lab.topic, "kind": lab.kind, "packages": lab.packages, **lab.code}
        tables = []
        if lab.kind == "sql":
            task["expected"] = sql_rows(lab, lab.code["solution"])
            tables = sql_tables(lab)
        page(f"lab/{lab.id}.html", "lab.html", lab=lab, topic=library.topics[lab.topic], tables=tables, task=json_script(task))

    write = lambda name, value: (out / "assets" / name).write_text(json.dumps(value, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    write("catalog.json", catalog(library))
    write("cards.json", {c.id: {"q": str(inline(c.question)), "a": str(inline(c.answer)), "topic": t.id} for t in library.topics.values() for c in t.cards})
    return out


if __name__ == "__main__":
    print(f"Built {build()}")
