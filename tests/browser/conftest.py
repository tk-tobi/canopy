"""Build the site once, serve it under its real path, and open it in a browser."""

import json
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "site"))

import build  # noqa: E402


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


@pytest.fixture(scope="session")
def base_url(tmp_path_factory):
    root = tmp_path_factory.mktemp("served")
    build.build(root / "canopy")  # GitHub Pages serves it from /canopy/, not from /
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(root)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{server.server_port}/canopy/"
    server.shutdown()


@pytest.fixture(scope="session")
def browser_context_args(browser_context_args):
    return {**browser_context_args, "viewport": {"width": 1280, "height": 900}}


@pytest.fixture
def page(page):
    """A page that fails its test if any script on it throws."""
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(15_000)
    yield page
    assert errors == []


@pytest.fixture
def saved(page):
    return lambda: page.evaluate("JSON.parse(localStorage.getItem('canopy'))")


@pytest.fixture
def start_with(page, base_url):
    """Open a page as a reader who already has this progress."""

    def go(path, **state):
        page.goto(f"{base_url}404.html")
        page.evaluate("s => localStorage.setItem('canopy', s)", json.dumps({"v": 1, **state}))
        page.goto(base_url + path)

    return go
