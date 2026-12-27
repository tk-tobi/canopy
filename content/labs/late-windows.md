# Windows and a watermark
Topic: stream-processing
Time: 25m

Events arrive as `(event_time, value)`, not always in order. Group them into windows of `size` seconds, where a window is named by its start: 0, `size`, `2 * size` and so on.

The watermark is the highest event time seen so far, minus `delay`. As soon as it reaches a window's **end**, emit `(start, sum)` and close that window. An event for a closed window is dropped.

Write `windows(events, size, delay)` as a generator. When the events run out, emit what is left. Always emit in order of start time.

```python starter
def windows(events, size, delay):
    totals = {}
    for time, value in events:
        start = time // size * size
        totals[start] = totals.get(start, 0) + value
    yield from sorted(totals.items())
```

```python solution
def windows(events, size, delay):
    totals, watermark = {}, float("-inf")
    for time, value in events:
        start = time // size * size
        if start + size > watermark:
            totals[start] = totals.get(start, 0) + value
        watermark = max(watermark, time - delay)
        for done in sorted(s for s in totals if s + size <= watermark):
            yield done, totals.pop(done)
    yield from sorted(totals.items())
```

```python checks
# check: Adds up each window
assert list(windows([(1, 1), (5, 2), (12, 4)], 10, 0)) == [(0, 3), (10, 4)]
# check: Waits for a slightly late event
assert list(windows([(1, 1), (12, 4), (8, 2), (30, 1)], 10, 5)) == [(0, 3), (10, 4), (30, 1)], "8 arrived late, but within the delay of 5"
# check: Drops an event that is too late
assert list(windows([(1, 1), (16, 4), (8, 100)], 10, 5)) == [(0, 1), (10, 4)], "after 16 the watermark is 11, so window 0 is closed"
# check: Emits as soon as it can
def feed():
    yield (1, 1); yield (15, 1); raise AssertionError("window 0 was complete at time 15, but nothing came out")
assert next(iter(windows(feed(), 10, 5))) == (0, 1)
```
