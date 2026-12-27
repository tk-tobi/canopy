# Canopy

My skill tree, made explorable. A self-paced path through software, data, agents, cloud, security and electrical engineering: hand-picked resources, labs that run in the browser, and questions that come back before you forget them.

**https://tk-tobi.github.io/canopy/**

Each area is a tree seen from above and each topic is a leaf. Learn a topic and its leaf fills in.

## What is in it

- **166 topics in 15 areas.** The main path is a [90-day Forward Deployed Engineer roadmap](https://www.instagram.com/rohak_arya/): foundations, backend, LLMs, agents, production, solutions. An electrical path covers circuits, power engineering, power electronics, hardware and firmware. Four branches cover data platforms, security, ad tech and languages.
- **600 resources**, each with a reason to use it and an honest time.
- **48 labs.** 24 in Python, 10 in SQL, 14 to play with. Nothing to install.
- **22 quests**, which are projects with a clear finish.

## Going at your own pace

- **Sessions.** Say how long you have. You get what is due for review, then the next step of your current topic, sized to fit.
- **Test out.** Answer a topic's three questions and mark it as learned.
- **Plan.** Set your hours and order. Dates count from today, so nothing is ever overdue.
- **Review.** Questions return after 1, 3, 7, 16, 35 and 90 days.

Progress lives in your browser. There is no account and no tracking. **Plan** has a link for moving it to another computer, a backup, and an export of your notes as Markdown.

## Run it locally

```bash
uv sync
uv run python site/build.py
uv run python -m http.server --directory _site 8000
```

Then open <http://127.0.0.1:8000>.

## Add to it

All the content is Markdown in [`content/`](content/). A typo in the format stops the build and names the line.

**A resource** is one line in a topic. The kinds are `read`, `watch`, `do`, `course`, `book`, `ref` and `tool`. The first two free ones, not counting `ref` and `tool`, become the essentials.

```markdown
- [Title](https://example.com) by Author | read 12m | Why it is worth the time.
- [Title](https://example.com) by Author | book 240m paid | Which chapters to read.
```

**A topic** is a section in a file under [`content/tracks/`](content/tracks/):

```markdown
## topic-id: Title
Needs: another-topic, and-another
Why it matters, in a sentence or two.

- [ ] Something you will be able to do (three of these)
- [Title](https://example.com) by Author | read 12m | A note.

Drill 45m: One exercise, using real work where possible.

Q: A question? (three of these)
A: Its answer.
```

**A lab** is a file in [`content/labs/`](content/labs/). Copy one that is close. The tests fail if its solution does not pass or its starting point already does.

**A quest** is a section in [`content/quests.md`](content/quests.md).

## Tests

```bash
uv run pytest                                     # content, labs and built pages
node --test tests/schedule.test.mjs               # sessions, reviews and forecasts
uv run --group browser playwright install chromium
uv run --group browser pytest tests/browser -n 4  # a real browser
uv run python tools/check_links.py                # every link
```

Links are checked every Monday, and an issue is opened if any have died.

## How it is built

`site/build.py` turns `content/` into static pages. `site/trees.py` draws the trees. The scripts in `site/static/` are plain modules with no build step, and the rules for pacing are in `schedule.js`. Python runs on [Pyodide](https://pyodide.org/) and SQL on [DuckDB-Wasm](https://duckdb.org/docs/stable/clients/wasm/overview), and both load only on lab pages.

The resources belong to their authors.
