# Shorten an IPv6 address
Topic: ipv6
Time: 25m

Two small functions, to be written without the `ipaddress` module.

`shorten(address)` takes a full address, with all eight groups, and returns the standard short form:

- Lower case, with no leading zeros in a group.
- The longest run of two or more zero groups becomes `::`. If two runs are equally long, shorten the first. A single zero group stays as `0`.

`interface_id(mac)` turns a MAC address such as `10:34:56:78:9a:bc` into a modified EUI-64 interface ID, `1234:56ff:fe78:9abc`: put `ff:fe` in the middle, then flip the seventh bit of the first byte. Leave out leading zeros in each group here too.

```python starter
def shorten(address):
    return address.lower()


def interface_id(mac):
    return mac
```

```python solution
def shorten(address):
    groups = [format(int(group, 16), "x") for group in address.split(":")]
    best = (0, 0)
    start = None
    for i, group in enumerate(groups + ["end"]):
        if group == "0":
            start = i if start is None else start
        elif start is not None:
            if i - start > best[1] - best[0]:
                best = (start, i)
            start = None
    if best[1] - best[0] < 2:
        return ":".join(groups)
    return ":".join(groups[:best[0]]) + "::" + ":".join(groups[best[1]:])


def interface_id(mac):
    parts = [int(part, 16) for part in mac.split(":")]
    parts[0] ^= 0b10
    parts[3:3] = [0xFF, 0xFE]
    return ":".join(format(a * 256 + b, "x") for a, b in zip(parts[::2], parts[1::2]))
```

```python checks
# check: Drops leading zeros and capitals
got = shorten("2001:0DB8:0001:0002:0003:0004:0005:0A06")
assert got == "2001:db8:1:2:3:4:5:a06", f"got {got}"
# check: Shortens the longest run of zeros
got = shorten("2001:0db8:0000:0000:0001:0000:0000:0000")
assert got == "2001:db8:0:0:1::", f"expected 2001:db8:0:0:1::, got {got}"
# check: Takes the first of two equal runs
got = shorten("2001:0db8:0000:0000:0001:0000:0000:0001")
assert got == "2001:db8::1:0:0:1", f"expected 2001:db8::1:0:0:1, got {got}"
# check: Leaves a single zero group alone
got = shorten("2001:0db8:0000:0001:0001:0001:0001:0001")
assert got == "2001:db8:0:1:1:1:1:1", f"got {got}"
# check: Copes with the shortest addresses
assert shorten("0000:0000:0000:0000:0000:0000:0000:0001") == "::1"
assert shorten("0000:0000:0000:0000:0000:0000:0000:0000") == "::"
# check: Agrees with Python on 500 addresses
import ipaddress as _ip, random as _r
_r.seed(4)
for _ in range(500):
    n = 0
    for _g in range(8): n = n * 65536 + _r.choice([0, 0, 0, 1, _r.randrange(65536)])
    a = _ip.IPv6Address(n)
    if a.ipv4_mapped or a.exploded.startswith("0000:0000:0000:0000:0000:"): continue
    assert shorten(a.exploded) == str(a), f"{a.exploded} should be {a}, not {shorten(a.exploded)}"
# check: Builds an interface ID
assert interface_id("10:34:56:78:9a:bc") == "1234:56ff:fe78:9abc", f"got {interface_id('10:34:56:78:9a:bc')}"
# check: Flips the bit instead of setting it
got = interface_id("02:00:5e:00:53:01")
assert got == "0:5eff:fe00:5301", f"the bit is already 1 here, so it becomes 0. Got {got}"
```
