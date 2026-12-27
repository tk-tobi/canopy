"""Every kind of page, at a phone's width and a desktop's, in both themes."""

import pytest
from playwright.sync_api import expect

import content

LIBRARY = content.load()
PAGES = [
    "index.html", "session.html?min=30", "review.html", "labs.html", "library.html", "plan.html", "about.html", "ccna.html", "404.html",
    *(f"track/{track.id}.html" for track in LIBRARY.tracks),
    *(f"lab/{lab.id}.html" for lab in LIBRARY.labs),
    "quest/capstone.html", "topic/python.html", "topic/roi-measurement.html", "topic/electric-grid.html", "topic/subnetting.html",
]


@pytest.mark.parametrize("path", PAGES)
def test_page_fits(page, base_url, path):
    for width in (360, 768, 1100, 1440):
        page.set_viewport_size({"width": width, "height": 800})
        page.goto(base_url + path)
        expect(page.get_by_role("heading", level=1).first).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth") <= width, f"scrolls sideways at {width}"


@pytest.mark.parametrize("theme", ["light", "dark"])
@pytest.mark.parametrize("path", ["index.html", "topic/sql.html", "track/data.html", "library.html", "plan.html", "lab/savings.html", "ccna.html", "lab/subnet-drill.html"])
def test_text_is_readable(page, base_url, path, theme):
    """WCAG AA contrast for every piece of text on a flat background."""
    page.goto(base_url)
    page.evaluate("t => localStorage.setItem('canopy-theme', t)", theme)
    page.goto(base_url + path)
    page.wait_for_timeout(300)
    bad = page.evaluate("""() => {
      const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const rgba = (css) => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = css; canvas.fillRect(0, 0, 1, 1); return [...canvas.getImageData(0, 0, 1, 1).data]; };
      const light = ([r, g, b]) => { const f = (v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const found = new Set();
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        const node = walk.currentNode.parentElement;
        if (!walk.currentNode.data.trim() || node.closest('svg, script, noscript, [hidden], dialog, option, :disabled') || !node.checkVisibility()) continue;
        const style = getComputedStyle(node);
        let at = node; let back;
        while (at && !(back = rgba(getComputedStyle(at).backgroundColor))[3]) at = at.parentElement;
        const [a, b] = [light(rgba(style.color)), light(back)].sort((x, y) => y - x);
        const large = parseFloat(style.fontSize) >= 24 || (parseFloat(style.fontSize) >= 18.66 && style.fontWeight >= 700);
        const ratio = (a + 0.05) / (b + 0.05);
        if (ratio < (large ? 3 : 4.5)) found.add(`${ratio.toFixed(1)} ${node.tagName}.${node.className} ${walk.currentNode.data.trim().slice(0, 30)}`);
      }
      return [...found];
    }""")
    assert bad == []


def test_works_from_the_keyboard(page, base_url):
    page.goto(base_url)
    page.keyboard.press("Tab")
    expect(page.get_by_text("Skip to the content")).to_be_focused()
    page.goto(f"{base_url}track/adtech.html")
    page.locator(".big a").first.focus()
    expect(page.locator(".tip")).to_have_text("How ad tech fits together")
    page.keyboard.press("Enter")
    expect(page.get_by_role("heading", level=1)).to_have_text("How ad tech fits together")


def test_reads_without_javascript(browser, base_url):
    context = browser.new_context(java_script_enabled=False)
    page = context.new_page()
    page.goto(f"{base_url}topic/kafka.html")
    page.get_by_text("Where is order guaranteed in Kafka?").click()
    expect(page.get_by_text("Within one partition only.")).to_be_visible()
    context.close()
