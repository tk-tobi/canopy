"""Labs run in the page, so run them in a page. These need the network for Python and DuckDB."""

import re

import pytest
from playwright.sync_api import expect

import content

LIBRARY = content.load()
LABS = {lab.id: lab for lab in LIBRARY.labs}
CODE = [lab.id for lab in LIBRARY.labs if lab.kind != "sim"]
SIMS = [lab.id for lab in LIBRARY.labs if lab.kind == "sim"]


@pytest.mark.parametrize("name", CODE)
def test_lab(page, base_url, name):
    lab = LABS[name]
    page.set_default_timeout(60_000)
    page.goto(f"{base_url}lab/{name}.html")
    score = page.locator("#output .score")
    page.locator("#run").click()
    expect(score).to_have_text(re.compile(r"\d+ of \d+ (checks pass|rows? right)"), timeout=60_000)
    page.locator("#code").fill(lab.code["solution"])
    page.locator("#run").click()
    expect(score).to_have_text(re.compile("All of it works|Every row matches"), timeout=30_000)
    page.goto(f"{base_url}topic/{lab.topic}.html")
    expect(page.locator(f'[data-lab="{name}"]')).to_have_attribute("data-state", "done")


def test_endless_loop_is_stopped(page, base_url):
    page.goto(f"{base_url}lab/rank-fusion.html")
    page.locator("#code").fill("while True:\n    pass")
    page.locator("#run").click()
    expect(page.locator("#status")).to_contain_text("Stopped after 15 seconds", timeout=75_000)
    page.locator("#code").fill(LABS["rank-fusion"].code["solution"])
    page.locator("#run").click()
    expect(page.locator("#output .score")).to_have_text("All of it works.", timeout=60_000)


def test_sql_mistakes_are_explained(page, base_url):
    page.goto(f"{base_url}lab/latest-row.html")
    for query, words in (("SELEC 1", "yntax"), ("SELECT customer FROM status_log", "Missing 1 column: status")):
        page.locator("#code").fill(query)
        page.locator("#run").click()
        expect(page.locator("#output .problem")).to_contain_text(words, timeout=60_000)


@pytest.mark.parametrize("name", SIMS)
def test_simulator(page, base_url, name):
    page.goto(f"{base_url}lab/{name}.html")
    expect(page.locator(".words .score")).to_be_visible()
    for control in page.locator(".controls input[type=range]").all():
        for end in ("min", "max"):
            control.fill(control.get_attribute(end))
            assert not re.search("NaN|undefined|Infinity", page.locator("#sim").inner_text())
    for choice in page.locator(".controls input[type=radio]").all():
        choice.check()
        assert not re.search("NaN|undefined|Infinity", page.locator("#sim").inner_text())
    assert page.evaluate("[...document.querySelectorAll('#sim svg *')].every(n => ![...n.attributes].some(a => /NaN|undefined|Infinity/.test(a.value)))")
