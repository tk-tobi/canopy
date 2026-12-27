# The sum OSPF does
Topic: ospf
Time: 30m

Every OSPF router holds the same list of links and works out its own shortest paths. Do the same.

`routes(links, start)` gets links such as `("r1", "r2", 10)`, where the cost is the same both ways. Return a dictionary with every other router that can be reached: `{"r3": (15, ["r2"])}`. The number is the lowest total cost. The list holds the **neighbours of `start`** that begin a path at that cost, sorted, because OSPF uses equal paths together.

```python starter
def routes(links, start):
    return {b: (cost, [b]) for a, b, cost in links if a == start}
```

```python solution
import heapq


def routes(links, start):
    near = {}
    for a, b, cost in links:
        near.setdefault(a, []).append((b, cost))
        near.setdefault(b, []).append((a, cost))
    best = {start: 0}
    first = {start: set()}
    queue = [(0, start)]
    done = set()
    while queue:
        cost, here = heapq.heappop(queue)
        if here in done:
            continue
        done.add(here)
        for there, step in near.get(here, []):
            total = cost + step
            begin = {there} if here == start else first[here]
            if total < best.get(there, float("inf")):
                best[there], first[there] = total, set(begin)
                heapq.heappush(queue, (total, there))
            elif total == best[there] and there != start:
                first[there] |= begin
    return {name: (best[name], sorted(first[name])) for name in best if name != start}
```

```python checks
# check: Reaches routers that are not neighbours
got = routes([("r1", "r2", 10), ("r2", "r3", 5)], "r1")
assert got == {"r2": (10, ["r2"]), "r3": (15, ["r2"])}, f"got {got}"
# check: Works from either end of a link
got = routes([("r1", "r2", 10), ("r2", "r3", 5)], "r3")
assert got == {"r2": (5, ["r2"]), "r1": (15, ["r2"])}, f"got {got}"
# check: Prefers two cheap links to one expensive one
got = routes([("r1", "r3", 100), ("r1", "r2", 10), ("r2", "r3", 10)], "r1")
assert got["r3"] == (20, ["r2"]), f"r3 costs 20 through r2, got {got['r3']}"
# check: Keeps equal paths
square = [("a", "b", 1), ("a", "c", 1), ("b", "d", 1), ("c", "d", 1), ("d", "e", 1)]
got = routes(square, "a")
assert got["d"] == (2, ["b", "c"]), f"there are two ways to d at the same cost, got {got['d']}"
assert got["e"] == (3, ["b", "c"]), f"both of them carry on to e, got {got['e']}"
# check: Finds the way round after a failure
got = routes([l for l in square if l != ("b", "d", 1)], "a")
assert got["d"] == (2, ["c"]) and got["b"] == (1, ["b"])
# check: Leaves out what cannot be reached
assert "z" not in routes(square + [("y", "z", 1)], "a")
# check: Finds the same costs as trying every path
import random as _r, itertools as _i
_r.seed(9)
for _ in range(30):
    links = [(a, b, _r.randint(1, 9)) for a, b in _i.combinations("abcdef", 2) if _r.random() < .5]
    cost = {(x, y): 0 if x == y else 1e9 for x in "abcdef" for y in "abcdef"}
    for a, b, c in links: cost[a, b] = cost[b, a] = c
    for k in "abcdef":
        for x in "abcdef":
            for y in "abcdef": cost[x, y] = min(cost[x, y], cost[x, k] + cost[k, y])
    got = routes(links, "a")
    assert {n: v[0] for n, v in got.items()} == {n: cost["a", n] for n in "bcdef" if cost["a", n] < 1e9}, f"wrong costs for {links}"
```
