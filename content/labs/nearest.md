# Nearest neighbours by hand
Topic: embeddings
Time: 15m

Write `nearest(query, items, k)`. `items` maps a name to a vector. Return the `k` best names with their cosine similarity, highest first, as `(name, score)` pairs.

A vector of all zeros has no direction, so skip it. Use only the standard library.

```python starter
import math

def cosine(a, b):
    return sum(x * y for x, y in zip(a, b))

def nearest(query, items, k):
    return []
```

```python solution
import heapq, math

def cosine(a, b):
    return sum(x * y for x, y in zip(a, b)) / (math.hypot(*a) * math.hypot(*b))

def nearest(query, items, k):
    scored = ((name, cosine(query, v)) for name, v in items.items() if any(v))
    return heapq.nlargest(k, scored, key=lambda pair: pair[1])
```

```python checks
# check: Cosine ignores length
assert abs(cosine([1, 0], [5, 0]) - 1) < 1e-9, "same direction should score 1, however long the vectors"
assert abs(cosine([1, 0], [0, 3])) < 1e-9, "a right angle should score 0"
# check: Best first
items = {"up": [0, 1], "right": [1, 0], "diagonal": [1, 1], "left": [-1, 0]}
got = nearest([2, 0.1], items, 2)
assert [n for n, _ in got] == ["right", "diagonal"], f"got {got}"
assert all(-1.0001 <= s <= 1.0001 for _, s in got), "scores must lie between -1 and 1"
# check: Skips empty vectors
assert [n for n, _ in nearest([1, 0], {"none": [0, 0], "x": [1, 0]}, 5)] == ["x"], "the zero vector should be left out"
```
