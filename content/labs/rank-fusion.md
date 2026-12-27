# Merge two rankings
Topic: reranking
Time: 10m

Keyword scores and vector scores live on different scales, so do not add them. Use their **positions** instead.

Write `fuse(rankings, k=60)`. Each ranking is a list of document IDs, best first. A document scores `1 / (k + rank)` in each list where it appears, with rank starting at 1. Return the IDs by total score, highest first, and break ties alphabetically.

```python starter
def fuse(rankings, k=60):
    return rankings[0]
```

```python solution
from collections import defaultdict

def fuse(rankings, k=60):
    scores = defaultdict(float)
    for ranking in rankings:
        for rank, doc in enumerate(ranking, start=1):
            scores[doc] += 1 / (k + rank)
    return sorted(scores, key=lambda doc: (-scores[doc], doc))
```

```python checks
# check: Agreement beats one good position
assert fuse([["a", "b", "c"], ["d", "b", "e"]])[0] == "b", "'b' is second in both lists, so it should win"
# check: Keeps documents from every list
assert set(fuse([["a"], ["b"], ["c"]])) == {"a", "b", "c"}
# check: Breaks ties alphabetically
assert fuse([["z", "m"], ["m", "z"]]) == ["m", "z"], "equal scores should come out in alphabetical order"
# check: Uses k
assert fuse([["a", "b"], ["c", "b"]], k=0)[0] == "a", "with k=0, first place (1.0) ties with two seconds (0.5 + 0.5), and 'a' comes first"
```
