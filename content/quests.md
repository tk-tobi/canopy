## rest-api: Python REST API
Track: foundations
Time: 8h
Uses: python, rest-apis, http, testing, sql
A small service with real data behind it, written without a framework's help on the design decisions. Choose something you would use: a reading log, a gear list, a bookings desk.

- [ ] Write the OpenAPI outline before any code
- [ ] Create, list, update and delete one resource, stored in SQLite
- [ ] Cursor pagination on the list
- [ ] One error shape everywhere, with sensible status codes
- [ ] A repeated create with the same idempotency key returns the first result
- [ ] Tests that run in under five seconds
Done: Someone else can use it from the README alone, and a retry never creates a duplicate.
Stretch: Generate a typed client from the OpenAPI file and use it in the tests.

## requirements-doc: Business requirements document
Track: foundations
Time: 5h
Uses: customer-discovery, technical-documentation
Interview a real person about a real chore, then write the document you would want to be handed before building anything.

- [ ] Interview one person for 30 minutes, about the past only
- [ ] Describe the process today in ten lines or fewer
- [ ] Write the problem, and what it costs, with a number
- [ ] List what success looks like in terms you can measure
- [ ] Say what is out of scope
- [ ] Get the person to correct it, then fix it
Done: The person you interviewed says "yes, that is my problem" and changes nothing important.
Stretch: Interview a second person who does the same job, and record where they disagree.

## secure-api: Authenticated backend API
Track: backend
Time: 12h
Uses: fastapi, pydantic, postgresql, crud, authentication, authorization, docker
Two kinds of user, one database, and proof that neither can reach what they should not.

- [ ] Sign-up, login and logout, with Argon2 and server-side sessions
- [ ] Two roles, plus ownership checks on every record
- [ ] A test for each endpoint proving the wrong user is refused
- [ ] Migrations that run by themselves on start
- [ ] A container under 200 MB that runs as a non-root user
Done: You hand a friend an account and ten minutes, and they cannot read your data.
Stretch: Add sign-in with an outside provider using OpenID Connect.

## third-party: Third-party API integration
Track: backend
Time: 8h
Uses: api-integrations, webhooks, async-python, caching
Connect to a service you do not control and stay correct when it misbehaves.

- [ ] A client with timeouts, bounded retries, backoff and jitter
- [ ] Respect the provider's rate limit before hitting it
- [ ] Receive its webhooks, check the signatures, ignore repeats
- [ ] A fake provider in the tests that is slow, wrong and down on demand
- [ ] A nightly check that finds anything the webhooks missed
Done: You pull the network cable for a minute in the middle of a sync, and the data still ends up right.
Stretch: Put the calls behind a circuit breaker and show it opening.

## rag-app: Production-grade RAG application
Track: llm
Time: 16h
Uses: rag, chunking, reranking, vector-databases, structured-outputs
Answers over a body of documents you know well, so that you can tell when it is wrong.

- [ ] 50 questions with known source passages, written first
- [ ] Hybrid search with a reranker, and recall@5 recorded for each version
- [ ] Every answer cites its passages, and the links work
- [ ] It says so when the documents do not contain the answer
- [ ] Cost and latency logged for each question
Done: You can show a table of every change you made and what it did to the score.
Stretch: Let documents change, and keep the index right without rebuilding it.

## research-assistant: Multi-document research assistant
Track: llm
Time: 12h
Uses: context-management, rag, prompt-engineering
Ask a question that no single document answers, and get a short brief that shows its working.

- [ ] Break a question into smaller ones
- [ ] Gather notes from each source, with quotes
- [ ] Point out where the sources disagree
- [ ] Write a one-page brief with a citation on every claim
- [ ] Check automatically that each citation supports its sentence
Done: You use it for a real question at work and trust the result enough to forward it.
Stretch: Resume a half-finished run without repeating any work.

## pipeline-detective: Tool-using agent, the pipeline detective
Track: agents
Time: 14h
Uses: ai-agents, tool-calling, agent-loops, agent-evals, ci-cd
A single-agent harness on a data task. Given a failed run, it reads logs and queries tables, then writes a ranked diagnosis.

- [ ] Fixtures: one failed run, its log, and a small SQLite warehouse
- [ ] Three typed tools: list failed runs, read a log, run a read-only query
- [ ] A turn limit, a cost limit, and tool errors returned in one line
- [ ] Every call traced: name, arguments, time taken, shortened result
- [ ] An eval in CI that fails unless the agent looked at the evidence and found the cause
Done: You add a second, different failure, and it diagnoses that too, with no change to the prompt.
Stretch: Serve the query tool over MCP and use it from Claude Code.

## business-automation: Business workflow automation
Track: agents
Time: 12h
Uses: workflow-orchestration, human-in-the-loop, guardrails, failure-recovery
Take the process you mapped and automate the dull part, with a person still approving what matters.

- [ ] Mark each step as code, model or person, and say why
- [ ] Durable execution, so a restart loses nothing
- [ ] An approval step that shows exactly what will happen
- [ ] A way to undo each step that has a side effect
- [ ] A log a manager could read
Done: It runs for a week on real inputs, and you can account for every case it did not finish.
Stretch: Measure the time saved against the baseline you took first.

## cloud-ai-app: Cloud-deployed AI application
Track: production
Time: 12h
Uses: cloud-deployment, terraform, iam, secrets-management, ci-cd
Put one of your AI projects on the internet properly, from an empty account, using code alone.

- [ ] Everything in Terraform, created and destroyed with one command
- [ ] Deploys from GitHub Actions with no stored cloud keys
- [ ] The smallest IAM role that works
- [ ] A spending alarm, and a hard limit on model costs
- [ ] A bad release rolls itself back
Done: You destroy the whole thing and have it back within 20 minutes.
Stretch: Do it a second time on Google Cloud.

## monitored-system: Monitored production system
Track: production
Time: 10h
Uses: logging, monitoring, load-testing, production-debugging
Take something that runs and make it able to tell you how it is.

- [ ] One rich log line per request or run
- [ ] An SLO, with an alert on how fast the budget burns
- [ ] A dashboard that answers "is it broken?" in five seconds
- [ ] A load test that finds the limit, and a note of what ran out
- [ ] A runbook for the alert
Done: Someone breaks it without telling you, and the alert reaches you before they do.
Stretch: Write the postmortem and fix the cause for good.

## client-solution: End-to-end client solution
Track: solutions
Time: 24h
Uses: requirements, process-mapping, rapid-prototyping, roi-measurement, customer-demos
Do the whole forward-deployed job once, for a real person with a real problem: a local business, a charity, or a team at work.

- [ ] Discovery notes and a map of the process today
- [ ] A baseline measured before you change anything
- [ ] A prototype in front of them within a week
- [ ] A working version that they use without you in the room
- [ ] A demo that starts with the result
- [ ] A one-page report: before, after, and what else might explain it
Done: They are still using it a month later.
Stretch: Write it up as a case study, and have them check it.

## capstone: Production-ready capstone
Track: solutions
Time: 40h
Uses: solution-architecture, system-design, security-reviews, technical-documentation
One project that shows the whole range, polished enough to send to someone you want to work with.

- [ ] Context and container diagrams, and three decision records
- [ ] A threat model with its fixes
- [ ] Tests, evals, monitoring and a runbook
- [ ] A README that gets a stranger running in ten minutes
- [ ] A five-minute recorded demo
- [ ] A review from someone more experienced, with their points addressed
Done: You would be glad to be asked about any part of it in an interview.
Stretch: Give a talk about what went wrong.

## change-stream: From change stream to lakehouse
Track: data
Time: 18h
Uses: cdc, kafka, stream-processing, data-modeling, data-quality, orchestration
Follow one row from an application database to a report, in minutes rather than overnight.

- [ ] Postgres to Kafka with Debezium, including deletes
- [ ] Land the changes in an Iceberg or Delta table
- [ ] Rebuild current state, and keep the full history
- [ ] Freshness, volume and key checks that can stop the pipeline
- [ ] Replay everything from the start and get the same answer
Done: You stop each part in turn for ten minutes, and the numbers still match the source.
Stretch: Add a second table and keep the two consistent with each other.

## locked-down-pipeline: Least-privilege pipeline
Track: security
Time: 10h
Uses: iam, secrets-management, iac-security, warehouse-security, access-auditing
Take a pipeline you already run and remove every permission it does not need.

- [ ] List every identity involved and what it can do today
- [ ] Replace stored keys with roles
- [ ] A Terraform scan in CI that blocks a merge
- [ ] Row and column rules on the tables it produces
- [ ] A weekly query showing who read personal data
Done: You assume the pipeline's role yourself, try to do harm, and fail.
Stretch: Simulate a stolen key, and time how long you take to notice.

## homelab-foothold: Homelab foothold
Track: security
Time: 10h
Uses: homelab, networking, linux, web-exploitation
Defend a small network, then attack a machine on it.

- [ ] Pi-hole answering DNS for your home
- [ ] A vulnerable target on its own network
- [ ] Find a way in, and write down each step
- [ ] Find your own attack in the logs
- [ ] Finish one guided TryHackMe path
Done: You can show the attack from both sides: what you typed, and what the logs saw.
Stretch: Write a rule that would have caught you.

## tiny-ad-server: A tiny ad server
Track: adtech
Time: 14h
Uses: ad-auctions, ad-serving, attribution, caching
Requests in, an auction, an answer in a few milliseconds, and an honest report at the end of the day.

- [ ] Accept a simplified OpenRTB request and answer it
- [ ] 1,000 campaigns with targeting, budgets and a floor price
- [ ] Pacing that spreads the budget across a simulated day
- [ ] p99 under 20 ms at 1,000 requests a second on your machine
- [ ] A report with spend, clicks and return on ad spend
Done: The report's spend matches the auction log to the cent.
Stretch: Add a holdout group and estimate the real lift.

## measured-amplifier: An amplifier you can prove
Track: circuits
Time: 10h
Uses: op-amps, signals-systems, spice, measurement
Take a tiny signal, make it useful, and show with measurements that it does what you designed. A microphone or a load cell is a good source.

- [ ] Write the specification first: gain, bandwidth, noise, supply
- [ ] Choose the op-amp from datasheets, with your reasons
- [ ] Simulate it, including tolerances
- [ ] Build it on a breadboard or a small board
- [ ] Measure gain across frequency, and plot it over the simulation
- [ ] Explain every place where they disagree
Done: Your measured cut-off is within 10% of your prediction, or you can say exactly why it is not.
Stretch: Add an anti-aliasing filter and record the signal with a microcontroller.

## feeder-study: A feeder study
Track: power
Time: 16h
Uses: power-flow, faults, protection, interconnection, grid-data
Do the job of a utility's planning engineer for one neighbourhood, entirely in software.

- [ ] Build a feeder in pandapower or OpenDSS, with realistic lines and loads
- [ ] Run it for a full year of hourly demand
- [ ] Calculate fault currents at five points
- [ ] Set two relays that coordinate, and draw their curves
- [ ] Add solar until something breaks, then find the cheapest fix
- [ ] Write it up in three pages for someone who has to pay for it
Done: Another person can rerun your study from the repository and get the same three numbers.
Stretch: Add a fast-charging station, and do the summer peak again.

## buck-converter: A buck converter from scratch
Track: converters
Time: 24h
Uses: dc-dc, magnetics, gate-drive, loop-compensation, thermal, power-emi
From 12 V to 5 V at 2 A, designed by you. Use a current-limited supply, and wear eye protection when you first turn it on.

- [ ] Calculate every part, and write down the margin on each
- [ ] Simulate start-up, steady state and a load step
- [ ] Lay out a board with a small hot loop
- [ ] Bring it up slowly, on a current limit
- [ ] Measure efficiency from 10% to full load
- [ ] Step the load, and show that the loop is stable
Done: It runs at full load for an hour, above 88% efficiency, with no part too hot to touch.
Stretch: Swap the switches for GaN, double the frequency, and report honestly on what changed.

## sensor-board: Your own sensor board
Track: hardware
Time: 24h
Uses: schematics, board-power, pcb-design, board-bring-up, manufacturing
A small board with a microcontroller, a sensor and a radio module, made by a factory and brought to life by you.

- [ ] A one-page specification and a power budget
- [ ] A schematic reviewed by someone else
- [ ] A layout with test points on every rail and bus
- [ ] Order five, assembled as far as you like
- [ ] A written bring-up plan, followed step by step
- [ ] A list of what version two will fix
Done: A stranger can take the board and its README and get a reading.
Stretch: Design a case for it, and make ten.

## updatable-firmware: Firmware you can update from your chair
Track: firmware
Time: 24h
Uses: rtos, bootloaders-ota, firmware-testing, connected-devices, low-power
A battery-powered device that you could leave on a roof and still improve next month.

- [ ] Three tasks on an RTOS, with a watchdog that checks each one
- [ ] Logic tested on your computer, in CI
- [ ] Signed updates over the air, into a spare slot
- [ ] It goes back by itself if the new version does not check in
- [ ] A measured sleep current, and a battery life worked out from it
Done: You cut the power in the middle of an update, five times, and it comes back every time.
Stretch: Run the tests on a real board on every pull request.

## energy-monitor: Energy monitor, from board to dashboard
Track: firmware
Time: 30h
Uses: daq, ac-circuits, connected-devices, stream-processing, data-quality, grid-data
Where this path meets your day job. Measure a real load safely, stream it, and compare it with what the grid was doing. Use a certified smart plug or a clip-on current clamp, and leave the mains wiring alone.

- [ ] Sample current with a clamp, or read a smart plug that reports power
- [ ] Work out real power, energy and power factor on the device
- [ ] Publish over MQTT, and keep readings through an outage
- [ ] Land it in a table with checks for gaps and nonsense
- [ ] Join it with local grid prices or carbon intensity
- [ ] A dashboard that tells you one thing worth changing
Done: A month of data with every gap explained, and one habit changed because of it.
Stretch: Forecast tomorrow's use, and move one load to the cheapest hour.

## small-office: A small office, built and then broken
Track: switching
Time: 12h
Uses: vlans, spanning-tree, link-aggregation, wireless, ipv6, network-troubleshooting
The CCNA in one building. Use Packet Tracer or Cisco Modeling Labs. Building it is half the work, and the other half is finding out what you did wrong.

- [ ] An addressing plan for staff, phones, guests and management, in IPv4 and IPv6
- [ ] Four switches with VLANs, trunks, one bundle, and a root bridge that you chose
- [ ] Routing between VLANs, and guests who can reach only the internet
- [ ] A drawing that CDP and LLDP agree with
- [ ] Ten faults, written on cards by you or by a friend, drawn and fixed one at a time
- [ ] A one-page guide to what you check first, and why
Done: You find a fault you did not choose in under ten minutes, three times in a row.
Stretch: Do it again in Containerlab with two different vendors.

## two-sites: Two sites that survive a failure
Track: routing
Time: 16h
Uses: ospf, gateway-redundancy, dhcp, nat, access-lists, layer-2-security, vpns, network-monitoring
A head office and a branch, with two ways between them. Nothing that fails alone should be noticed by the people who work there.

- [ ] OSPF for IPv4 and IPv6, with the slower path used only when it is needed
- [ ] Two gateways at head office that share one address
- [ ] DHCP for both sites from a single server
- [ ] An encrypted tunnel over the internet as the second path
- [ ] Access lists and layer 2 protection, tested with things that should fail
- [ ] Logs and time from every device in one place
Done: You turn off any one router or cable while a call is running, and the call carries on.
Stretch: Have Ansible build the whole thing from an empty lab.

## private-cloud: A private network in the cloud
Track: cloudnet
Time: 16h
Uses: cloud-networks, private-connectivity, load-balancing, tls, zero-trust, terraform
The network you would want under a customer's data platform. Set a budget alert first, and destroy everything at the end of each day.

- [ ] A VPC in three zones from Terraform, with an address plan that leaves room
- [ ] A service that can be reached only through a load balancer with a real certificate
- [ ] A database that has no route to the internet at all
- [ ] Private endpoints for storage, with the DNS to match
- [ ] Your own way in, based on identity, with no open SSH port
- [ ] Flow logs in a table, and a query that proves who talked to what
Done: Somebody else applies it from the repository, and a scan from outside finds one open port.
Stretch: Connect a second network that has the same address range, and write down what that cost you.

## tiny-internet: A small internet of your own
Track: scale
Time: 20h
Uses: bgp, internet-routing, data-centre-fabrics, evpn-vxlan, network-design
Several networks on one laptop, each with its own policy. Then somebody announces your addresses.

- [ ] Five autonomous systems in Containerlab or netlab: two providers, two customers and a content network
- [ ] Customers with two providers, using one and keeping the other in reserve
- [ ] A leaf and spine fabric inside the content network
- [ ] A hijack: one network announces another's addresses, and you watch traffic follow
- [ ] Route origin validation, and the same hijack failing
- [ ] A short write-up with the routing tables from before and after
Done: One command builds it, and a second command runs the hijack and shows that it is refused.
Stretch: Cause a route leak too, and stop it with filters.

## network-pipeline: A network that changes by pull request
Track: scale
Time: 24h
Uses: network-as-code, ansible-networks, network-ai, network-observability, ci-cd
Everything you know about shipping software, applied to a lab of switches.

- [ ] The intended network in one repository or in NetBox
- [ ] Configurations generated from it, never written by hand
- [ ] A pipeline that builds the change in Batfish and refuses it when it cuts someone off
- [ ] A rollout to one device first, with a check before the rest
- [ ] A nightly job that reports drift
- [ ] An agent with read-only access that explains each failed check in plain words
Done: You merge a deliberately bad change, and the pipeline stops it and says why.
Stretch: Stream the counters during a rollout, and roll back by itself when errors climb.
