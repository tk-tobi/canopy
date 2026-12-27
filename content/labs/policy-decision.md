# Allow or deny?
Topic: iam
Time: 15m

Write `decide(statements, action, resource)`, returning `"Allow"` or `"Deny"`. Each statement has `Effect`, `Action` and `Resource`. The last two may be one string or a list, and `*` stands for any characters.

Follow the three rules in order: an explicit deny wins, then any allow, and otherwise the answer is deny. Actions ignore upper and lower case. Resources do not.

```python starter
def decide(statements, action, resource):
    for s in statements:
        if s["Action"] == action and s["Resource"] == resource:
            return s["Effect"]
    return "Deny"
```

```python solution
import re

def matches(patterns, value):
    if isinstance(patterns, str):
        patterns = [patterns]
    return any(re.fullmatch(re.escape(p).replace(r"\*", ".*"), value) for p in patterns)

def decide(statements, action, resource):
    lower = lambda p: p.lower() if isinstance(p, str) else [x.lower() for x in p]
    hits = {s["Effect"] for s in statements
            if matches(lower(s["Action"]), action.lower()) and matches(s["Resource"], resource)}
    return "Allow" if hits == {"Allow"} else "Deny"
```

```python checks
# check: No statement means deny
assert decide([], "s3:GetObject", "arn:x") == "Deny"
# check: Understands wildcards
p = [{"Effect": "Allow", "Action": "s3:Get*", "Resource": "arn:aws:s3:::data/*"}]
assert decide(p, "s3:GetObject", "arn:aws:s3:::data/a.csv") == "Allow", "s3:Get* covers s3:GetObject"
assert decide(p, "s3:PutObject", "arn:aws:s3:::data/a.csv") == "Deny"
assert decide(p, "s3:GetObject", "arn:aws:s3:::other/a.csv") == "Deny"
# check: Explicit deny wins, wherever it appears
allow = {"Effect": "Allow", "Action": "*", "Resource": "*"}
deny = {"Effect": "Deny", "Action": ["s3:DeleteObject"], "Resource": "*"}
assert decide([allow, deny], "s3:DeleteObject", "x") == decide([deny, allow], "s3:DeleteObject", "x") == "Deny"
assert decide([allow, deny], "s3:GetObject", "x") == "Allow"
# check: Lists, and case
p = [{"Effect": "Allow", "Action": ["sqs:SendMessage", "s3:getobject"], "Resource": ["arn:a", "arn:B"]}]
assert decide(p, "s3:GetObject", "arn:B") == "Allow", "actions ignore case"
assert decide(p, "s3:GetObject", "arn:b") == "Deny", "resources do not"
```
