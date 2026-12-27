# Be the switch
Topic: ethernet-switching
Time: 20m

Write the part of a switch that decides where a frame goes. `Switch` is given the VLAN of each port, such as `{1: 10, 2: 10, 3: 20}`.

`receive(port, source, destination)` learns from the frame, then returns the ports to send it out of, lowest number first:

- A known destination goes out of its own port, and no other.
- An unknown destination, or the broadcast address `ff:ff:ff:ff:ff:ff`, goes out of every other port **in the same VLAN**.
- A frame is never sent back out of the port it came in on.

Each VLAN has its own table. A host that moves to another port is learned again there.

```python starter
class Switch:
    def __init__(self, vlans):
        self.vlans = vlans
        self.table = {}

    def receive(self, port, source, destination):
        return [p for p in self.vlans if p != port]
```

```python solution
class Switch:
    def __init__(self, vlans):
        self.vlans = vlans
        self.table = {}

    def receive(self, port, source, destination):
        vlan = self.vlans[port]
        self.table[vlan, source] = port
        known = self.table.get((vlan, destination))
        if known is not None:
            return [known] if known != port else []
        return sorted(p for p, v in self.vlans.items() if v == vlan and p != port)
```

```python checks
# check: Floods what it does not know, inside the VLAN
s = Switch({4: 10, 1: 10, 2: 10, 3: 20})
got = s.receive(1, "aa", "bb")
assert 3 not in got, "port 3 is in another VLAN and must never see this frame"
assert got == [2, 4], f"expected [2, 4], got {got}"
# check: Learns from the source address
s = Switch({1: 10, 2: 10, 4: 10})
s.receive(1, "aa", "bb")
got = s.receive(2, "bb", "aa")
assert got == [1], f"aa was seen on port 1, so expected [1], got {got}"
# check: Always floods a broadcast
s = Switch({1: 10, 2: 10, 4: 10})
s.receive(2, "bb", "aa")
assert s.receive(1, "aa", "ff:ff:ff:ff:ff:ff") == [2, 4]
# check: Follows a host that moves
s = Switch({1: 10, 2: 10, 4: 10})
s.receive(1, "aa", "bb"); s.receive(4, "aa", "bb")
got = s.receive(2, "bb", "aa")
assert got == [4], f"aa moved to port 4, but the frame went to {got}"
# check: Never sends a frame back where it came from
s = Switch({1: 10, 2: 10})
s.receive(1, "aa", "bb"); s.receive(1, "bb", "cc")
assert s.receive(1, "aa", "bb") == [], "both hosts are behind port 1, so there is nothing to do"
# check: Keeps a table for each VLAN
s = Switch({1: 10, 2: 10, 3: 20, 4: 20})
s.receive(1, "aa", "bb")
got = s.receive(3, "cc", "aa")
assert got == [4], f"aa was learned in VLAN 10, which says nothing about VLAN 20. Got {got}"
```
