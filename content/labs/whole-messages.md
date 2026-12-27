# Find the messages in a stream
Topic: sockets
Time: 20m

TCP delivers bytes, not messages. One read may bring half a message, or three and a bit.

In this protocol every message begins with its length, as **four bytes, big-endian**, followed by that many bytes. Write `Reader`:

- `feed(data)` takes whatever has just arrived and returns a list of the messages that are now complete. It keeps the rest for next time.
- If a length is more than `limit`, raise `ValueError` straight away. Otherwise anyone can make you wait for four gigabytes.

```python starter
class Reader:
    def __init__(self, limit=1_000_000):
        self.limit = limit

    def feed(self, data):
        return [data[4:]]
```

```python solution
class Reader:
    def __init__(self, limit=1_000_000):
        self.limit = limit
        self.waiting = b""

    def feed(self, data):
        self.waiting += data
        messages = []
        while len(self.waiting) >= 4:
            size = int.from_bytes(self.waiting[:4], "big")
            if size > self.limit:
                raise ValueError(f"a message of {size} bytes is too long")
            if len(self.waiting) < 4 + size:
                break
            messages.append(self.waiting[4:4 + size])
            self.waiting = self.waiting[4 + size:]
        return messages
```

```python checks
# check: Reads one whole message
def _m(b): return len(b).to_bytes(4, "big") + b
assert Reader().feed(_m(b"hello")) == [b"hello"]
# check: Waits for the rest
r = Reader()
wire = _m(b"hello")
assert r.feed(wire[:6]) == [], "the message is not complete yet"
assert r.feed(wire[6:]) == [b"hello"]
# check: Finds several in one read
got = Reader().feed(_m(b"one") + _m(b"two") + _m(b"thr")[:5])
assert got == [b"one", b"two"], f"got {got}"
# check: Survives one byte at a time
r = Reader()
got = [m for byte in _m(b"slow") + _m(b"") + _m(b"line") for m in r.feed(bytes([byte]))]
assert got == [b"slow", b"", b"line"], f"an empty message counts too. Got {got}"
# check: Refuses a length that is too big
r = Reader(limit=100)
try:
    r.feed((2**31).to_bytes(4, "big")); assert False, "it should refuse before waiting for the data"
except ValueError: pass
# check: Any way of cutting the stream gives the same messages
import random as _r
_r.seed(2)
sent = [bytes(_r.randrange(256) for _ in range(_r.randrange(40))) for _ in range(60)]
wire, r, got = b"".join(map(_m, sent)), Reader(), []
while wire:
    n = _r.randint(1, 50); got += r.feed(wire[:n]); wire = wire[n:]
assert got == sent
```
