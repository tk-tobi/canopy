# Parse, repair or give up
Topic: structured-outputs
Time: 20m
Packages: pydantic

`ask(prompt)` calls a model and returns text that should be JSON. Write `extract(ask, prompt)`, returning an `Invoice`.

If the reply does not parse or does not validate, ask **once** more. The second prompt must contain the original prompt and the error text. If that also fails, raise `ValueError`. An unknown due date must stay `None`, and a negative total is invalid.

```python starter
from datetime import date
from pydantic import BaseModel

class Invoice(BaseModel):
    number: str
    total: float
    due: date

def extract(ask, prompt):
    return Invoice.model_validate_json(ask(prompt))
```

```python solution
from datetime import date
from pydantic import BaseModel, Field, ValidationError

class Invoice(BaseModel):
    number: str
    total: float = Field(ge=0)
    due: date | None = None

def extract(ask, prompt):
    message = prompt
    for _ in range(2):
        try:
            return Invoice.model_validate_json(ask(message))
        except ValidationError as error:
            problem = error
            message = f"{prompt}\n\nYour last reply was not valid:\n{error}\nReply with corrected JSON only."
    raise ValueError("no valid invoice after one repair") from problem
```

```python checks
# check: Accepts a good reply
r = extract(lambda p: '{"number": "A1", "total": 12.5, "due": "2026-01-31"}', "read this")
assert r.number == "A1" and r.total == 12.5 and str(r.due) == "2026-01-31"
# check: Leaves an unknown date empty
assert extract(lambda p: '{"number": "A1", "total": 1, "due": null}', "x").due is None
# check: Repairs once, and shows the model the error
prompts = []
def second_time_lucky(p):
    prompts.append(p)
    return '{"number": "A1", "total": "lots"}' if len(prompts) == 1 else '{"number": "A1", "total": 3}'
assert extract(second_time_lucky, "read this").total == 3
assert "read this" in prompts[1] and "total" in prompts[1], "the second prompt needs the original request and the error"
# check: Refuses a negative total, then gives up
tries = []
def stubborn(p): tries.append(p); return '{"number": "A1", "total": -5}'
try:
    extract(stubborn, "x"); assert False, "a total of -5 was accepted"
except ValueError: pass
assert len(tries) == 2, f"asked {len(tries)} times, expected exactly 2"
# check: Handles a reply that is not JSON
tries.clear()
def chatty(p): tries.append(p); return "Sure! Here you go."
try: extract(chatty, "x"); assert False, "it should have raised ValueError"
except ValueError: pass
assert len(tries) == 2, f"asked {len(tries)} times, expected exactly 2"
```
