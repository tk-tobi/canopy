# Verify a webhook signature
Topic: webhooks
Time: 15m

Write `verify(secret, header, body, now)`. The header looks like `t=1700000000,v1=5257a8…`. The signature is HMAC-SHA256, in hex, of the timestamp, a full stop and the raw body.

Return `True` only if the signature matches and the timestamp is within 300 seconds of `now`. Return `False` for anything malformed, and never raise.

```python starter
import hashlib, hmac

def verify(secret: bytes, header: str, body: bytes, now: int) -> bool:
    return True
```

```python solution
import hashlib, hmac

def verify(secret: bytes, header: str, body: bytes, now: int) -> bool:
    parts = dict(p.split("=", 1) for p in header.split(",") if "=" in p)
    stamp, sent = parts.get("t", ""), parts.get("v1", "")
    if not (stamp.isascii() and stamp.isdigit()) or abs(now - int(stamp)) > 300:
        return False
    want = hmac.new(secret, stamp.encode() + b"." + body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(want.encode(), sent.encode())
```

```python checks
# check: Accepts a genuine message
import hashlib as _h, hmac as _m
def _sign(t, body, key=b"s3cret"): return f"t={t},v1=" + _m.new(key, str(t).encode() + b"." + body, _h.sha256).hexdigest()
assert verify(b"s3cret", _sign(1000, b'{"a": 1}'), b'{"a": 1}', 1010) is True, "a valid signature was refused"
# check: Refuses a changed body
assert verify(b"s3cret", _sign(1000, b'{"a": 1}'), b'{"a": 2}', 1010) is False, "the body was changed and still accepted"
# check: Refuses the wrong secret
assert verify(b"s3cret", _sign(1000, b"x", b"other"), b"x", 1000) is False, "signed with another key and still accepted"
# check: Refuses an old message
assert verify(b"s3cret", _sign(1000, b"x"), b"x", 1301) is False, "301 seconds old should be refused"
assert verify(b"s3cret", _sign(1000, b"x"), b"x", 1300) is True, "300 seconds is still allowed"
# check: Survives nonsense headers
for bad in ("", "t=", "v1=abc", "t=abc,v1=def", "t=1000", "t=1000,v1=é"):
    assert verify(b"s3cret", bad, b"x", 1000) is False, f"header {bad!r} should be refused"
```
