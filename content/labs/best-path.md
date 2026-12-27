# Choose the best path
Topic: bgp
Time: 30m

BGP hears about the same prefix from several neighbours and keeps one path. Each path looks like this:

`{"local_pref": 100, "as_path": [64500, 64510], "origin": "igp", "med": 0, "external": True, "igp_cost": 10, "router_id": "10.0.0.1"}`

Write `best(paths)`. Apply one rule at a time, and move on only while there is still a tie:

1. Highest `local_pref`.
2. Shortest `as_path`.
3. Best `origin`: `igp`, then `egp`, then `incomplete`.
4. Lowest `med`, but **only between paths from the same neighbouring network**, the first number in `as_path`.
5. External before internal.
6. Lowest `igp_cost`.
7. Lowest `router_id`, compared as an address and not as text.

```python starter
def best(paths):
    return max(paths, key=lambda path: path["local_pref"])
```

```python solution
import ipaddress

ORIGINS = ["igp", "egp", "incomplete"]


def best(paths):
    def keep(paths, score):
        lowest = min(map(score, paths))
        return [path for path in paths if score(path) == lowest]

    first = lambda path: path["as_path"][:1]
    paths = keep(paths, lambda p: -p["local_pref"])
    paths = keep(paths, lambda p: len(p["as_path"]))
    paths = keep(paths, lambda p: ORIGINS.index(p["origin"]))
    paths = [p for p in paths if p["med"] == min(q["med"] for q in paths if first(q) == first(p))]
    paths = keep(paths, lambda p: not p["external"])
    paths = keep(paths, lambda p: p["igp_cost"])
    return min(paths, key=lambda p: ipaddress.ip_address(p["router_id"]))
```

```python checks
# check: Local preference beats a shorter path
def _p(**k): return {"local_pref": 100, "as_path": [64500, 64510], "origin": "igp", "med": 0, "external": True, "igp_cost": 10, "router_id": "10.0.0.1", **k}
long, short = _p(local_pref=200, as_path=[1, 2, 3, 4]), _p(as_path=[5])
assert best([short, long]) is long
# check: Then the shorter AS path
near, far = _p(as_path=[1, 2], router_id="10.0.0.9"), _p(as_path=[1, 2, 3])
assert best([far, near]) is near
# check: Then the origin
a, b = _p(origin="incomplete"), _p(origin="igp", router_id="10.0.0.9")
assert best([a, b]) is b
# check: Compares MED only from the same neighbour
a, b = _p(med=50, as_path=[1, 9]), _p(med=10, as_path=[1, 9], router_id="10.0.0.9")
assert best([a, b]) is b, "both come from network 1, so the lower MED wins"
a, b = _p(med=50, as_path=[1, 9]), _p(med=10, as_path=[2, 9], router_id="10.0.0.9")
assert best([a, b]) is a, "they come from different networks, so MED says nothing and the router ID decides"
# check: Prefers to leave by the nearest exit
a, b = _p(external=False, igp_cost=1), _p(external=True, igp_cost=90, router_id="10.0.0.9")
assert best([a, b]) is b, "external comes before internal"
a, b = _p(external=False, igp_cost=30), _p(external=False, igp_cost=5, router_id="10.0.0.9")
assert best([a, b]) is b
# check: Breaks the last tie by address
a, b = _p(router_id="10.0.0.10"), _p(router_id="10.0.0.9")
assert best([a, b]) is b, "10.0.0.9 is a lower address than 10.0.0.10, though not as text"
```
