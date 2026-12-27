# At most N at a time
Topic: async-python
Time: 15m

Write `fetch_all(fetch, urls, limit)`. It awaits `fetch(url)` for every URL with at most `limit` running at once, and returns the results in the same order as `urls`.

If one call raises, put the exception object in that place instead of losing the others.

```python starter
import asyncio

async def fetch_all(fetch, urls, limit):
    return [await fetch(url) for url in urls]
```

```python solution
import asyncio

async def fetch_all(fetch, urls, limit):
    gate = asyncio.Semaphore(limit)

    async def one(url):
        async with gate:
            return await fetch(url)

    return await asyncio.gather(*(one(url) for url in urls), return_exceptions=True)
```

```python checks
# check: Keeps the order
async def slow_first(n):
    await asyncio.sleep(0.03 if n == 0 else 0.001); return n * 10
assert await fetch_all(slow_first, [0, 1, 2], 3) == [0, 10, 20], "results must match the order of the URLs"
# check: Runs several at once, and never more than the limit
running = peak = 0
async def watched(n):
    global running, peak
    running += 1; peak = max(peak, running); await asyncio.sleep(0.005); running -= 1; return n
await fetch_all(watched, range(12), 4)
assert peak <= 4, f"{peak} ran at once, over the limit of 4"
assert peak == 4, f"only {peak} ran at once, so it is slower than it needs to be"
# check: One failure does not lose the rest
async def third_fails(n):
    if n == 2: raise ValueError("no")
    return n
got = await fetch_all(third_fails, [0, 1, 2, 3], 2)
assert got[:2] == [0, 1] and got[3] == 3, f"got {got}"
assert isinstance(got[2], ValueError), "the exception should sit in its own place"
```
