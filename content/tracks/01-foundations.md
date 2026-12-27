# foundations: Foundations
Days: 1–15
Line: The ground everything else stands in. Skim what you know, test out of it, and slow down where you hesitate.

## python: Python
You already write it. The gap worth closing is between code that works and code a colleague can change safely: names, mutability, iteration, and cleanup.

- [ ] Explain why a mutable default argument bites, without running it
- [ ] Turn an index loop into iteration with `enumerate`, `zip` or a generator
- [ ] Write a context manager that cleans up even when the body raises
- [Python Names and Values](https://nedbatchelder.com/text/names1) by Ned Batchelder | read 25m | The clearest account of how assignment really works. It removes a whole class of bugs.
- [Transforming Code into Beautiful, Idiomatic Python](https://www.youtube.com/watch?v=OSGv2VnC0go) by Raymond Hettinger | watch 49m | Old syntax in places, timeless habits. Pause before each reveal and rewrite it yourself.
- [Python track](https://exercism.org/tracks/python) by Exercism | do 90m | Small exercises with free human mentoring. Do five, then read other people's answers.
- [Fluent Python, 2nd edition](https://www.fluentpython.com/) by Luciano Ramalho | book 240m paid | The one book to own. Start with the data model, then functions as objects.

Drill 45m: Take a script you wrote this year. Replace one loop with a generator, one `try/finally` with a context manager, and one dictionary of loose keys with a dataclass. Note which change made the code shorter.

Q: What does `def f(x, acc=[])` share between calls?
A: The same list object. Defaults are evaluated once, when `def` runs.
Q: When does a context manager's `__exit__` run if the body raises?
A: Always, with the exception details passed in. Returning a true value swallows the exception.
Q: Why use a generator instead of building a list?
A: It yields one item at a time, so memory stays flat however large the source is.

## oop: Object-oriented design
Needs: python
Classes are for keeping data and the rules about that data in one place. Most Python needs fewer classes than you think, and shallower ones.

- [ ] Choose between a dataclass, a plain function and a class, and say why
- [ ] Replace inheritance with composition in a small example
- [ ] Use a `Protocol` so a test can pass in a fake
- [Python's Class Development Toolkit](https://www.youtube.com/watch?v=HTLu2DFOdTg) by Raymond Hettinger | watch 46m | Builds one class through real customer requests, so every feature arrives with a reason.
- [Subclassing in Python Redux](https://hynek.me/articles/python-subclassing-redux/) by Hynek Schlawack | read 28m | Separates the good kind of subclassing from the two that hurt.
- [Python Design Patterns](https://python-patterns.guide/) by Brandon Rhodes | read 60m | Which classic patterns still matter in Python and which the language made unnecessary. Read "Composition over inheritance" first.

Drill 45m: Write a `Source` protocol with one method, `read()`. Give it a file version and an in-memory version, then test a function that takes any `Source` using only the in-memory one.

Q: What is composition over inheritance?
A: Hold another object and delegate to it, instead of becoming a subtype of it.
Q: What does `@dataclass(frozen=True)` give you?
A: Generated init, repr and equality, plus instances whose fields cannot be reassigned, so they can be hashed.
Q: How does a `Protocol` differ from an abstract base class?
A: It matches by shape. A class satisfies it by having the methods, without inheriting.

## dsa: Data structures and algorithms
Needs: python
Two payoffs: interviews, and noticing when a nested loop is about to meet a million rows.

- [ ] State the time and space cost of code you just wrote
- [ ] Recognise two pointers, sliding window, heap and BFS from the problem statement
- [ ] Solve a medium graph problem in 30 minutes, talking aloud
- [NeetCode roadmap](https://neetcode.io/roadmap) by NeetCode | do 300m | Problems grouped by pattern and in a sensible order. Do three per pattern before moving on.
- [6.006 Introduction to Algorithms](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/) by MIT OpenCourseWare | course 300m | The why behind the patterns. Lectures 1 to 9 cover most of what work and interviews use.
- [VisuAlgo](https://visualgo.net/en) by NUS | do 30m | Step through heaps, hash tables and graph searches one move at a time.

Drill 60m: Take one problem you solved with a nested loop and solve it again with a hash map. Time both on 10,000 and 100,000 items and write down the ratio.

Q: Average lookup cost in a hash map, and the worst case?
A: O(1) on average, O(n) if every key collides.
Q: When is a heap the right tool?
A: When you repeatedly need the smallest or largest item, such as top-k or merging sorted streams.
Q: What does BFS find that DFS does not?
A: The shortest path in an unweighted graph.

## git: Git and GitHub
Git gets easy once you see that commits are snapshots and branches are movable labels. After that, every command is about moving a label.

- [ ] Draw the commit graph before and after a rebase
- [ ] Recover a commit you thought you had lost
- [ ] Split messy work into commits a reviewer can follow
- [Learn Git Branching](https://learngitbranching.js.org/) by Peter Cottle | do 90m | A visual game that teaches the graph. The best hour you can spend on Git.
- [Version Control and Git](https://missing.csail.mit.edu/2026/version-control/) by MIT Missing Semester | read 20m | Starts from the data model, so the commands stop feeling random. The 2026 edition.
- [Pro Git](https://git-scm.com/book/en/v2) by Scott Chacon and Ben Straub | book 120m | Read chapters 2, 3 and 7. Dip into the rest when you need it.
- [GitHub Skills](https://learn.github.com/skills) by GitHub | do 60m | Short courses that run inside a real repository, with a bot checking your work.

Drill 30m: In a scratch repo, commit three times, `git reset --hard` back to the first, then bring the lost commits back with `git reflog`.

Q: What is a branch, physically?
A: A small file holding one commit hash.
Q: Merge or rebase: which one rewrites history?
A: Rebase. It makes new commits with new hashes, so avoid it on branches others have pulled.
Q: Where do you look for a commit no branch points to?
A: `git reflog`, which records where HEAD has been.

## linux: Linux and the shell
Every server, container and CI runner you touch is Linux. Being quick here makes everything else quicker.

- [ ] Find which process holds a port, and stop it
- [ ] Read and fix a permissions problem without `chmod 777`
- [ ] Write a script that fails loudly instead of carrying on
- [Bandit](https://overthewire.org/wargames/bandit/) by OverTheWire | do 180m | Learn the shell by breaking into the next level. Aim for level 15.
- [The Missing Semester](https://missing.csail.mit.edu/) by MIT | course 240m | The shell, editors, data wrangling and debugging: what degrees skip.
- [The Art of Command Line](https://github.com/jlevy/the-art-of-command-line) by Joshua Levy | read 28m | One dense page. Star the lines you did not know and use one a day.
- [ShellCheck](https://www.shellcheck.net/) by Vidar Holen | tool 5m | Paste any script in. It explains each mistake it finds.

Drill 40m: Write a script that lists the ten largest files under a folder, handles names with spaces, and stops on the first error. Get it past ShellCheck.

Q: What does `set -euo pipefail` do?
A: Stops on errors, on unset variables, and when any command in a pipe fails.
Q: What does permission `640` mean?
A: The owner reads and writes, the group reads, others get nothing.
Q: How do you see what is listening on port 8000?
A: `ss -ltnp` on Linux, or `lsof -i :8000`.

## http: HTTP
Most integration bugs are HTTP bugs: wrong method, missing header, unread status code, cached answer.

- [ ] Narrate what happens between pressing Enter and seeing a page
- [ ] Choose the right status code for five awkward cases
- [ ] Debug a failing request with `curl -v` alone
- [Overview of HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview) by MDN | read 10m | The short version. Follow its links to caching and CORS.
- [How DNS works](https://dnsimple.com/comics/how-dns-works/) by DNSimple | read 15m | A comic that makes resolvers and TTLs stick.
- [High Performance Browser Networking](https://hpbn.co/) by Ilya Grigorik | book 150m | Free online. Read the chapters on TCP, TLS and HTTP/2 to understand where latency comes from.
- [Mess with DNS](https://messwithdns.net/) by Julia Evans | do 30m | A real subdomain to break safely, with experiments to try.

Drill 30m: Use `curl -v` against an API you use at work. Find the TLS version, one caching header, and what happens when you send the wrong content type.

Q: What makes a method idempotent, and which common one is not?
A: Repeating it has the same effect as doing it once. POST is not idempotent.
Q: 401 or 403?
A: 401: we do not know who you are. 403: we know, and the answer is no.
Q: What does `ETag` with `If-None-Match` buy you?
A: A cheap 304 when nothing changed, with no body sent.

## rest-apis: REST API design
Needs: http
Designing an API means choosing what will be painful to change later: names, pagination, errors, and what happens when a call is repeated.

- [ ] Design pagination that survives rows being inserted mid-read
- [ ] Return errors a client can act on without reading prose
- [ ] Make a POST safe to retry
- [Web API design best practices](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design) by Microsoft | read 32m | The most complete single page: resources, versioning, pagination and long-running work.
- [Designing robust and predictable APIs with idempotency](https://stripe.com/blog/idempotency) by Stripe | read 7m | Why retries need idempotency keys, from the people who made them normal.
- [API Improvement Proposals](https://google.aip.dev/general) by Google | ref 30m | How Google settles arguments about naming and fields. Read 121, 132 and 158.
- [RFC 9457: Problem Details](https://www.rfc-editor.org/info/rfc9457/) by IETF | ref 15m | The standard shape for an error body. Use it instead of inventing one.

Drill 45m: Write the OpenAPI outline for a small bookings service: list, create, cancel. Decide the error shape, the pagination style, and what a repeated create returns.

Q: Why does cursor pagination beat offset pagination?
A: It does not skip or repeat rows when data changes, and it stays fast on deep pages.
Q: What does an idempotency key do?
A: Lets the server recognise a repeated request and return the first result instead of acting twice.
Q: Which status code fits a request that was accepted but not finished?
A: 202 Accepted, with somewhere to check progress.

## sql: SQL
Your most used language, so go past correct and into fast and readable: window functions, query plans, and what an index can and cannot do.

- [ ] Get the latest row per key with a window function
- [ ] Read a query plan and name the expensive step
- [ ] Explain why a function on an indexed column hides the index
- [Use The Index, Luke](https://use-the-index-luke.com/) by Markus Winand | read 150m | The best explanation of indexes there is, free, and it covers every major database.
- [Window functions quiz](https://www.windowfunctions.com/) by Windowfunctions.com | do 60m | Type answers in the browser and see rows move.
- [Select Star SQL](https://selectstarsql.com/) by Zi Chong Kao | do 120m | An interactive book built around one serious dataset. Good for thinking in questions.
- [SQL Murder Mystery](https://mystery.knightlab.com/) by Knight Lab | do 45m | Solve a crime with joins. A pleasant way to check you are not rusty.

Drill 45m: Take a slow query from a real project. Read its plan, write down your guess at the fix, make the change, and compare the two plans.

Q: `RANK`, `DENSE_RANK` or `ROW_NUMBER` for exactly one row per key?
A: `ROW_NUMBER`. The other two can give several rows the same number.
Q: Why can't you filter on a window function in `WHERE`?
A: `WHERE` runs before windows are computed. Use a subquery, a CTE or `QUALIFY`.
Q: What does `COUNT(column)` skip that `COUNT(*)` does not?
A: Rows where that column is null.

## testing: Testing
Needs: python
A test is worth writing if it would fail for a reason you care about. Pipelines need three kinds: logic, integration, and data.

- [ ] Write a parametrised test and a fixture without looking them up
- [ ] Decide what to fake and what to run for real
- [ ] Turn a bug into a failing test before fixing it
- [Get started with pytest](https://docs.pytest.org/en/stable/getting-started.html) by pytest | read 15m | Then read the pages on fixtures and parametrisation.
- [The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) by Ham Vocke | read 57m | What each layer is for, with code. Settles most "unit or integration?" arguments.
- [Obey the Testing Goat](https://www.obeythetestinggoat.com/) by Harry Percival | book 180m | Test-driven development done slowly on a real web app. Free to read online.
- [Hypothesis](https://hypothesis.readthedocs.io/en/latest/) by Hypothesis | do 40m | Describe the inputs and let it find the case you forgot. Excellent for parsers.

Drill 45m: Pick a function that parses something messy. Write three example tests, then one Hypothesis test that says "never raises, and output always has these keys". See what it finds.

Q: What is a flaky test, and why is it worse than no test?
A: One that passes and fails without code changes. It teaches people to ignore failures.
Q: What should you not mock?
A: The thing you are testing, and types you do not own when a small wrapper would do.
Q: What does a property-based test assert?
A: A rule that holds for every input, rather than one output for one input.

## customer-discovery: Customer discovery
Forward-deployed work fails more often from solving the wrong problem than from bad code. The skill is asking about the past, not pitching the future.

- [ ] Ask five questions about what someone did, with none about your idea
- [ ] Tell a compliment apart from evidence
- [ ] Leave a conversation with a number, a workaround or a commitment
- [How to Talk to Users](https://www.youtube.com/watch?v=MT4Ig2uqjTc) by Eric Migicovsky | watch 32m | Five questions that work and why. Start here.
- [The Mom Test, notes](https://mtlynch.io/book-reports/the-mom-test/) by Michael Lynch | read 8m | A builder's notes on the book, with the best questions pulled out. Reread it before each interview.
- [The Mom Test](https://www.momtestbook.com/) by Rob Fitzpatrick | book 180m paid | Short, funny, and it changes how you hold a conversation.
- [Talking to Humans](https://www.talkingtohumans.com/) by Giff Constable | book 60m | The logistics: who to talk to, how to find them, how many.

Drill 60m: Interview one person about a task they repeat every week. Ask only about the last time it happened. Write down the trigger, the steps, the workaround and what it cost them.

Q: What is wrong with "Would you use this?"
A: It asks for a prediction and invites politeness. Ask what they did last time instead.
Q: What are three signals of a real problem?
A: They have tried to solve it, it costs them time or money, and they can describe the last time it happened.
Q: What should you do when someone praises the idea?
A: Set it aside and steer back to what they do today.

## code-review: Code review and team habits
Needs: git
Review is where standards spread. Small changes, kind comments and written reasons beat clever process.

- [ ] Write a pull request description that says why, not only what
- [ ] Label a comment as blocking or not
- [ ] Split a 900-line change into three that each make sense
- [Google's code review guide](https://google.github.io/eng-practices/review/) by Google | read 45m | Both sides: how to review, and how to write a change that is easy to review.
- [How to Do Code Reviews Like a Human](https://mtlynch.io/human-code-reviews-1/) by Michael Lynch | read 18m | The human half that guides leave out.
- [Conventional Comments](https://conventionalcomments.org/) by Paul Slaughter | ref 5m | A tiny convention: say whether a comment is a nit, a question or an issue.

Drill 30m: Review one of your own merged pull requests from three months ago as if a stranger wrote it. Leave comments using the labels above.

Q: What standard does Google's guide use for approving a change?
A: Approve once it clearly improves the overall health of the code, even if it is not perfect.
Q: Why keep changes small?
A: They get reviewed faster and more thoroughly, and they are easy to roll back.
Q: What belongs in a pull request description?
A: The problem, why this approach, how it was tested, and anything a reviewer should look at closely.
