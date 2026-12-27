# Who wins, and what do they pay?
Topic: ad-auctions
Time: 15m

Write `clear(bids, floor, rule)`. `bids` maps a bidder to a price in cents. `rule` is `"first"` or `"second"`.

Bids under the floor do not count. The highest bid wins, and ties go to the name that comes first alphabetically. In a first-price auction the winner pays their bid. In a second-price auction they pay the next highest valid bid plus one cent, but never more than their own bid, and the floor when nobody else is valid.

Return `(winner, price)`, or `None` if nobody qualifies.

```python starter
def clear(bids, floor, rule):
    winner = max(bids, key=bids.get)
    return winner, bids[winner]
```

```python solution
def clear(bids, floor, rule):
    valid = sorted((-price, name) for name, price in bids.items() if price >= floor)
    if not valid:
        return None
    top, winner = -valid[0][0], valid[0][1]
    if rule == "first":
        return winner, top
    if len(valid) == 1:
        return winner, floor
    return winner, min(top, -valid[1][0] + 1)
```

```python checks
# check: First price
assert clear({"a": 200, "b": 350}, 100, "first") == ("b", 350)
# check: Second price
assert clear({"a": 200, "b": 350}, 100, "second") == ("b", 201), "b pays one cent more than a"
# check: The floor
assert clear({"a": 90, "b": 350}, 100, "second") == ("b", 100), "a is below the floor, so b pays the floor"
assert clear({"a": 90}, 100, "first") is None and clear({}, 0, "second") is None
# check: Ties
assert clear({"z": 300, "m": 300}, 0, "second") == ("m", 300), "a tie costs the bid itself, never a cent more"
```
