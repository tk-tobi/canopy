# Follow a cursor
Topic: rest-apis
Time: 10m

`fetch(cursor)` returns a page such as `{"items": [...], "next": "abc"}`. The first call takes `None`, and `next` is `None` on the last page.

Write `every_item(fetch)` as a **generator** that yields each item. It should ask for a page only when it needs one, cope with an empty page in the middle, and raise `RuntimeError` if the server ever returns a cursor it has already given.

```python starter
def every_item(fetch):
    page = fetch(None)
    return page["items"]
```

```python solution
def every_item(fetch):
    cursor, seen = None, set()
    while True:
        page = fetch(cursor)
        yield from page["items"]
        cursor = page["next"]
        if cursor is None:
            return
        if cursor in seen:
            raise RuntimeError(f"cursor {cursor!r} came back twice")
        seen.add(cursor)
```

```python checks
# check: Reads every page in order
pages = {None: ([1, 2], "a"), "a": ([], "b"), "b": ([3], None)}
asked = []
def fetch(c):
    asked.append(c); items, nxt = pages[c]; return {"items": items, "next": nxt}
assert list(every_item(fetch)) == [1, 2, 3], "expected 1, 2, 3"
assert asked == [None, "a", "b"], f"pages asked for: {asked}"
# check: Asks for pages only when needed
asked.clear(); it = iter(every_item(fetch))
assert next(it) == 1 and next(it) == 2 and asked == [None], f"two items need one page, but it asked for {asked}"
# check: Notices a loop
def looping(c): return {"items": [0], "next": "same"}
try:
    n = 0
    for _ in every_item(looping):
        n += 1; assert n < 50, "it is going round for ever"
    assert False, "it should have raised RuntimeError"
except RuntimeError: pass
```
