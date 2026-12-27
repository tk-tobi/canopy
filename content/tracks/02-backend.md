# backend: Backend
Days: 16–30
Line: Turn logic into a service other people can depend on, with real users, real failures and real retries.

## fastapi: FastAPI
Needs: rest-apis, python
Type hints become validation, docs and editor support. The parts that matter in production are dependencies, background work and knowing when `async` helps.

- [ ] Share a database session through a dependency, and swap it in a test
- [ ] Say when to write `def` and when to write `async def`
- [ ] Return a typed response model that hides internal fields
- [FastAPI tutorial](https://fastapi.tiangolo.com/tutorial/) by FastAPI | read 150m | One of the best tutorials in software. Type along through "Bigger Applications".
- [FastAPI best practices](https://github.com/zhanymkanov/fastapi-best-practices) by Zhanymkan | read 22m | Opinions from running it in production, especially on structure and blocking calls.
- [Full-stack FastAPI template](https://github.com/fastapi/full-stack-fastapi-template) by FastAPI | ref 45m | Read it as a reference for tests, settings and deployment. You need not adopt it.

Drill 60m: Build one resource with list, create and delete. Override the database dependency in a test so nothing touches a real database.

Q: What happens to a plain `def` endpoint in FastAPI?
A: It runs in a thread pool, so blocking calls do not stop the event loop.
Q: What is the danger of a blocking call inside `async def`?
A: It freezes the event loop, so every other request waits.
Q: What does `response_model` protect you from?
A: Leaking fields you did not mean to return.

## pydantic: Pydantic
Needs: python
Parse, don't just check. Turn untrusted input into a typed object at the edge, and the rest of your code can stop worrying.

- [ ] Write a validator that fixes input, and one that rejects it
- [ ] Load settings from the environment with types
- [ ] Model "one of these shapes" with a discriminated union
- [Pydantic docs](https://pydantic.dev/docs/validation/latest/get-started/) by Pydantic | read 60m | Read models, fields, validators, then unions. Skip the internals.
- [Pydantic: Simplifying Data Validation](https://realpython.com/python-pydantic/) by Real Python | read 35m | A gentler walk through the same ground, with settings management.

Drill 40m: Model an event feed that carries three event types with different fields. Use a discriminated union and make an unknown type produce a clear error.

Q: What does "parse, don't validate" mean?
A: Convert input into a type that cannot hold a bad value, so later code need not check again.
Q: What is strict mode for?
A: Refusing helpful conversions, such as the text "1" becoming the number 1.
Q: Why use a discriminated union?
A: One field picks the model, so errors are precise and validation is faster.

## postgresql: PostgreSQL
Needs: sql
The default answer for most applications, and the easiest place to learn how databases really behave.

- [ ] Read `EXPLAIN (ANALYZE, BUFFERS)` and act on it
- [ ] Explain what MVCC keeps, and why vacuum exists
- [ ] Pick between B-tree, GIN and partial indexes
- [PostgreSQL Exercises](https://pgexercises.com/) by Alisdair Owens | do 90m | One schema, rising difficulty, checked in the browser.
- [Postgres tutorials](https://www.crunchydata.com/developers/tutorials) by Crunchy Data | do 90m | A live Postgres in the page. Do the ones on indexes and query plans.
- [The Internals of PostgreSQL](https://www.interdb.jp/pg/) by Hironobu Suzuki | read 120m | How it works underneath. Chapters 5 and 6 explain MVCC and vacuum.
- [Don't Do This](https://wiki.postgresql.org/wiki/Don%27t_Do_This) by PostgreSQL wiki | read 20m | Common mistakes with reasons. `timestamp` without a zone is first in line.

Drill 45m: Load a million generated rows. Find a query that scans the table, add an index that fixes it, then find a query the index does not help.

Q: Why does an `UPDATE` in Postgres leave a dead row behind?
A: MVCC writes a new row version so older transactions can still read the old one.
Q: When is a partial index useful?
A: When queries only ever touch a small, known slice, such as unpaid orders.
Q: `timestamp` or `timestamptz`?
A: `timestamptz`. It stores an exact moment.

## crud: CRUD and migrations
Needs: fastapi, postgresql
Create, read, update, delete sounds trivial until two people edit the same row and the table needs a new column with no downtime.

- [ ] Add a non-null column to a busy table without locking it for long
- [ ] Stop two edits from silently overwriting each other
- [ ] Spot an N+1 query in a log
- [SQLAlchemy unified tutorial](https://docs.sqlalchemy.org/en/20/tutorial/) by SQLAlchemy | read 120m | Learn Core first, then the ORM. It explains what every other tool hides.
- [SQLModel](https://sqlmodel.tiangolo.com/) by Sebastián Ramírez | read 60m | The lighter option that pairs with FastAPI.
- [Alembic tutorial](https://alembic.sqlalchemy.org/en/latest/tutorial.html) by Alembic | read 28m | Versioned schema changes. Always read what autogenerate wrote.
- [We need tool support for keyset pagination](https://use-the-index-luke.com/no-offset) by Markus Winand | read 5m | Five minutes that will change how you write list endpoints.

Drill 60m: Add a `version` column to one table and make updates fail when the version has moved on. Then write the migration in two safe steps.

Q: What is an N+1 query?
A: One query for a list, then one more per row. Fix it with a join or an eager load.
Q: What is optimistic locking?
A: Update only if the version you read is still current. If no row matches, someone got there first.
Q: What is the safe order for renaming a column in a live system?
A: Add the new one, write to both, backfill, switch reads, then drop the old one.

## authentication: Authentication
Needs: http
Proving who someone is. Use a library or a provider when you can, but know what it does, because you will be the one debugging it.

- [ ] Store a password so that a leaked table is not a disaster
- [ ] Explain sessions and signed tokens, and when each fits
- [ ] Walk through the authorization code flow with PKCE
- [The Copenhagen Book](https://copenhagen.pilcrowonpaper.com/) by Pilcrow | read 90m | A short, modern guide to building auth properly. Sessions, tokens, passkeys, resets.
- [OAuth 2.0 Simplified](https://www.oauth.com/) by Aaron Parecki | read 90m | The readable version of the spec, by one of its editors.
- [Authentication cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) by OWASP | ref 27m | The checklist to hold your work against.
- [FastAPI security tutorial](https://fastapi.tiangolo.com/tutorial/security/) by FastAPI | read 40m | The same ideas as working code.

Drill 60m: Add login to the API you built. Hash with Argon2, keep sessions server-side, and make logout really end the session.

Q: Why hash passwords with Argon2 or bcrypt and not SHA-256?
A: They are slow on purpose, so guessing billions of passwords is impractical.
Q: What is the main drawback of a stateless token?
A: You cannot easily revoke it before it expires.
Q: What does PKCE protect against?
A: Someone stealing the authorization code and swapping it for a token.

## authorization: Authorization
Needs: authentication
Deciding what someone may do. Broken access control keeps topping the OWASP list because it is easy to forget one check.

- [ ] Put the check in one place that every route must pass through
- [ ] Choose between roles, attributes and relationships for a given product
- [ ] Write a test that proves user A cannot read user B's record
- [Authorization Academy](https://www.osohq.com/academy) by Oso | read 90m | Vendor-written but fair. Roles, relationships, and where to enforce them.
- [Access control vulnerabilities](https://portswigger.net/web-security/access-control) by PortSwigger | do 90m | Read it, then do the free labs. Breaking it teaches you to build it.
- [Zanzibar Academy](https://www.zanzibar.academy/) by Auth0 | read 30m | How Google does permissions for everything, explained step by step.
- [Authorization cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) by OWASP | ref 20m | Deny by default, check every request, and the rest.

Drill 45m: List every endpoint in your API and who may call it. Write one failing-access test per row before you write the checks.

Q: What is an insecure direct object reference?
A: Changing an ID in a request and getting someone else's data, because ownership was never checked.
Q: Roles or relationships for "editors of this folder"?
A: Relationships. The permission depends on the link between a person and a thing.
Q: What should the default decision be when no rule matches?
A: Deny.

## webhooks: Webhooks
Needs: rest-apis, authentication
Other systems calling yours. They arrive twice, out of order, late, and sometimes from someone pretending.

- [ ] Verify a signature in constant time, and reject old timestamps
- [ ] Answer in milliseconds and do the work later
- [ ] Handle the same event twice with one effect
- [Webhooks.fyi](https://webhooks.fyi/) by ngrok | read 40m | A catalogue of how real providers secure webhooks, good and bad.
- [Receive Stripe events](https://docs.stripe.com/webhooks) by Stripe | read 21m | The reference implementation most others copy.
- [Validating webhook deliveries](https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries) by GitHub | read 6m | Signature checks with test values you can run.
- [Standard Webhooks](https://www.standardwebhooks.com/) by Standard Webhooks | ref 20m | An open spec for sending them. Follow it when you are the provider.

Drill 45m: Receive GitHub webhooks from a test repo through a tunnel. Check the signature, store the delivery ID, and redeliver one to prove nothing happens twice.

Q: Why compare signatures with `hmac.compare_digest`?
A: An ordinary comparison stops at the first difference, and that timing leaks the answer.
Q: Why sign the raw body and not the parsed JSON?
A: Parsing and re-serialising can change the bytes, so the signature no longer matches.
Q: What should a handler do before processing?
A: Verify, record the event ID, return 2xx quickly, then process from a queue.

## async-python: Async Python
Needs: python
Async is for waiting on many things at once. It does nothing for heavy computation, and one blocking call spoils it.

- [ ] Run 100 requests with at most 10 in flight
- [ ] Cancel the rest when one task fails
- [ ] Explain why `time.sleep` in a coroutine stops everything
- [A conceptual overview of asyncio](https://docs.python.org/3/howto/a-conceptual-overview-of-asyncio.html) by Python docs | read 25m | Written to give you a mental model. Read it before any tutorial.
- [Python's asyncio: a hands-on walkthrough](https://realpython.com/async-io-python/) by Real Python | read 36m | Practical patterns, including queues.
- [Python Concurrency From the Ground Up](https://www.youtube.com/watch?v=MCs5OvhV9S4) by David Beazley | watch 47m | Live-codes an event loop from nothing. Unforgettable.
- [Notes on structured concurrency](https://vorpus.org/blog/notes-on-structured-concurrency-or-go-statement-considered-harmful/) by Nathaniel J. Smith | read 31m | The essay behind `TaskGroup`. Why background tasks need an owner.

Drill 40m: Fetch 50 pages three ways: one by one, all at once, and with a semaphore of 5. Record the time and the errors for each.

Q: What does `await` do?
A: Pauses this coroutine and lets the event loop run others until the result is ready.
Q: How do you call blocking code from a coroutine?
A: `asyncio.to_thread(...)`, or a process pool if it is heavy on CPU.
Q: What does `TaskGroup` do when one task raises?
A: Cancels the others, waits for them, then raises the errors together.

## docker: Docker
Needs: linux
A container is a normal process with a restricted view of the machine. Once you believe that, images and volumes make sense.

- [ ] Write a multi-stage build that runs as a non-root user
- [ ] Order layers so a code change does not reinstall everything
- [ ] Get a shell in a broken container and find out why
- [Docker's learning path](https://docs.docker.com/learn/) by Docker | do 90m | The official start. Do it with your own project, not theirs.
- [Containers From Scratch](https://www.youtube.com/watch?v=8fi7uSYlOdc) by Liz Rice | watch 43m | Builds a container in a few dozen lines of Go. The magic goes, the understanding stays.
- [Building best practices](https://docs.docker.com/build/building/best-practices/) by Docker | read 29m | Caching, multi-stage builds, and pinning.
- [Production-ready Docker for Python](https://pythonspeed.com/docker/) by Itamar Turner-Trauring | read 60m | The Python-specific traps: base images, wheels, signals and slow builds.
- [iximiuz Labs](https://labs.iximiuz.com/) by Ivan Velichko | do 60m | Real machines in the browser for practising. Many labs are free.

Drill 45m: Containerise your API. Get the image under 200 MB, run it as non-root, and make a one-line code change rebuild in under five seconds.

Q: What is the difference between an image and a container?
A: An image is a read-only stack of layers. A container is a running process with a writable layer on top.
Q: Why copy the lock file and install before copying the source?
A: The install layer is cached until dependencies change.
Q: Why does the app sometimes ignore Ctrl-C in a container?
A: The shell form of `CMD` puts a shell at PID 1, and it does not pass the signal on. Use the JSON form.

## api-integrations: API integrations
Needs: http, async-python
Calling systems you do not control. Assume they are slow, limited, occasionally wrong, and about to change.

- [ ] Set a timeout on every call, and justify the number
- [ ] Retry only what is safe, with backoff and jitter
- [ ] Respect a rate limit before you hit it
- [Timeouts, retries, and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) by Marc Brooker, AWS | read 11m | The best eleven minutes on the subject.
- [HTTPX](https://www.python-httpx.org/) by Encode | read 30m | A modern client. Read the pages on timeouts and connection pools.
- [Implementing Stripe-like idempotency keys](https://brandur.org/idempotency-keys) by Brandur Leach | read 28m | How to make a multi-step process safe to repeat. Dense and worth it.
- [Tenacity](https://tenacity.readthedocs.io/en/latest/) by Tenacity | ref 11m | Retries as a decorator, once you know what you want.
- [Rate limits](https://docs.stripe.com/rate-limits) by Stripe | read 9m | How a good provider thinks about limits, from the other side.

Drill 45m: Wrap a public API in a small client: timeout, retries on 429 and 5xx only, `Retry-After` honoured, and a test that fakes two failures followed by a success.

Q: Why add jitter to backoff?
A: Without it, clients that failed together retry together and knock the service over again.
Q: Which failures should you not retry?
A: Most 4xx errors. The request is wrong, so repeating it changes nothing.
Q: What happens when every layer retries three times?
A: Load multiplies. Three layers make 27 calls out of one. Retry at one layer.

## caching: Caching with Redis
Needs: api-integrations
A cache trades correctness for speed. Decide how stale is acceptable before you add one.

- [ ] State the freshness your users can tolerate, in seconds
- [ ] Prevent a stampede when a popular key expires
- [ ] Say what happens to your service when the cache is empty
- [Caching](https://planetscale.com/blog/caching) by Ben Dicken | read 12m | Beautiful interactive pictures of hit rates and eviction. Start here.
- [Caching challenges and strategies](https://builder.aws.com/content/3K9TeXp6strMiJ4vhakpRD7BQWO/caching-challenges-and-strategies) by Matt Brinkley and Jas Chhabra, AWS | read 16m | How caches cause outages, and how Amazon avoids it.
- [Develop with Redis](https://redis.io/docs/latest/develop/) by Redis | do 75m | Data types first, then the client for your language.
- [Memcached wiki](https://github.com/memcached/memcached/wiki) by Memcached | ref 20m | The simpler tool, and a good contrast in design.

Drill 40m: Put a cache in front of one slow query. Measure the hit rate, then flush it under load and watch what the database does.

Q: What is cache-aside?
A: Look in the cache, on a miss read the source, then store the result with an expiry.
Q: What is a cache stampede?
A: Many requests miss at the same moment and all hit the source together.
Q: Why add randomness to expiry times?
A: So that keys written together do not all expire together.
