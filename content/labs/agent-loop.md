# The agent loop
Topic: agent-loops
Time: 25m

The whole idea of an agent, in about 20 lines. `model(messages)` returns either `{"text": "..."}`, which means it is finished, or `{"tool": name, "args": {...}}`.

Write `run(model, tools, goal, max_turns)`:

- Start with `[{"role": "user", "content": goal}]`.
- Add each model reply as `{"role": "assistant", "content": reply}`.
- Run the tool, then add `{"role": "tool", "content": result}`.
- If the tool is unknown or raises, the content is a string that starts with `"error: "`, and the loop continues.
- Return the final text, or `None` after `max_turns` calls to the model.

```python starter
def run(model, tools, goal, max_turns=8):
    messages = [{"role": "user", "content": goal}]
    reply = model(messages)
    return reply.get("text")
```

```python solution
def run(model, tools, goal, max_turns=8):
    messages = [{"role": "user", "content": goal}]
    for _ in range(max_turns):
        reply = model(messages)
        messages.append({"role": "assistant", "content": reply})
        if "text" in reply:
            return reply["text"]
        try:
            if reply["tool"] not in tools:
                raise LookupError(f"no tool called {reply['tool']}")
            result = tools[reply["tool"]](**reply["args"])
        except Exception as error:
            result = f"error: {error}"
        messages.append({"role": "tool", "content": result})
    return None
```

```python checks
# check: Uses a tool, then answers from the result
def model(messages):
    last = messages[-1]
    if last["role"] == "tool": return {"text": f"There are {last['content']} rows."}
    return {"tool": "count", "args": {"table": "orders"}}
assert run(model, {"count": lambda table: 42}, "How many orders?") == "There are 42 rows."
# check: Stops at the turn limit
turns = []
def never_done(messages): turns.append(1); return {"tool": "noop", "args": {}}
assert run(never_done, {"noop": lambda: "ok"}, "go", max_turns=5) is None, "it should give up and return None"
assert len(turns) == 5, f"the model was called {len(turns)} times, not 5"
# check: A broken tool becomes a message, not a crash
seen = []
def recovers(messages):
    if messages[-1]["role"] == "tool": seen.append(messages[-1]["content"]); return {"text": "recovered"}
    return {"tool": "bad", "args": {}}
def bad(): raise RuntimeError("disk full")
assert run(recovers, {"bad": bad}, "go") == "recovered"
assert str(seen[0]).startswith("error: ") and "disk full" in seen[0], f"the model saw {seen[0]!r}"
# check: So does a tool that does not exist
seen.clear()
assert run(recovers, {}, "go") == "recovered" and str(seen[0]).startswith("error: ")
# check: The model sees the whole history
lengths = []
def counting(messages):
    lengths.append(len(messages)); return {"text": "done"} if len(lengths) == 3 else {"tool": "noop", "args": {}}
run(counting, {"noop": lambda: "ok"}, "go")
assert lengths == [1, 3, 5], f"history lengths were {lengths}, expected [1, 3, 5]"
```
