# Look up a route
Topic: routing-tables
Time: 25m

Decide where a router sends a packet. Each route is a dictionary:

`{"prefix": "10.1.0.0/16", "via": "192.0.2.1", "distance": 110, "metric": 20}`

Write `lookup(routes, address)`. Of the routes that contain the address, keep the **longest prefix**, then the lowest **distance**, then the lowest **metric**. Return the `via` of every route that is still left, sorted as text, because a router shares traffic over equal paths. Return an empty list when nothing matches.

```python starter
import ipaddress


def lookup(routes, address):
    return [route["via"] for route in routes]
```

```python solution
import ipaddress


def lookup(routes, address):
    address = ipaddress.ip_address(address)
    rank = lambda route: (-ipaddress.ip_network(route["prefix"]).prefixlen, route["distance"], route["metric"])
    matching = [route for route in routes if address in ipaddress.ip_network(route["prefix"])]
    if not matching:
        return []
    best = min(map(rank, matching))
    return sorted(route["via"] for route in matching if rank(route) == best)
```

```python checks
# check: Ignores routes that do not contain the address
def _r(prefix, via, distance=110, metric=10): return dict(prefix=prefix, via=via, distance=distance, metric=metric)
got = lookup([_r("10.0.0.0/8", "a"), _r("172.16.0.0/12", "b")], "10.9.9.9")
assert got == ["a"], f"got {got}"
# check: The longest prefix wins, whatever its distance
got = lookup([_r("10.0.0.0/8", "static", 1, 0), _r("10.1.0.0/16", "ospf", 110, 500)], "10.1.2.3")
assert got == ["ospf"], f"the /16 is more specific than the /8, so distance does not come into it. Got {got}"
# check: Then distance, then metric
got = lookup([_r("10.1.0.0/16", "rip", 120, 1), _r("10.1.0.0/16", "ospf", 110, 900)], "10.1.2.3")
assert got == ["ospf"], f"distance comes before metric. Got {got}"
got = lookup([_r("10.1.0.0/16", "slow", 110, 30), _r("10.1.0.0/16", "fast", 110, 20)], "10.1.2.3")
assert got == ["fast"], f"got {got}"
# check: Uses the default route last
table = [_r("0.0.0.0/0", "internet", 1, 0), _r("192.168.4.0/30", "link", 0, 0)]
assert lookup(table, "192.168.4.2") == ["link"] and lookup(table, "192.168.4.4") == ["internet"]
# check: Keeps every equal path
got = lookup([_r("10.1.0.0/16", "r2"), _r("10.1.0.0/16", "r1"), _r("10.0.0.0/8", "r3")], "10.1.2.3")
assert got == ["r1", "r2"], f"got {got}"
# check: Returns nothing when nothing matches
assert lookup([_r("10.0.0.0/8", "a")], "8.8.8.8") == []
```
