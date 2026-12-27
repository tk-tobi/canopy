#!/usr/bin/env python3
"""Check every link in content/. Prints a Markdown report and exits 1 if any is broken.

Some sites refuse scripts (401, 403, 429). Those are listed, not failed, because
a person can usually still open them. A redirect to a different site is listed too:
an expired domain often comes back as somebody else's page.
"""

from __future__ import annotations

import http.client
import json
import re
import ssl
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from html import unescape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "site"))
import content  # noqa: E402

HEADERS = {
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/pdf,*/*;q=0.8",
    "Accept-Language": "en",
}
REFUSED = {401, 403, 406, 429}
TIMEOUT_S = 12


def context() -> ssl.SSLContext:
    """Python on a Mac often has no certificates of its own, so use the system's."""
    system = Path("/etc/ssl/cert.pem")
    return ssl.create_default_context(cafile=str(system) if system.exists() else None)


def fetch(url: str) -> tuple[str, str]:
    request = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(request, timeout=TIMEOUT_S, context=context()) as response:
        return response.url, response.read(1_500_000).decode("utf-8", "replace")


def site_of(url: str) -> str:
    return ".".join(urllib.parse.urlsplit(url).hostname.split(".")[-2:])


def check(url: str) -> dict:
    result = {"url": url, "state": "ok", "detail": ""}
    video = "youtube.com" in url
    # YouTube answers 200 for deleted videos. This address does not.
    target = f"https://www.youtube.com/oembed?format=json&url={urllib.parse.quote(url, safe='')}" if video else url
    for attempt in range(2):
        if attempt:
            time.sleep(4)  # A busy site can answer 404 once and be fine a moment later.
        try:
            final, body = fetch(target)
        except urllib.error.HTTPError as error:
            state = "refused" if error.code in REFUSED else "broken"
            result.update(state=state, detail=f"HTTP {error.code}")
        except (OSError, http.client.HTTPException) as error:
            if "CERTIFICATE" in str(error):  # An incomplete chain, which browsers repair for themselves.
                result.update(state="refused", detail="certificate chain is incomplete")
                break
            result.update(state="broken", detail=str(getattr(error, "reason", error))[:80] or type(error).__name__)
        else:
            result.update(state="ok", detail="")
            if video:
                if "watch" in url and (match := re.search(r'"lengthSeconds":"(\d+)"', fetch(url)[1])):
                    result["mins"] = round(int(match[1]) / 60)
            else:
                if site_of(final) != site_of(url):
                    result.update(state="moved", detail=final[:120])
                text = re.sub(r"(?s)<(script|style|nav|footer|header|svg|noscript)\b.*?</\1>", " ", body)
                result["words"] = len(unescape(re.sub(r"<[^>]+>", " ", text)).split())
        if result["state"] != "broken":
            break
    return result


def main() -> int:
    library = content.load()
    used: dict[str, list[str]] = {}
    for topic in library.topics.values():
        for resource in topic.resources:
            used.setdefault(resource.url, []).append(topic.id)
    with ThreadPoolExecutor(24) as pool:
        results = list(pool.map(check, used))
    if "--json" in sys.argv:
        print(json.dumps(results, indent=1))
        return 0
    print(f"Checked {len(results)} links.\n")
    for state, title in (("broken", "Broken"), ("moved", "Now on another site"), ("refused", "Refuse scripts, so check by hand now and then")):
        rows = [r for r in results if r["state"] == state]
        if rows:
            print(f"## {title}: {len(rows)}\n")
            for r in rows:
                print(f"- {r['url']} ({r['detail']}), used in {', '.join(used[r['url']])}")
            print()
    return int(any(r["state"] == "broken" for r in results))


if __name__ == "__main__":
    sys.exit(main())
