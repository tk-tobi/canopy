# Stand on the rotor
Topic: motor-drives
Time: 20m

Field-oriented control in two steps. Three phase currents become two at right angles (Clarke), and then you rotate with the rotor (Park).

- `alpha = (2*ia - ib - ic) / 3`
- `beta = (ib - ic) / √3`
- `d = alpha*cos(θ) + beta*sin(θ)`
- `q = -alpha*sin(θ) + beta*cos(θ)`

Write `to_dq(ia, ib, ic, theta)` and its inverse, `to_abc(d, q, theta)`. The three phases must add up to zero.

```python starter
import math

def to_dq(ia, ib, ic, theta):
    return ia, ib

def to_abc(d, q, theta):
    return d, q, 0
```

```python solution
import math

def to_dq(ia, ib, ic, theta):
    alpha = (2 * ia - ib - ic) / 3
    beta = (ib - ic) / math.sqrt(3)
    c, s = math.cos(theta), math.sin(theta)
    return alpha * c + beta * s, -alpha * s + beta * c

def to_abc(d, q, theta):
    c, s = math.cos(theta), math.sin(theta)
    alpha, beta = d * c - q * s, d * s + q * c
    return alpha, -alpha / 2 + math.sqrt(3) / 2 * beta, -alpha / 2 - math.sqrt(3) / 2 * beta
```

```python checks
# check: Three sine waves become two constants
import math as _m
third = 2 * _m.pi / 3
seen = [to_dq(*(5 * _m.cos(t - k * third) for k in range(3)), t) for t in (0, 0.7, 2.1, 4.4)]
assert all(abs(d - 5) < 1e-9 and abs(q) < 1e-9 for d, q in seen), f"d and q should stay at 5 and 0: {[(round(d, 2), round(q, 2)) for d, q in seen]}"
# check: A quarter turn ahead is pure torque
d, q = to_dq(*(5 * _m.cos(1.3 + _m.pi / 2 - k * third) for k in range(3)), 1.3)
assert abs(d) < 1e-9 and abs(q - 5) < 1e-9, f"got d={d:.2f}, q={q:.2f}"
# check: The inverse gives back what you put in
for want in ((1, 2), (-3, 0.5), (0, 4)):
    got = to_dq(*to_abc(*want, 0.9), 0.9)
    assert all(abs(x - y) < 1e-9 for x, y in zip(got, want)), f"{want} came back as {got}"
# check: The phases balance
assert abs(sum(to_abc(2, 3, 0.4))) < 1e-9, "the three currents should add up to zero"
```
