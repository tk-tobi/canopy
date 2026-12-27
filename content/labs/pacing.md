# Make a budget last all day
Topic: ad-serving
Time: 20m

A campaign that spends its budget by 9 a.m. misses everyone who arrives later. Write `Pacer`.

At time `t` seconds into a day of `day` seconds, the campaign should have spent no more than its fair share so far, `budget * t / day`, plus `slack` cents of headroom. `allow(t, price)` returns `True` and records the spend if this purchase stays within that line **and** within the total budget. Otherwise it returns `False` and records nothing.

```python starter
class Pacer:
    def __init__(self, budget, day=86400, slack=0):
        self.budget, self.day, self.slack = budget, day, slack
        self.spent = 0

    def allow(self, t, price):
        self.spent += price
        return True
```

```python solution
class Pacer:
    def __init__(self, budget, day=86400, slack=0):
        self.budget, self.day, self.slack = budget, day, slack
        self.spent = 0

    def allow(self, t, price):
        line = min(self.budget, self.budget * t / self.day + self.slack)
        if self.spent + price > line:
            return False
        self.spent += price
        return True
```

```python checks
# check: Never spends more than the budget
p = Pacer(1000, day=100, slack=50)
for t in range(101):
    for _ in range(20): p.allow(t, 7)
assert p.spent <= 1000, f"spent {p.spent} of 1000"
# check: Stays on the line through the day
p = Pacer(1000, day=100)
at = {}
for t in range(101):
    for _ in range(20): p.allow(t, 5)
    at[t] = p.spent
assert at[50] <= 500, f"half way through it had spent {at[50]}"
assert at[50] >= 480 and at[100] >= 980, f"it is holding back too much: {at[50]} at half time, {at[100]} at the end"
# check: A refusal costs nothing
p = Pacer(100, day=10)
assert p.allow(0, 5) is False and p.spent == 0, "at time 0 with no slack, nothing may be spent"
# check: Slack allows an early start
assert Pacer(100, day=10, slack=5).allow(0, 5) is True
```
