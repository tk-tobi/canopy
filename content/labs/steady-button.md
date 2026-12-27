# Steady a bouncing button
Topic: interrupts-timing
Time: 15m

A timer interrupt calls `sample(level)` every millisecond with 0 or 1. Finish `Button`.

The state changes only after `need` samples **in a row** that differ from it. Any sample that agrees with the current state starts the count again. `sample` returns `"press"` when the state goes to 1, `"release"` when it goes to 0, and otherwise `None`.

It must never wait or loop: this runs inside an interrupt.

```python starter
class Button:
    def __init__(self, need=10):
        self.need = need
        self.state = 0

    def sample(self, level):
        if level != self.state:
            self.state = level
            return "press" if level else "release"
```

```python solution
class Button:
    def __init__(self, need=10):
        self.need = need
        self.state = 0
        self.count = 0

    def sample(self, level):
        if level == self.state:
            self.count = 0
            return None
        self.count += 1
        if self.count < self.need:
            return None
        self.state, self.count = level, 0
        return "press" if level else "release"
```

```python checks
# check: One clean press gives one event
def feed(b, levels): return [(i, e) for i, e in enumerate(b.sample(x) for x in levels) if e]
got = feed(Button(5), [0] * 3 + [1] * 20)
assert got == [(7, "press")], f"expected one press on the fifth 1, got {got}"
# check: Bouncing gives one event, not many
got = feed(Button(5), [1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1])
assert got == [(11, "press")], f"got {got}"
# check: A spike is ignored
assert feed(Button(5), [0] * 5 + [1] * 4 + [0] * 20) == [], "four samples are not enough"
# check: Press, then release
got = [e for _, e in feed(Button(3), [1] * 5 + [0, 1, 0, 0, 0, 0] + [1] * 5)]
assert got == ["press", "release", "press"], f"got {got}"
```
