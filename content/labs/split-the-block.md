# Split a block of addresses
Topic: subnetting
Time: 25m

You are given one block and a list of sites, such as `plan("10.20.0.0/22", {"office": 400, "lab": 50})`. Give each site the smallest subnet that holds its hosts, and return `{"office": "10.20.0.0/23", "lab": "10.20.2.0/26"}`.

Hand out subnets from the start of the block, **largest site first**, in name order when two sites need the same size. A subnet loses two addresses, for the network and the broadcast, and the smallest you may use is a /30. Raise `ValueError` if they do not all fit.

The standard `ipaddress` module is allowed. So is doing it by hand.

```python starter
import ipaddress


def plan(block, sites):
    network = ipaddress.ip_network(block)
    return {name: str(network) for name in sites}
```

```python solution
import ipaddress


def plan(block, sites):
    network = ipaddress.ip_network(block)
    prefix = lambda hosts: min(30, 32 - (hosts + 1).bit_length())
    start = int(network.network_address)
    end = start + network.num_addresses
    result = {}
    for name in sorted(sites, key=lambda name: (prefix(sites[name]), name)):
        length = prefix(sites[name])
        size = 2 ** (32 - length)
        if start + size > end:
            raise ValueError(f"no room left for {name}")
        result[name] = f"{ipaddress.ip_address(start)}/{length}"
        start += size
    return result
```

```python checks
# check: Gives one site the smallest subnet that fits
got = plan("192.168.1.0/24", {"desk": 100})
assert got == {"desk": "192.168.1.0/25"}, f"100 hosts fit in a /25, got {got}"
# check: Remembers the two addresses nobody can use
got = plan("10.0.0.0/24", {"a": 62, "b": 63})
assert got["b"].endswith("/25"), f"63 hosts do not fit in a /26, which holds 62. Got {got['b']}"
assert got["a"].endswith("/26"), f"62 hosts fit exactly in a /26. Got {got['a']}"
# check: Puts the largest first
got = plan("10.20.0.0/22", {"link": 2, "lab": 50, "office": 400, "shop": 100})
assert got == {"office": "10.20.0.0/23", "shop": "10.20.2.0/25", "lab": "10.20.2.128/26", "link": "10.20.2.192/30"}, f"got {got}"
# check: Never overlaps
import ipaddress as _ip, itertools as _it
got = plan("172.16.0.0/20", {f"s{n}": 7 * n + 1 for n in range(1, 20)})
for a, b in _it.combinations(map(_ip.ip_network, got.values()), 2):
    assert not a.overlaps(b), f"{a} and {b} overlap"
# check: Orders sites of the same size by name
got = plan("10.0.0.0/24", {"west": 20, "east": 25})
assert got == {"east": "10.0.0.0/27", "west": "10.0.0.32/27"}, f"got {got}"
# check: Says so when there is no room
try:
    plan("10.0.0.0/24", {"a": 120, "b": 120, "c": 5}); assert False, "that should not fit"
except ValueError: pass
```
