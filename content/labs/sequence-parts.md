# Take a fault apart
Topic: faults
Time: 20m

Any three phasors can be split into three balanced sets. With `a = 1∠120°`:

- zero: `(A + B + C) / 3`
- positive: `(A + a*B + a²*C) / 3`
- negative: `(A + a²*B + a*C) / 3`

Write `split(A, B, C)`, returning `(zero, positive, negative)`, and `join(zero, positive, negative)`, returning `(A, B, C)`.

Then write `ground_fault(V, Z0, Z1, Z2, Zf=0)`: the current in the faulted phase for a single line to ground, which is `3V / (Z0 + Z1 + Z2 + 3Zf)`.

```python starter
import cmath, math

a = cmath.rect(1, math.radians(120))

def split(A, B, C):
    return 0, A, 0

def join(zero, positive, negative):
    return positive, positive, positive

def ground_fault(V, Z0, Z1, Z2, Zf=0):
    return V / Z1
```

```python solution
import cmath, math

a = cmath.rect(1, math.radians(120))

def split(A, B, C):
    return (A + B + C) / 3, (A + a * B + a**2 * C) / 3, (A + a**2 * B + a * C) / 3

def join(zero, positive, negative):
    return (zero + positive + negative,
            zero + a**2 * positive + a * negative,
            zero + a * positive + a**2 * negative)

def ground_fault(V, Z0, Z1, Z2, Zf=0):
    return 3 * V / (Z0 + Z1 + Z2 + 3 * Zf)
```

```python checks
# check: A healthy system is all positive sequence
import cmath as _c, math as _m
ph = lambda size, deg: _c.rect(size, _m.radians(deg))
near = lambda x, y: abs(x - y) < 1e-9
z, p, n = split(ph(1, 0), ph(1, -120), ph(1, 120))
assert near(z, 0) and near(p, 1) and near(n, 0), f"got sizes {abs(z):.3f}, {abs(p):.3f}, {abs(n):.3f}"
# check: Swap two phases and it all turns backwards
z, p, n = split(ph(1, 0), ph(1, 120), ph(1, -120))
assert near(p, 0) and near(n, 1), "with B and C swapped, it should be pure negative sequence"
# check: One phase alone splits evenly
z, p, n = split(3, 0, 0)
assert near(z, 1) and near(p, 1) and near(n, 1), "3 A in one phase gives 1 A of each"
# check: Joining undoes splitting
A, B, C = 2 + 1j, -0.5 + 3j, 1 - 2j
back = join(*split(A, B, C))
assert all(near(x, y) for x, y in zip(back, (A, B, C))), f"got {back}"
# check: Ground fault current
assert near(ground_fault(1, 0.1j, 0.1j, 0.1j), -10j), "with equal impedances it should match a three-phase fault"
assert near(ground_fault(1, 0.3j, 0.1j, 0.1j), -6j)
assert abs(ground_fault(1, 0.3j, 0.1j, 0.1j, Zf=0.1)) < 6, "resistance in the fault should reduce the current"
```
