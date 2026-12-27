# Share one address
Topic: nat
Time: 25m

Your home router does this for every packet. Write the table behind PAT.

`PAT(public, ports)` gets the shared address and the ports it may use, lowest first.

- `outbound(ip, port)` returns the `(address, port)` the outside world will see. Keep the host's own port number if it is one of `ports` and nobody has it yet. Otherwise use the lowest one that is free. The same host and port always get the same answer. Raise `RuntimeError` when no port is left.
- `inbound(port)` returns the inside `(ip, port)` for a reply, or `None` if nobody asked for it.
- `close(ip, port)` ends a connection and frees its port.

```python starter
class PAT:
    def __init__(self, public, ports):
        self.public = public
        self.ports = ports

    def outbound(self, ip, port):
        return (self.public, port)

    def inbound(self, port):
        return None

    def close(self, ip, port):
        pass
```

```python solution
class PAT:
    def __init__(self, public, ports):
        self.public = public
        self.ports = list(ports)
        self.out = {}
        self.back = {}

    def outbound(self, ip, port):
        inside = (ip, port)
        if inside not in self.out:
            if port in self.ports and port not in self.back:
                chosen = port
            else:
                chosen = next((p for p in self.ports if p not in self.back), None)
            if chosen is None:
                raise RuntimeError("every port is in use")
            self.out[inside] = chosen
            self.back[chosen] = inside
        return (self.public, self.out[inside])

    def inbound(self, port):
        return self.back.get(port)

    def close(self, ip, port):
        self.back.pop(self.out.pop((ip, port), None), None)
```

```python checks
# check: Keeps the port number when it can
n = PAT("203.0.113.5", range(40000, 40010))
got = n.outbound("10.0.0.2", 40003)
assert got == ("203.0.113.5", 40003), f"got {got}"
# check: Gives a second host another port
got = n.outbound("10.0.0.3", 40003)
assert got == ("203.0.113.5", 40000), f"40003 is taken, so expected the lowest free port, 40000. Got {got}"
# check: Sends each reply to the right host
assert n.inbound(40003) == ("10.0.0.2", 40003), f"got {n.inbound(40003)}"
assert n.inbound(40000) == ("10.0.0.3", 40003), f"got {n.inbound(40000)}"
# check: Refuses what nobody asked for
assert n.inbound(40007) is None
# check: Stays the same for the whole connection
assert n.outbound("10.0.0.3", 40003) == ("203.0.113.5", 40000), "the same host and port must keep their answer"
# check: Uses only the ports it was given
got = n.outbound("10.0.0.4", 22)
assert got == ("203.0.113.5", 40001), f"22 is not one of its ports. Got {got}"
# check: Runs out, and recovers
small = PAT("203.0.113.5", [1024, 1025])
small.outbound("a", 1); small.outbound("b", 1)
try:
    small.outbound("c", 1); assert False, "there is no port left for a third host"
except RuntimeError: pass
small.close("a", 1)
assert small.inbound(1024) is None, "a closed connection should get no more replies"
assert small.outbound("c", 1) == ("203.0.113.5", 1024)
```
