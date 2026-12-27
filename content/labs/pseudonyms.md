# Replace names, keep the joins
Topic: data-privacy
Time: 15m

Write two functions.

- `token(value, key)` returns `"p_"` followed by the first 16 hex characters of an HMAC-SHA256. Trim the value and make it lower case first, so that one person always gets the same token.
- `scrub(text, key)` replaces every email address in free text with its token, and leaves the rest alone.

```python starter
import hashlib, hmac, re

def token(value: str, key: bytes) -> str:
    return "p_" + hashlib.sha256(value.encode()).hexdigest()[:16]

def scrub(text: str, key: bytes) -> str:
    return text
```

```python solution
import hashlib, hmac, re

EMAIL = re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+")

def token(value: str, key: bytes) -> str:
    clean = value.strip().lower().encode()
    return "p_" + hmac.new(key, clean, hashlib.sha256).hexdigest()[:16]

def scrub(text: str, key: bytes) -> str:
    return EMAIL.sub(lambda m: token(m[0], key), text)
```

```python checks
# check: The same person always gets the same token
assert token(" Ada@Example.com ", b"k") == token("ada@example.com", b"k"), "spaces and case should not matter"
assert token("ada@example.com", b"k") != token("bob@example.com", b"k")
# check: Cannot be guessed without the key
import hashlib as _h
assert token("ada@example.com", b"k") != token("ada@example.com", b"other"), "the key has no effect"
assert _h.sha256(b"ada@example.com").hexdigest()[:16] not in token("ada@example.com", b"k"), "that is a plain hash, which anyone can compute"
# check: Has the right shape
t = token("x", b"k"); assert t.startswith("p_") and len(t) == 18, t
# check: Scrubs free text
out = scrub("Ask ada@example.com or bob.s+x@mail.co.uk. Not @home.", b"k")
assert "@example" not in out and "bob" not in out, out
assert out == f"Ask {token('ada@example.com', b'k')} or {token('bob.s+x@mail.co.uk', b'k')}. Not @home.", out
```
