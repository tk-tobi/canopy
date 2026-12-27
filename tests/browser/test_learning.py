"""The things a learner does, start to finish."""

import ipaddress
import json
import re
import time

from playwright.sync_api import expect

TODAY = "Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000)"


def test_first_visit(page, base_url):
    page.goto(base_url)
    expect(page.get_by_role("heading", level=1)).to_have_text("Everything you want to learn, on one map")
    expect(page.locator(".map.wide .plot")).to_have_count(19)
    expect(page.locator("#next")).to_contain_text("Starts with Python")
    expect(page.locator(".due")).to_be_hidden()
    page.locator(".map.wide .plot").first.click()
    expect(page.get_by_role("heading", level=1)).to_have_text("Foundations")


def test_learn_a_topic(page, base_url, saved):
    page.goto(f"{base_url}topic/git.html")
    page.locator("[data-res]").first.check()  # any tick starts the topic
    expect(page.locator("#advance")).to_have_text("Mark as learned")
    page.locator("#advance").click()
    expect(page.locator("#advance")).to_have_text("Learned")
    today = page.evaluate(TODAY)
    cards = saved()["cards"]
    assert len(cards) == 3 and all(due == today + 1 for _, due in cards.values())
    page.goto(f"{base_url}track/foundations.html")
    expect(page.locator('.big .leaf[data-topic="git"]')).to_have_attribute("data-state", "done")
    page.goto(base_url)
    expect(page.get_by_role("heading", level=1)).to_have_text("1 topic learned")
    expect(page.locator('.map.wide [data-track="foundations"] .tally')).to_have_text("1 of 11")


def test_test_out(page, base_url, saved):
    page.goto(f"{base_url}topic/sql.html")
    page.locator("#testout").click()
    for _ in range(3):
        page.get_by_role("button", name="Show the answer").click()
        page.get_by_role("button", name="I knew it").click()
    page.locator("#quiz").get_by_role("button", name="Mark as learned").click()
    expect(page.locator("#advance")).to_have_text("Learned")
    assert saved()["topics"]["sql"]["s"] == "done"


def test_a_missed_answer_does_not_test_out(page, base_url):
    page.goto(f"{base_url}topic/sql.html")
    for answer in ("I knew it", "Not yet", "I knew it"):
        page.get_by_role("button", name="Show the answer").click()
        page.locator("#quiz").get_by_role("button", name=answer).click()
    expect(page.locator("#quiz")).to_contain_text("2 of 3")
    expect(page.locator("#quiz").get_by_role("button", name="Mark as learned")).to_have_count(0)


def test_notes_survive_a_reload_and_a_reset(page, base_url):
    page.goto(f"{base_url}topic/mcp.html")
    page.locator("#note").fill("Stateless since July.")
    page.locator("[data-can]").first.check()
    page.reload()
    expect(page.locator("#note")).to_have_value("Stateless since July.")
    page.on("dialog", lambda dialog: dialog.accept())
    page.locator("#reset").click()
    expect(page.locator("#advance")).to_have_text("Start this topic")
    page.reload()
    expect(page.locator("#note")).to_have_value("Stateless since July.")
    expect(page.locator("[data-can]").first).not_to_be_checked()


def test_review_by_keyboard(page, base_url, start_with, saved):
    page.goto(f"{base_url}assets/cards.json")
    ids = list(json.loads(page.locator("body").inner_text()))[:2]
    start_with("review.html", cards={ids[0]: [2, 100], ids[1]: [0, 101]})
    expect(page.locator(".due")).to_have_text("2")
    expect(page.locator("#review .front")).to_be_visible()
    page.keyboard.press("Space")
    page.keyboard.press("2")  # knew it: on to the next box
    expect(page.locator("#review .count")).to_contain_text("2 of 2")
    page.keyboard.press("Space")
    page.keyboard.press("1")  # missed: asked once more, back to the first box
    expect(page.locator("#review .count")).to_contain_text("Once more")
    page.keyboard.press("Space")
    page.keyboard.press("2")
    expect(page.locator("#review")).to_contain_text("You knew 1 of 2")
    expect(page.locator("#review")).to_contain_text("tomorrow")
    today = page.evaluate(TODAY)
    assert saved()["cards"] == {ids[0]: [3, today + 16], ids[1]: [0, today + 1]}


def test_session(page, base_url, saved):
    page.goto(base_url)
    page.get_by_text("1 hour").click()
    page.get_by_role("button", name="Start a session").click()
    expect(page).to_have_url(re.compile(r"session\.html\?min=60"))
    expect(page.get_by_role("heading", level=1)).to_have_text("Python Names and Values")
    page.get_by_role("button", name="Finished").click()
    assert len(saved()["topics"]["python"]["r"]) == 1
    while page.get_by_role("button", name="Skip this").count() and not page.locator(".step textarea").count():
        page.get_by_role("button", name="Skip this").click()
    page.locator(".step textarea").fill("Names are labels.")
    page.get_by_role("button", name="Save and finish").click()
    expect(page.locator(".stage.end")).to_contain_text("Python will be waiting")
    assert saved()["topics"]["python"]["note"] == "Names are labels."


def test_find(page, base_url):
    page.goto(f"{base_url}topic/python.html")
    page.keyboard.press("/")
    page.locator("#find input").fill("kafka")
    expect(page.locator("#find li").first).to_contain_text("Kafka")
    page.keyboard.press("Enter")
    expect(page.get_by_role("heading", level=1)).to_have_text("Kafka")


def test_library_filters(page, base_url):
    page.goto(f"{base_url}library.html?max=10&free=1")
    expect(page.locator("#count")).to_contain_text(" of ")  # filtered
    shown = page.locator("#shelf > li:visible")
    assert 10 < shown.count() < 200
    assert all(int(li.get_attribute("data-mins")) <= 10 for li in shown.all())
    page.locator("[name=q]").fill("no such thing")
    expect(page.locator("#empty")).to_be_visible()
    page.locator("#clear").click()
    expect(page.locator("#count")).to_have_text(re.compile(r"^\d+ resources$"))


def test_plan(page, base_url, saved):
    page.goto(f"{base_url}plan.html")
    before = page.locator("#finish").inner_text()
    page.locator("#hours").fill("15")
    expect(page.locator("#finish")).not_to_have_text(before)
    page.get_by_role("button", name="Move Agents up").click()
    expect(page.get_by_role("button", name="Move Agents up")).to_be_focused()
    expect(page.locator("#order li").nth(2)).to_contain_text("Agents")
    page.locator("#order li").first.locator("input").uncheck()
    expect(page.locator("#order li").first).to_contain_text("Not in the plan")
    plan = saved()["plan"]
    assert plan["hours"] == 15 and plan["off"] == ["foundations"] and plan["order"][2] == "agents"
    page.goto(base_url)
    expect(page.locator("#next")).not_to_contain_text("Object-oriented")


def test_move_progress_to_another_computer(page, base_url, start_with, browser):
    start_with("plan.html", topics={"git": {"s": "done", "at": 5, "note": "Reflog. 日本語"}})
    links = []
    page.evaluate("Object.defineProperty(navigator, 'clipboard', {value: {writeText: async (t) => { window.copied = t; }}})")
    page.locator("#link").click()
    expect(page.locator("#keep-state")).to_contain_text("Copied")
    links.append(page.evaluate("window.copied"))
    other = browser.new_context()
    there = other.new_page()
    there.goto(links[0])
    expect(there.locator(".offer")).to_contain_text("1 topic learned")
    there.get_by_role("button", name="Combine them").click()
    assert there.evaluate("JSON.parse(localStorage.getItem('canopy')).topics.git.note") == "Reflog. 日本語"
    assert "#from" not in there.url
    there.goto(links[0][:-9])
    expect(there.locator("#keep-state")).to_contain_text("damaged")
    other.close()


def test_backup_and_notes(page, base_url, start_with, tmp_path):
    start_with("plan.html", topics={"git": {"s": "done", "at": 5, "note": "Use the reflog."}})
    with page.expect_download() as download:
        page.locator("#notes").click()
    assert "### Git and GitHub\n\nUse the reflog." in download.value.path().read_text()
    with page.expect_download() as download:
        page.locator("#save").click()
    backup = tmp_path / "backup.json"
    download.value.save_as(backup)
    page.on("dialog", lambda dialog: dialog.accept())
    page.locator("#wipe").click()
    expect(page.locator("#keep-state")).to_have_text("Erased.")
    page.locator("#restore").set_input_files(backup)
    page.get_by_role("button", name="Replace what is here").click()
    assert page.evaluate("JSON.parse(localStorage.getItem('canopy')).topics.git.s") == "done"


def test_damaged_storage_is_survived(page, base_url):
    page.goto(f"{base_url}404.html")
    for junk in ("{", "null", "[]", '{"topics": 5, "plan": {"hours": "x", "order": ["nope"]}, "log": {}}'):
        page.evaluate("s => localStorage.setItem('canopy', s)", junk)
        page.goto(base_url)
        expect(page.locator("#next")).to_contain_text("Python")


def test_an_old_plan_keeps_its_place(page, start_with, saved):
    """Workshop became the five electrical areas. Its topics kept their names, so ticks carry over."""
    start_with("plan.html", topics={"battery": {"s": "done", "at": 5}}, plan={"order": ["workshop", "foundations"], "off": ["workshop"]})
    expect(page.locator("#order li")).to_have_count(19)
    expect(page.locator("#order li").nth(0)).to_contain_text("Circuits and signals")
    expect(page.locator("#order li.off")).to_have_count(5)
    page.goto(page.url.replace("plan.html", "track/converters.html"))
    expect(page.locator('.topics [data-topic="battery"]')).to_have_attribute("data-state", "done")


def test_ten_ccna_questions(page, base_url, saved):
    """Works with nothing learned, points at what was missed, and feeds the reviews."""
    def slowly(route):
        time.sleep(1)
        route.continue_()

    page.route("**/ccna.js", slowly)
    page.goto(f"{base_url}ccna.html", wait_until="commit")
    page.locator("#ask").click()  # waits until the button works, as a reader would
    for i in range(10):
        page.locator(".reveal").click()
        page.locator(".missed" if i == 0 else ".knew").click()
    page.locator(".reveal").click()
    page.locator(".knew").click()
    expect(page.locator("#ccna .front")).to_have_text("You knew 9 of 10.")
    expect(page.locator("#ccna .links li")).to_have_count(1)
    assert len(saved()["cards"]) == 10
    page.get_by_role("button", name="Ask me ten more").click()
    expect(page.locator("#ccna .count")).to_contain_text("1 of 10")


def test_subnetting_drill(page, base_url, saved):
    """Answers worked out here, without the page's own arithmetic."""
    page.goto(f"{base_url}lab/subnet-drill.html")
    page.get_by_label("Networks and ranges").check()
    for n in range(1, 6):
        ask = page.locator(".ask").inner_text()
        network = ipaddress.ip_network(re.search(r"[\d.]+/\d+", ask)[0], strict=False)
        first, last = network.network_address, network.broadcast_address
        answer = {"network": first, "broadcast": last, "first": first + 1, "last": last - 1}[re.search("network|broadcast|first|last", ask)[0]]
        page.locator("#answer").fill(str(answer))
        page.keyboard.press("Enter")
        expect(page.locator(".words .score")).to_contain_text(f"{n} in a row")
        page.keyboard.press("Enter")
    assert saved()["labs"]["subnet-drill"]["ok"] == 1
    page.locator("#answer").fill("1.2.3.4")
    page.keyboard.press("Enter")
    expect(page.locator(".words .score")).to_contain_text("Not quite")


def test_theme_is_remembered(page, base_url):
    page.goto(base_url)
    expect(page.locator("html")).to_have_attribute("data-theme", "light")
    page.locator("#theme").click()
    page.goto(f"{base_url}labs.html")
    expect(page.locator("html")).to_have_attribute("data-theme", "dark")


def test_quest(page, base_url):
    page.goto(f"{base_url}quest/rag-app.html")
    page.locator("[data-step]").first.check()
    page.locator("#repo").fill("https://github.com/tk-tobi/example")
    page.locator("#repo").blur()
    expect(page.locator("#repo-link a")).to_have_attribute("href", "https://github.com/tk-tobi/example")
    page.goto(f"{base_url}track/llm.html")
    expect(page.locator('[data-quest="rag-app"]')).to_contain_text("1 of 5 steps")
