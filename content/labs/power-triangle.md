# The power triangle
Topic: ac-circuits
Time: 15m

A single-phase load draws `amps` at `volts`, and its current lags by `degrees`. Write two functions.

- `power(volts, amps, degrees)` returns `(P, Q, S)`: real power in watts, reactive power in vars and apparent power in volt-amps.
- `capacitor(volts, amps, degrees, target, hz=60)` returns the capacitance in **farads** that raises the power factor to `target` when wired across the load. If it is already good enough, return `0`.

A capacitor supplies `2 * pi * hz * C * volts**2` vars. The real power does not change.

```python starter
import math

def power(volts, amps, degrees):
    return volts * amps, 0, volts * amps

def capacitor(volts, amps, degrees, target, hz=60):
    return 0
```

```python solution
import math

def power(volts, amps, degrees):
    s = volts * amps
    angle = math.radians(degrees)
    return s * math.cos(angle), s * math.sin(angle), s

def capacitor(volts, amps, degrees, target, hz=60):
    p, q, _ = power(volts, amps, degrees)
    allowed = p * math.tan(math.acos(target))
    return max(0, q - allowed) / (2 * math.pi * hz * volts ** 2)
```

```python checks
# check: In phase, all of it is real
import math as _m
near = lambda a, b: abs(a - b) <= 1e-6 * max(1, abs(b))
P, Q, S = power(120, 10, 0)
assert near(P, 1200) and near(Q, 0) and near(S, 1200), f"got {P, Q, S}"
# check: At 60 degrees, half of it is
P, Q, S = power(240, 20, 60)
assert near(P, 2400), f"real power came out as {P:.0f} W, not 2400"
assert near(Q, 4156.921938), f"reactive power came out as {Q:.0f} var"
assert near(P ** 2 + Q ** 2, S ** 2), "P, Q and S should make a right-angled triangle"
# check: The capacitor reaches the target
C = capacitor(240, 20, 60, 0.95)
P, Q, S = power(240, 20, 60)
left = Q - 2 * _m.pi * 60 * C * 240 ** 2
assert near(P / _m.hypot(P, left), 0.95), f"with {C * 1e6:.0f} µF the power factor is {P / _m.hypot(P, left):.3f}"
# check: It uses the frequency
assert near(capacitor(230, 10, 45, 1.0, hz=50) * 50, capacitor(230, 10, 45, 1.0, hz=60) * 60), "a 50 Hz system needs a bigger capacitor"
# check: It leaves a good load alone
assert capacitor(240, 20, 10, 0.95) == 0, "the power factor is already 0.985"
```
