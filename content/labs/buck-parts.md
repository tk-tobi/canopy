# Choose the parts for a buck
Topic: dc-dc
Time: 20m

Write `design(vin, vout, iout, hz, ripple=0.3, vripple=0.05)` for an ideal buck converter, returning a dictionary:

- `duty`: the duty cycle.
- `inductor`: in henries, so that the current ripple, peak to peak, is `ripple * iout`. While the switch is on, the inductor sees `vin - vout`.
- `capacitor`: in farads, for an output ripple of `vripple` volts, peak to peak: `current_ripple / (8 * hz * vripple)`.
- `peak`: the highest inductor current. The inductor must not saturate below this.
- `boundary`: the load current at which the inductor current just touches zero.

Raise `ValueError` if a buck cannot make this voltage.

```python starter
def design(vin, vout, iout, hz, ripple=0.3, vripple=0.05):
    return {"duty": vin / vout, "inductor": 0, "capacitor": 0, "peak": iout, "boundary": 0}
```

```python solution
def design(vin, vout, iout, hz, ripple=0.3, vripple=0.05):
    if not 0 < vout < vin:
        raise ValueError("a buck can only step down")
    duty = vout / vin
    swing = ripple * iout
    return {
        "duty": duty,
        "inductor": (vin - vout) * duty / (hz * swing),
        "capacitor": swing / (8 * hz * vripple),
        "peak": iout + swing / 2,
        "boundary": swing / 2,
    }
```

```python checks
# check: Duty cycle
near = lambda a, b: abs(a - b) <= 1e-6 * abs(b)
d = design(12, 5, 3, 400e3)
assert near(d["duty"], 5 / 12), f"12 V to 5 V needs a duty of 0.417, not {d['duty']:.3f}"
# check: The inductor gives the ripple you asked for
on = d["duty"] / 400e3
assert near((12 - 5) * on / d["inductor"], 0.9), f"with {d['inductor'] * 1e6:.1f} µH the ripple is not 0.9 A"
# check: The capacitor
assert near(d["capacitor"], 0.9 / (8 * 400e3 * 0.05)), f"got {d['capacitor'] * 1e6:.2f} µF"
# check: Peak and boundary current
assert near(d["peak"], 3.45) and near(d["boundary"], 0.45), f"got {d['peak']}, {d['boundary']}"
# check: Doubling the frequency halves the parts
e = design(12, 5, 3, 800e3)
assert near(e["inductor"] * 2, d["inductor"]) and near(e["capacitor"] * 2, d["capacitor"])
# check: Refuses the impossible
for vout in (12, 15, 0, -5):
    try: design(12, vout, 1, 1e5); assert False, f"a buck cannot make {vout} V from 12 V"
    except ValueError: pass
```
