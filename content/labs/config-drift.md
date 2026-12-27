# Find the drift
Topic: network-as-code
Time: 20m

Somebody changed a switch by hand. `wanted` is what the repository says and `actual` is what the devices say. Both look like `{"sw1": {"Gi1/0/1": 10, "Gi1/0/2": 20}}`, with a VLAN for each port that is in use.

Write `fix(wanted, actual)`. It returns the commands for each switch that needs them:

- For a port with the wrong VLAN, or missing from the device: `interface Gi1/0/1`, then `switchport access vlan 10`.
- For a port the repository does not know about: `interface Gi1/0/9`, then `shutdown`.

Go through the ports in the order of `wanted`, then the unknown ones in the order of `actual`. Leave out switches with nothing to change, so that running it twice does nothing the second time.

```python starter
def fix(wanted, actual):
    commands = {}
    for switch, ports in wanted.items():
        commands[switch] = []
        for port, vlan in ports.items():
            commands[switch] += [f"interface {port}", f"switchport access vlan {vlan}"]
    return commands
```

```python solution
def fix(wanted, actual):
    commands = {}
    for switch in {**wanted, **actual}:
        want, have = wanted.get(switch, {}), actual.get(switch, {})
        lines = []
        for port, vlan in want.items():
            if have.get(port) != vlan:
                lines += [f"interface {port}", f"switchport access vlan {vlan}"]
        for port in have:
            if port not in want:
                lines += [f"interface {port}", "shutdown"]
        if lines:
            commands[switch] = lines
    return commands
```

```python checks
# check: Does nothing when nothing has changed
same = {"sw1": {"Gi1/0/1": 10, "Gi1/0/2": 20}}
got = fix(same, {"sw1": {"Gi1/0/2": 20, "Gi1/0/1": 10}})
assert got == {}, f"there is no drift, so there should be no commands. Got {got}"
# check: Corrects only the port that is wrong
got = fix(same, {"sw1": {"Gi1/0/1": 10, "Gi1/0/2": 99}})
assert got == {"sw1": ["interface Gi1/0/2", "switchport access vlan 20"]}, f"got {got}"
# check: Sets up a port that is missing
got = fix(same, {"sw1": {"Gi1/0/1": 10}})
assert got == {"sw1": ["interface Gi1/0/2", "switchport access vlan 20"]}, f"got {got}"
# check: Shuts a port nobody asked for
got = fix(same, {"sw1": {"Gi1/0/9": 10, "Gi1/0/1": 10, "Gi1/0/2": 20}})
assert got == {"sw1": ["interface Gi1/0/9", "shutdown"]}, f"got {got}"
# check: Handles a switch that only one side knows
got = fix({"sw1": {"Gi1/0/1": 10}}, {"sw2": {"Gi1/0/5": 30}})
assert got == {"sw1": ["interface Gi1/0/1", "switchport access vlan 10"], "sw2": ["interface Gi1/0/5", "shutdown"]}, f"got {got}"
# check: Leaves its inputs alone
w, a = {"sw1": {"Gi1/0/1": 10}}, {"sw1": {"Gi1/0/2": 10}}
fix(w, a)
assert (w, a) == ({"sw1": {"Gi1/0/1": 10}}, {"sw1": {"Gi1/0/2": 10}})
```
