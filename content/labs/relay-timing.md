# Which breaker opens first?
Topic: protection
Time: 20m

An IEEE very inverse relay trips after

`dial * (19.61 / (M**2 - 1) + 0.491)` seconds, where `M` is the fault current divided by the relay's `pickup`.

Write `trip_time(current, pickup, dial)`. At or below its pickup a relay never trips, so return `math.inf`.

Then write `coordinated(near, far, faults, margin=0.3)`. `near` and `far` are `(pickup, dial)` pairs, and `far` is the backup, closer to the source. For every current in `faults`, the near relay must trip, and the far one must come at least `margin` seconds later. Return the list of currents where that **fails**.

```python starter
import math

def trip_time(current, pickup, dial):
    return dial

def coordinated(near, far, faults, margin=0.3):
    return []
```

```python solution
import math

def trip_time(current, pickup, dial):
    multiple = current / pickup
    if multiple <= 1:
        return math.inf
    return dial * (19.61 / (multiple ** 2 - 1) + 0.491)

def coordinated(near, far, faults, margin=0.3):
    failed = []
    for current in faults:
        first = trip_time(current, *near)
        if first == math.inf or trip_time(current, *far) - first < margin:
            failed.append(current)
    return failed
```

```python checks
# check: Times match the curve
import math as _m
assert abs(trip_time(2000, 400, 2) - 2.6162) < 1e-3, f"five times pickup on dial 2 should take 2.62 s, not {trip_time(2000, 400, 2):.2f}"
# check: Bigger faults trip sooner
times = [trip_time(i, 400, 2) for i in (600, 1000, 4000, 12000)]
assert times == sorted(times, reverse=True) and times[0] > times[-1], f"got {times}"
# check: Below pickup it waits for ever
assert trip_time(400, 400, 2) == _m.inf and trip_time(100, 400, 2) == _m.inf
# check: Finds where the margin is too small
near, far = (400, 1), (600, 2)
assert coordinated(near, far, [1000, 3000, 6000]) == [], "these two are well coordinated"
assert coordinated(near, (420, 1.2), [1000, 3000, 9000]) == [3000, 9000], f"got {coordinated(near, (420, 1.2), [1000, 3000, 9000])}"
# check: A fault the near relay cannot see is a failure too
assert coordinated(near, far, [350]) == [350], "nobody trips at 350 A"
```
