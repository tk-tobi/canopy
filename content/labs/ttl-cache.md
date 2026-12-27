# A cache that expires and evicts
Topic: caching
Time: 20m

Finish `Cache`. `get(key, load)` returns the stored value if it is younger than `ttl` seconds. Otherwise it calls `load(key)`, stores the result and returns it.

Hold at most `size` entries. When full, remove the one used longest ago; a successful `get` counts as use. Take the time from `self.now()`. If `load` raises, store nothing.

```python starter
import time

class Cache:
    def __init__(self, size, ttl, now=time.monotonic):
        self.size, self.ttl, self.now = size, ttl, now

    def get(self, key, load):
        return load(key)
```

```python solution
import time
from collections import OrderedDict

class Cache:
    def __init__(self, size, ttl, now=time.monotonic):
        self.size, self.ttl, self.now = size, ttl, now
        self.items = OrderedDict()

    def get(self, key, load):
        if key in self.items:
            value, stored = self.items[key]
            if self.now() - stored < self.ttl:
                self.items.move_to_end(key)
                return value
            del self.items[key]
        value = load(key)
        self.items[key] = (value, self.now())
        if len(self.items) > self.size:
            self.items.popitem(last=False)
        return value
```

```python checks
# check: Loads once, then remembers
clock = [0]; loads = []
def load(k): loads.append(k); return k.upper()
c = Cache(2, 10, now=lambda: clock[0])
assert c.get("a", load) == "A" and c.get("a", load) == "A"
assert loads == ["a"], f"loaded {len(loads)} times"
# check: Forgets after the time to live
clock[0] = 10; c.get("a", load)
assert loads == ["a", "a"], "at exactly 10 seconds the entry is no longer younger than the limit"
# check: Evicts the least recently used
loads.clear(); c = Cache(2, 100, now=lambda: 0)
for k in "aba": c.get(k, load)
c.get("c", load); loads.clear(); c.get("a", load)
assert loads == [], "'a' was used recently and should still be there"
c.get("b", load)
assert loads == ["b"], "'b' was used longest ago and should have gone"
# check: A failed load is not stored
def fail(k): raise OSError("down")
c = Cache(2, 100, now=lambda: 0)
try: c.get("x", fail)
except OSError: pass
assert c.get("x", load) == "X", "after a failure the next call should try again"
```
