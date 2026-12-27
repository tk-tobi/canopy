# Retry with backoff and jitter
Topic: api-integrations
Time: 15m

Write `call_with_retry`. It calls `fn()` and returns the result. If `fn` raises `Temporary`, wait and try again, up to `attempts` tries in total. Any other exception goes straight through.

Before retry number *n* (starting at 0), wait a random time between 0 and `min(cap, base * 2**n)`. Use the `sleep` and `uniform` you are given, so that the checks need not wait. After the last failure, raise it without sleeping.

```python starter
import random, time

class Temporary(Exception):
    pass

def call_with_retry(fn, attempts=5, base=0.5, cap=8.0, sleep=time.sleep, uniform=random.uniform):
    return fn()
```

```python solution
import random, time

class Temporary(Exception):
    pass

def call_with_retry(fn, attempts=5, base=0.5, cap=8.0, sleep=time.sleep, uniform=random.uniform):
    for n in range(attempts):
        try:
            return fn()
        except Temporary:
            if n == attempts - 1:
                raise
            sleep(uniform(0, min(cap, base * 2 ** n)))
```

```python checks
# check: Returns the result after two temporary failures
calls = []
def flaky():
    calls.append(1)
    if len(calls) < 3: raise Temporary("busy")
    return "ok"
assert call_with_retry(flaky, sleep=lambda s: None) == "ok", "it should have kept trying"
assert len(calls) == 3, f"expected 3 calls, saw {len(calls)}"
# check: Does not retry other errors
calls = []
def broken():
    calls.append(1); raise ValueError("bad request")
try:
    call_with_retry(broken, sleep=lambda s: None); assert False, "ValueError should have come through"
except ValueError: pass
assert len(calls) == 1, f"a ValueError was tried {len(calls)} times"
# check: Backoff doubles and stops at the cap
limits = []
def down(): raise Temporary("down")
try: call_with_retry(down, attempts=6, base=1, cap=8, sleep=lambda s: None, uniform=lambda a, b: limits.append((a, b)) or b)
except Temporary: pass
assert limits == [(0, 1), (0, 2), (0, 4), (0, 8), (0, 8)], f"the ranges were {limits}"
# check: Raises the last failure without a final sleep
slept = []
try:
    call_with_retry(down, attempts=3, sleep=slept.append); assert False, "it should have raised"
except Temporary: pass
assert len(slept) == 2, f"3 tries need 2 waits, saw {len(slept)}"
```
