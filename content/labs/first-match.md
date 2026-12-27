# Read an access list
Topic: access-lists
Time: 30m

Decide what a router would do with a packet. The rules are written the Cisco way:

`permit tcp 10.0.0.0 0.0.255.255 any eq 443`
`deny ip any host 192.0.2.9`

Each has an action, a protocol, a source and a destination. An address is `any`, `host` and one address, or an address with a **wildcard mask**, where a 1 bit means "I do not care". Some rules end with `eq` and a destination port. The protocol `ip` matches every protocol.

Write `allowed(rules, packet)`, where a packet looks like `{"protocol": "tcp", "source": "10.0.4.7", "destination": "192.0.2.10", "port": 443}`. The first rule that matches decides. If none does, the answer is no.

```python starter
def number(address):
    a, b, c, d = map(int, address.split("."))
    return a << 24 | b << 16 | c << 8 | d


def allowed(rules, packet):
    return any(rule.startswith("permit") for rule in rules)
```

```python solution
def number(address):
    a, b, c, d = map(int, address.split("."))
    return a << 24 | b << 16 | c << 8 | d


def take(words, address):
    """Read one address from the front of the words. True if it matches."""
    first = words.pop(0)
    if first == "any":
        return True
    if first == "host":
        return words.pop(0) == address
    care = ~number(words.pop(0)) & 0xFFFFFFFF
    return number(first) & care == number(address) & care


def allowed(rules, packet):
    for rule in rules:
        action, protocol, *words = rule.split()
        source = take(words, packet["source"])
        destination = take(words, packet["destination"])
        port = not words or int(words[1]) == packet.get("port")
        if protocol in ("ip", packet["protocol"]) and source and destination and port:
            return action == "permit"
    return False
```

```python checks
# check: Matches a range with a wildcard mask
def _p(source="10.0.4.7", destination="192.0.2.10", port=443, protocol="tcp"): return dict(protocol=protocol, source=source, destination=destination, port=port)
web = ["permit tcp 10.0.0.0 0.0.255.255 any eq 443"]
assert allowed(web, _p()) is True, "10.0.4.7 is inside 10.0.0.0 0.0.255.255"
assert allowed(web, _p(source="10.1.4.7")) is False, "10.1.4.7 is outside it"
# check: Refuses whatever no rule mentions
assert allowed([], _p()) is False, "there is an invisible deny at the end"
assert allowed(web, _p(port=80)) is False, "port 80 is not mentioned"
# check: Stops at the first match
rules = ["deny ip any host 192.0.2.9", "permit ip any any"]
assert allowed(rules, _p(destination="192.0.2.9")) is False
assert allowed(rules, _p()) is True
assert allowed(rules[::-1], _p(destination="192.0.2.9")) is True, "in the other order, the deny is never reached"
# check: Tells protocols apart
assert allowed(["permit udp any any eq 53"], _p(port=53)) is False, "that was tcp"
assert allowed(["permit udp any any eq 53"], _p(port=53, protocol="udp")) is True
# check: Reads wildcards that are not on a byte boundary
rules = ["permit ip 192.168.16.0 0.0.15.255 host 192.0.2.10"]
assert allowed(rules, _p(source="192.168.31.9")) is True, "0.0.15.255 covers 192.168.16.0 to 192.168.31.255"
assert allowed(rules, _p(source="192.168.32.9")) is False
# check: Accepts a wildcard with gaps in it
odd = ["permit ip 10.0.0.1 0.0.255.254 any"]
assert allowed(odd, _p(source="10.0.7.5")) is True, "only the last bit matters here, so every odd address matches"
assert allowed(odd, _p(source="10.0.7.6")) is False
# check: Copes with packets that have no port
ping = {"protocol": "icmp", "source": "10.0.4.7", "destination": "192.0.2.10"}
assert allowed(web, ping) is False and allowed(["permit icmp any any"], ping) is True
```
