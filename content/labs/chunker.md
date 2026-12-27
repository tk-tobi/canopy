# Chunk at natural boundaries
Topic: chunking
Time: 20m

Write `chunk(text, limit)`. Paragraphs are separated by a blank line. Pack whole paragraphs together, joined by a blank line, for as long as the chunk stays within `limit` characters.

A single paragraph longer than `limit` is split between words, never inside one. No chunk may exceed `limit`, and no text may be lost. You can assume that no word is longer than `limit`.

```python starter
def chunk(text, limit):
    return [text[i:i + limit] for i in range(0, len(text), limit)]
```

```python solution
import textwrap

def chunk(text, limit):
    pieces = []
    for paragraph in filter(None, (p.strip() for p in text.split("\n\n"))):
        if len(paragraph) <= limit:
            pieces.append(paragraph)
        else:
            pieces += textwrap.wrap(paragraph, limit, break_long_words=False, break_on_hyphens=False)
    chunks = []
    for piece in pieces:
        if chunks and len(chunks[-1]) + 2 + len(piece) <= limit:
            chunks[-1] += "\n\n" + piece
        else:
            chunks.append(piece)
    return chunks
```

```python checks
# check: Packs short paragraphs together
assert chunk("aaa\n\nbbb\n\nccc", 8) == ["aaa\n\nbbb", "ccc"], f"got {chunk('aaa' + chr(10)*2 + 'bbb' + chr(10)*2 + 'ccc', 8)}"
# check: Never goes over the limit
text = "\n\n".join(" ".join(["word"] * n) for n in (3, 40, 1, 12, 7))
assert max(map(len, chunk(text, 50))) <= 50, "one chunk is too long"
# check: Splits a long paragraph between words
got = chunk("one two three four five", 9)
assert all(w in "one two three four five".split() for c in got for w in c.split()), f"a word was cut: {got}"
# check: Loses nothing
assert " ".join(chunk(text, 50)).split() == text.split(), "some words are missing or out of order"
# check: Ignores empty input
assert chunk("", 10) == [] and chunk("\n\n\n\n", 10) == [], "no text should give no chunks"
```
