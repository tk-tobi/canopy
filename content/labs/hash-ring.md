# A consistent hash ring
Topic: distributed-systems
Time: 20m

With `hash(key) % n`, adding one server moves almost every key. A ring moves only a few.

Finish `Ring`. Place each server at `points` positions, using `spot(f"{server}#{i}")` for `i` from 0. A key belongs to the first server found at or after `spot(key)`, wrapping round to the start.

```python starter
import hashlib

def spot(text):
    return int.from_bytes(hashlib.sha256(text.encode()).digest()[:8])

class Ring:
    def __init__(self, servers, points=100):
        self.servers = sorted(servers)

    def owner(self, key):
        return self.servers[spot(key) % len(self.servers)]
```

```python solution
import bisect, hashlib

def spot(text):
    return int.from_bytes(hashlib.sha256(text.encode()).digest()[:8])

class Ring:
    def __init__(self, servers, points=100):
        self.ring = sorted((spot(f"{s}#{i}"), s) for s in servers for i in range(points))
        self.spots = [place for place, _ in self.ring]

    def owner(self, key):
        i = bisect.bisect_left(self.spots, spot(key))
        return self.ring[i % len(self.ring)][1]
```

```python checks
# check: Finds the next server round the ring
r = Ring(["a", "b", "c"], points=3)
marks = sorted((spot(f"{s}#{i}"), s) for s in "abc" for i in range(3))
for k in map(str, range(200)):
    want = next((s for p, s in marks if p >= spot(k)), marks[0][1])
    assert r.owner(k) == want, f"key {k!r} belongs to {want!r}, not {r.owner(k)!r}"
# check: Adding a server moves only a fair share
keys = [f"user-{i}" for i in range(4000)]
before, after = Ring("abcd"), Ring("abcde")
moved = [k for k in keys if before.owner(k) != after.owner(k)]
assert len(moved) < 0.35 * len(keys), f"{len(moved) / len(keys):.0%} of keys moved, and about 20% is fair"
assert all(after.owner(k) == "e" for k in moved), "keys should only ever move to the new server"
# check: Spreads the load
from collections import Counter
share = Counter(before.owner(k) for k in keys)
assert min(share.values()) > 0.12 * len(keys), f"one server is nearly idle: {dict(share)}"
```
