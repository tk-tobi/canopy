# Solve a small grid
Topic: power-flow
Time: 30m

Find the voltages on a network, in per-unit. Bus 0 is the slack bus, held at `slack`. Every other bus has a load, `loads[k]`, a complex number `P + jQ` that it **consumes** (`loads[0]` is ignored).

`Y` is the admittance matrix. At each load bus the injected current is the conjugate of `-load / V`, and it must equal the sum of `Y[k][m] * V[m]`. Rearranged for `V[k]`:

`V[k] = (conj(-load / V[k]) - sum of Y[k][m] * V[m] for m != k) / Y[k][k]`

Write `solve(Y, slack, loads)`. Start every bus at `slack`, repeat until no voltage moves by more than `1e-9`, and return the list of complex voltages. Raise `ValueError` if it has not settled after 5,000 rounds: there may be no answer.

```python starter
def solve(Y, slack, loads):
    return [slack] * len(loads)
```

```python solution
def solve(Y, slack, loads):
    n = len(loads)
    V = [complex(slack)] * n
    for _ in range(5000):
        moved = 0
        for k in range(1, n):
            others = sum(Y[k][m] * V[m] for m in range(n) if m != k)
            new = ((-loads[k] / V[k]).conjugate() - others) / Y[k][k]
            moved = max(moved, abs(new - V[k]))
            V[k] = new
            if not abs(new) > 1e-6:
                raise ValueError("the voltage collapsed")
        if moved <= 1e-9:
            return V
    raise ValueError("no solution found")
```

```python checks
# check: With no load, nothing drops
def _net(lines, n):
    Y = [[0j] * n for _ in range(n)]
    for a, b, z in lines:
        y = 1 / z; Y[a][a] += y; Y[b][b] += y; Y[a][b] -= y; Y[b][a] -= y
    return Y
Y2 = _net([(0, 1, 0.02 + 0.06j)], 2)
V = solve(Y2, 1.0, [0, 0])
assert abs(V[1] - 1) < 1e-6, f"an idle line should have the same voltage at both ends, not {abs(V[1]):.4f}"
# check: A load pulls the voltage down
V = solve(Y2, 1.0, [0, 0.5 + 0.2j])
assert abs(abs(V[1]) - 0.977131) < 1e-5, f"bus 1 came out at {abs(V[1]):.4f}, expected 0.9771"
# check: The answer balances at every bus
Y4 = _net([(0, 1, 0.01 + 0.03j), (1, 2, 0.02 + 0.05j), (0, 2, 0.02 + 0.06j), (2, 3, 0.03 + 0.08j)], 4)
loads = [0, 0.4 + 0.1j, 0.3 + 0.15j, 0.25 + 0.1j]
V = solve(Y4, 1.02, loads)
assert V[0] == 1.02, "the slack bus must not move"
for k in range(1, 4):
    S = V[k] * sum(Y4[k][m] * V[m] for m in range(4)).conjugate()
    assert abs(S + loads[k]) < 1e-5, f"bus {k} should consume {loads[k]}, but gets {-S:.3f}"
# check: Says so when there is no answer
try:
    solve(Y2, 1.0, [0, 9 + 4j]); assert False, "that line cannot carry this much, so there is no solution"
except ValueError: pass
```
