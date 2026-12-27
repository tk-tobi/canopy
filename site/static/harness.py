"""Runs a lab's checks. The browser and the test suite use this same file."""

import ast
import contextlib
import inspect
import io
import json
import re
import traceback

FLAGS = ast.PyCF_ALLOW_TOP_LEVEL_AWAIT


async def _run(source, name, space):
    result = eval(compile(source, name, "exec", flags=FLAGS), space)
    if inspect.isawaitable(result):
        await result


def _explain(error, name):
    """One line a learner can act on: what went wrong, and where in their code."""
    if isinstance(error, SyntaxError) and error.filename == name:
        return f"{type(error).__name__} on line {error.lineno}: {error.msg}"
    lines = [frame.lineno for frame in traceback.extract_tb(error.__traceback__) if frame.filename == name]
    where = f" on line {lines[-1]}" if lines else ""
    if isinstance(error, AssertionError) and not lines:
        return str(error) or "Not quite what was expected."
    return f"{type(error).__name__}{where}: {error}"


def split_checks(text):
    parts = re.split(r"^# check: (.+)$", text, flags=re.M)
    return list(zip(parts[1::2], parts[2::2]))


async def grade(source, checks):
    """Return {"error", "printed", "checks": [{"name", "ok", "why"}]}."""
    printed = io.StringIO()
    results = []
    error = None
    space = {"__name__": "answer"}
    with contextlib.redirect_stdout(printed):
        try:
            await _run(source, "answer", space)
        except Exception as problem:
            error = _explain(problem, "answer")
        else:
            for name, code in split_checks(checks):
                try:
                    await _run(code, "check", space)
                    results.append({"name": name, "ok": True, "why": ""})
                except Exception as problem:
                    results.append({"name": name, "ok": False, "why": _explain(problem, "answer")})
    return {"error": error, "printed": printed.getvalue()[-4000:], "checks": results}


async def grade_json(source, checks):
    return json.dumps(await grade(source, checks))
