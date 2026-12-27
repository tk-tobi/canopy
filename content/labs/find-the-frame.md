# Find the frame in the noise
Topic: serial-buses
Time: 30m

Bytes arrive over a serial line that sometimes drops or corrupts them. A frame is:

`0xAA`, a length *n*, then *n* bytes of payload, then two bytes of checksum, high byte first.

The checksum covers the length and the payload. Use `crc16`, which is given. Finish `Parser.feed(data)`: it takes whatever bytes have arrived, and returns a list of the complete, valid payloads found.

A frame may be split across calls. After a bad checksum, do not throw everything away: search again from the byte **after** the false start, because a good frame may be hiding inside. A length above 64 is also a false start.

```python starter
def crc16(data):
    crc = 0xFFFF
    for byte in data:
        crc ^= byte << 8
        for _ in range(8):
            crc = (crc << 1 ^ 0x1021 if crc & 0x8000 else crc << 1) & 0xFFFF
    return crc

class Parser:
    def __init__(self):
        self.buffer = bytearray()

    def feed(self, data):
        n = data[1]
        return [bytes(data[2:2 + n])]
```

```python solution
def crc16(data):
    crc = 0xFFFF
    for byte in data:
        crc ^= byte << 8
        for _ in range(8):
            crc = (crc << 1 ^ 0x1021 if crc & 0x8000 else crc << 1) & 0xFFFF
    return crc

class Parser:
    def __init__(self):
        self.buffer = bytearray()

    def feed(self, data):
        self.buffer += data
        found = []
        while True:
            start = self.buffer.find(0xAA)
            if start < 0:
                self.buffer.clear()
                return found
            del self.buffer[:start]
            if len(self.buffer) < 2:
                return found
            n = self.buffer[1]
            if n > 64:
                del self.buffer[0]
                continue
            if len(self.buffer) < n + 4:
                return found
            body = bytes(self.buffer[1:n + 2])
            if crc16(body) == int.from_bytes(self.buffer[n + 2:n + 4], "big"):
                found.append(body[1:])
                del self.buffer[:n + 4]
            else:
                del self.buffer[0]
```

```python checks
# check: Reads one frame
def _crc(data):
    crc = 0xFFFF
    for b in data:
        crc ^= b << 8
        for _ in range(8): crc = (crc << 1 ^ 0x1021 if crc & 0x8000 else crc << 1) & 0xFFFF
    return crc
def frame(p):
    body = bytes([len(p)]) + p
    return b"\xaa" + body + _crc(body).to_bytes(2, "big")
assert Parser().feed(frame(b"hello")) == [b"hello"]
# check: Reads several at once, with rubbish between
assert Parser().feed(b"\x00\x07" + frame(b"a") + b"\x55\x55" + frame(b"") + frame(b"bc")) == [b"a", b"", b"bc"]
# check: Waits for the rest
p, got = Parser(), []
for byte in frame(b"slow") + frame(b"line"): got += p.feed(bytes([byte]))
assert got == [b"slow", b"line"], f"one byte at a time gave {got}"
# check: Refuses a damaged frame, and recovers
bad = bytearray(frame(b"xyz")); bad[3] ^= 1
assert Parser().feed(bytes(bad) + frame(b"ok") + frame(b"ok2")) == [b"ok", b"ok2"]
# check: Finds a frame hidden behind a false start
p = Parser(); got = p.feed(b"\xaa\x05" + frame(b"real")) + p.feed(frame(b"next"))
assert got == [b"real", b"next"], f"got {got}"
# check: A silly length does not stall it
assert Parser().feed(b"\xaa\xff" + frame(b"fine")) == [b"fine"], "255 is over the limit of 64, so move on at once"
```
