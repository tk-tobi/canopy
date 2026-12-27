# production: Production and cloud
Days: 61–75
Line: It works on your machine. Now make it work at three in the morning, for strangers, within a budget.

## aws: AWS
You use it already, so go wide on purpose: know what each service is for, and what it costs to get wrong.

- [ ] Choose between Lambda, ECS and EC2 for a workload, with reasons
- [ ] Draw a VPC with public and private subnets from memory
- [ ] Review one of your systems against Well-Architected
- [AWS workshops with free sandboxes](https://builder.aws.com/build/workshops) by AWS Builder Center | do 180m | Guided labs. Since August 2026 many come with a free temporary account, so there is no bill to fear.
- [The Open Guide to AWS](https://github.com/open-guides/og-aws) by Open Guides | ref 60m | Practical tips and gotchas from people who run it. Some pages are dated.
- [Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/framework.html) by AWS | read 90m | The questions a good reviewer asks. Read reliability and cost first.
- [Data Engineer Associate exam guide](https://docs.aws.amazon.com/aws-certification/latest/data-engineer-associate-01/data-engineer-associate-01.html) by AWS | ref 20m | The official DEA-C01 outline. A good checklist even if you never sit it.
- [AWS Skill Builder](https://skillbuilder.aws/) by AWS | course 240m | Free courses and free microcredentials with hands-on assessment.

Drill 60m: Draw the architecture of one system you run. Beside every box write its failure mode, its monthly cost, and who can change it.

Q: Security group or network ACL: which one is stateful?
A: Security groups. A reply to an allowed request is allowed back automatically.
Q: What does a private subnet need to reach the internet?
A: A NAT gateway or similar. For AWS services alone, a VPC endpoint is often cheaper.
Q: When is Lambda the wrong choice?
A: Long-running work, steady heavy traffic, or when cold starts hurt.

## cloud-deployment: Cloud deployment
Needs: docker, aws
A deploy should be boring: the same artefact everywhere, a health check that means something, and a quick way back.

- [ ] Deploy a container with a health check and roll it back
- [ ] Shut down without dropping requests in flight
- [ ] Explain blue-green, rolling and canary with one drawing each
- [The Twelve-Factor App](https://12factor.net/) by Adam Wiggins | read 40m | Older than containers and still right about config, logs and disposability.
- [Deployment concepts](https://fastapi.tiangolo.com/deployment/concepts/) by FastAPI | read 15m | Restarts, replication and memory, explained without a vendor.
- [ECS on Fargate, first task](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/getting-started-fargate.html) by AWS | do 60m | A container running in the cloud without managing a server.
- [Lambda from a container image](https://docs.aws.amazon.com/lambda/latest/dg/images-create.html) by AWS | do 45m | The other common shape, for spiky work.
- [Blue-green deployment](https://martinfowler.com/bliki/BlueGreenDeployment.html) by Martin Fowler | read 4m | The original short explanation.

Drill 60m: Deploy your API, then ship a version that fails its health check on purpose. Confirm that users never see it.

Q: Liveness or readiness?
A: Liveness: restart me if this fails. Readiness: do not send me traffic yet.
Q: What should an app do on SIGTERM?
A: Stop accepting work, finish what is in flight, close connections, exit.
Q: Why keep configuration out of the image?
A: So the image you tested is exactly the one you ship to every environment.

## docker-compose: Docker Compose
Needs: docker
Your whole system in one file and one command. The fastest way to give a teammate, or a client, a working copy.

- [ ] Start an app, database and cache with one command
- [ ] Wait for the database to be ready, not merely started
- [ ] Keep development and production settings apart
- [Compose quickstart](https://docs.docker.com/compose/gettingstarted/) by Docker | do 40m | Build it once by hand before copying anyone's file.
- [Control startup order](https://docs.docker.com/compose/how-tos/startup-order/) by Docker | read 10m | Health checks with `depends_on`, the fix for most flaky starts.
- [Use Compose in production](https://docs.docker.com/compose/how-tos/production/) by Docker | read 10m | What to change, and when to move on.
- [Awesome Compose](https://github.com/docker/awesome-compose) by Docker | ref 15m | Samples to borrow from.

Drill 45m: Write a Compose file for your API with Postgres, Redis and a migration job that runs before the app starts. Then try it on a machine that has never seen the project.

Q: What does `depends_on` alone guarantee?
A: Start order only. Add `condition: service_healthy` to wait for readiness.
Q: How do containers in one Compose project find each other?
A: By service name, on a shared network.
Q: What happens to data in a container without a volume?
A: It goes when the container is removed.

## ci-cd: CI/CD with GitHub Actions
Needs: git, testing
Every change is tested the same way, and shipping is a side effect of merging. The craft is keeping it fast and safe.

- [ ] Write a workflow that tests on pull requests and deploys on merge
- [ ] Deploy to AWS with no long-lived keys
- [ ] Cut a slow workflow in half with caching or a matrix
- [Understanding GitHub Actions](https://docs.github.com/en/actions/get-started/understand-github-actions) by GitHub | read 5m | The vocabulary: workflow, event, job, step, runner.
- [GitHub Skills](https://learn.github.com/skills) by GitHub | do 90m | Do the Actions courses in a real repo.
- [Running variations of jobs](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/run-job-variations) by GitHub | read 5m | The matrix strategy.
- [Secure use reference](https://docs.github.com/en/actions/reference/security/secure-use) by GitHub | read 22m | Script injection, pinning and token permissions. Read it before going public.
- [Continuous Integration](https://martinfowler.com/articles/continuousIntegration.html) by Martin Fowler | read 65m | The practice behind the tool, updated for today.

Drill 60m: Build a pipeline with lint, test, build and deploy. Then set `permissions:` to the minimum and see what breaks.

Q: What is OIDC for in a deploy workflow?
A: The job gets a short-lived cloud credential, so no access key is stored.
Q: Why pin an action to a commit hash?
A: A tag can be moved to different code. A hash cannot.
Q: What is dangerous about `pull_request_target`?
A: It runs with your secrets, and it is easy to run a stranger's code by accident.

## iam: IAM
Needs: aws
Nearly every cloud breach passes through a permission nobody needed. Learn the evaluation rules well enough to predict the answer.

- [ ] Predict allow or deny for a request touched by three policies
- [ ] Write a policy with no `*` in either action or resource
- [ ] Let one account assume a role in another, safely
- [Policy evaluation logic](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html) by AWS | read 30m | The flowchart to memorise. Follow its sub-pages.
- [flaws.cloud](http://flaws.cloud/) by Scott Piper | do 120m | Break into a real account through common mistakes, with hints. Free and brilliant.
- [flaws2.cloud](http://flaws2.cloud/) by Scott Piper | do 120m | The sequel. Play as attacker, then as defender.
- [The Big IAM Challenge](https://bigiamchallenge.com/challenge/1) by Wiz | do 60m | Six short puzzles in the browser.
- [Security best practices in IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) by AWS | read 13m | The official list. Check your own account against it.

Drill 45m: Find a role in your account that uses a wildcard. Use its access history to write the smallest policy that would still work.

Q: One policy allows and another explicitly denies. What happens?
A: Denied. An explicit deny always wins.
Q: What happens when no policy mentions the action?
A: Denied. That is the implicit default.
Q: What is a permissions boundary?
A: A ceiling. The identity gets only what both its policy and the boundary allow.

## secrets-management: Secrets management
Needs: iam
A secret in Git is a secret published. The goal is for nobody, including you, to need to see one.

- [ ] Rotate a database password with no downtime
- [ ] Scan your history for secrets, and handle what you find
- [ ] Replace one stored key with an identity
- [Secrets management cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) by OWASP | read 23m | Lifecycle, storage, rotation and detection.
- [Secrets Manager best practices](https://docs.aws.amazon.com/secretsmanager/latest/userguide/best-practices.html) by AWS | read 7m | The AWS version, briefly.
- [Gitleaks](https://github.com/gitleaks/gitleaks) by Gitleaks | do 20m | Run it on every repo you own today, then add it to CI.
- [SOPS](https://github.com/getsops/sops) by CNCF | do 30m | Encrypted secrets you can safely commit, when a vault is too much.

Drill 40m: Run Gitleaks across your repositories, history included. For each hit: revoke first, then clean up.

Q: A key was pushed to a public repo. What do you do first?
A: Revoke it. Deleting the commit does not help, because it has already been copied.
Q: Why are environment variables only a middling place for secrets?
A: They leak through logs, crash reports and child processes.
Q: What is better than rotating a key often?
A: Not having one. Use short-lived credentials tied to an identity.

## logging: Logging
Needs: cloud-deployment
Write logs for the person who will search them, tired, at night. One rich line per unit of work beats fifty thin ones.

- [ ] Emit one structured line per request with everything you would filter on
- [ ] Follow one request across two services by its ID
- [ ] Prove that no personal data reaches your logs
- [Logging Sucks](https://loggingsucks.com/) by Boris Tane | read 13m | Interactive and persuasive. It will change how you log.
- [Canonical log lines](https://stripe.com/blog/canonical-log-lines) by Brandur Leach, Stripe | read 12m | The same idea at scale: one line that sums up each request.
- [A practitioner's guide to wide events](https://jeremymorrell.dev/blog/a-practitioners-guide-to-wide-events/) by Jeremy Morrell | read 33m | Exactly which fields to include, and why.
- [structlog](https://www.structlog.org/en/stable/) by Hynek Schlawack | do 30m | The Python library that makes this pleasant.

Drill 40m: Replace the logging in one endpoint or job with a single wide event. Then answer: which customer was slowest yesterday?

Q: What is structured logging?
A: Fields as data, usually JSON, instead of values baked into a sentence.
Q: What is a correlation ID?
A: One identifier passed along with a request so its logs can be joined up.
Q: What should never be logged?
A: Passwords, tokens, full card numbers, and personal data you have no reason to keep.

## monitoring: Monitoring
Needs: logging
Alert on what users feel, and look at causes afterwards. Every page should need a human, now.

- [ ] Define one SLO for a service or pipeline you own
- [ ] Build a dashboard that answers "is it broken?" in five seconds
- [ ] Delete an alert that nobody acts on
- [Monitoring distributed systems](https://sre.google/sre-book/monitoring-distributed-systems/) by Google SRE | read 22m | The four golden signals. Start here.
- [Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/) by Google SRE | read 22m | From naive thresholds to burn rates, one step at a time.
- [Prometheus: getting started](https://prometheus.io/docs/prometheus/latest/getting_started/) by Prometheus | do 45m | Collect and query your first metrics.
- [Grafana fundamentals](https://grafana.com/tutorials/grafana-fundamentals/) by Grafana Labs | do 45m | Metrics, logs and traces on one screen.
- [OpenTelemetry demo](https://opentelemetry.io/docs/demo/) by OpenTelemetry | do 60m | A whole shop you can run and then break using feature flags.

Drill 60m: Write one SLO: "99% of daily loads finish by 07:00". Measure it for the past 30 days, then alert only when the budget is burning.

Q: What are the four golden signals?
A: Latency, traffic, errors and saturation.
Q: SLI, SLO, SLA?
A: The measurement, the target for it, and the contract with consequences.
Q: What is an error budget?
A: The failure your target allows. Spend it on change; when it is gone, slow down.

## load-testing: Load testing
Needs: monitoring
Find the limit yourself, on a Tuesday, instead of learning it from a customer. Averages lie, so read the tail.

- [ ] Find the request rate at which latency bends
- [ ] Report p50, p95 and p99, and say why the mean misleads
- [ ] Run a soak test long enough to expose a leak
- [Grafana k6: get started](https://grafana.com/docs/k6/latest/get-started/) by Grafana Labs | do 60m | Tests written in JavaScript, easy to put in CI.
- [Types of load testing](https://grafana.com/load-testing/types-of-load-testing/) by Grafana Labs | read 10m | Smoke, stress, spike, soak: which question each one answers.
- [How NOT to Measure Latency](https://www.youtube.com/watch?v=lJ8ydIuPFeU) by Gil Tene | watch 43m | You will distrust every latency chart afterwards, correctly.
- [Everything you know about latency is wrong](https://bravenewgeek.com/everything-you-know-about-latency-is-wrong/) by Tyler Treat | read 22m | The talk above as an article, with charts.
- [Locust](https://docs.locust.io/en/stable/) by Locust | do 45m | The Python option.

Drill 45m: Test your API at rising rates until p99 doubles. Name the first thing that ran out: CPU, connections, memory or a downstream limit.

Q: What is coordinated omission?
A: The tester waits for slow replies before sending more, so the worst moments are never measured.
Q: Why can you not average p99s?
A: Percentiles do not add up. Combine the raw histograms instead.
Q: What does a soak test find that a stress test does not?
A: Slow problems: leaks, full disks, and logs or connections that pile up.

## cost-optimization: Cost optimisation
Needs: aws
Cost is a design property. The big savings come from deleting things and moving less data, not from discounts.

- [ ] State the unit cost of something you run, such as cents per thousand rows
- [ ] Find three resources nobody would miss
- [ ] Set an alarm that fires before the bill does
- [FinOps Framework](https://www.finops.org/framework/) by FinOps Foundation | read 30m | The shared language: inform, optimise, operate.
- [Cost optimisation pillar](https://docs.aws.amazon.com/wellarchitected/latest/framework/cost-optimization.html) by AWS | read 45m | The review questions for spending.
- [EC2 instance comparison](https://instances.vantage.sh/) by Vantage | tool 10m | The table AWS should have made.
- [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) by Anthropic | ref 15m | For AI features, often the largest single saving.

Drill 45m: Take last month's bill for one project. List the top five lines, and for each write "needed", "smaller" or "delete".

Q: What is unit economics in cloud terms?
A: Cost per thing the business cares about, such as per order or per active user.
Q: Which AWS charge surprises people most often?
A: Data transfer and NAT gateways, because nobody drew them in the diagram.
Q: When should you buy a commitment discount?
A: After removing waste, and only for a baseline you are sure of.

## terraform: Terraform
Needs: aws
Infrastructure you can read, review and rebuild. The state file is the part that hurts people, so learn it properly.

- [ ] Build and destroy a small stack from an empty account
- [ ] Bring a hand-made resource under Terraform's control
- [ ] Explain what the state file is, and why it is sensitive
- [Get started with AWS](https://developer.hashicorp.com/terraform/tutorials/aws-get-started) by HashiCorp | do 90m | The official path. Move on to the modules collection afterwards.
- [Terraform best practices](https://www.terraform-best-practices.com/) by Anton Babenko | read 45m | Structure and naming from the author of the most used AWS modules.
- [OpenTofu docs](https://opentofu.org/docs/intro/) by OpenTofu | ref 20m | The open-source fork. Mostly the same language, worth knowing about.

Drill 60m: Put one existing project's bucket, role and function into Terraform with `import` blocks until `plan` shows no changes.

Q: What is drift?
A: The real world no longer matches the code, usually because someone clicked something.
Q: Why keep state remote with locking?
A: So two people cannot change the same infrastructure at once, or lose the record of it.
Q: Why treat state as a secret?
A: It can hold passwords and keys in plain text.

## production-debugging: Debugging production
Needs: monitoring, linux
A skill you can practise, not a talent. Stop the harm first, then look for the cause, and write down what you try.

- [ ] Restore service before knowing the cause
- [ ] Fix five broken servers against the clock
- [ ] Write a postmortem that blames the system, not a person
- [SadServers](https://sadservers.com/) by SadServers | do 120m | Real broken Linux machines to fix. The closest thing to practice for on-call.
- [Effective troubleshooting](https://sre.google/sre-book/effective-troubleshooting/) by Google SRE | read 30m | A method for when you have no idea what is wrong.
- [Data processing pipelines](https://sre.google/workbook/data-processing/) by Google SRE | read 45m | How pipelines fail, and how to run them well. The chapter closest to your job.
- [Incident response](https://sre.google/workbook/incident-response/) by Google SRE | read 35m | Roles and communication, with real incidents.
- [Postmortem culture](https://sre.google/sre-book/postmortem-culture/) by Google SRE | read 11m | How to learn from it afterwards.
- [A collection of postmortems](https://github.com/danluu/post-mortems) by Dan Luu | ref 30m | Read one a week. The same causes keep coming back.

Drill 60m: Role-play an incident. Ask someone to break your staging system without saying how. Keep a timeline, fix it, and write one page.

Q: What comes first in an incident, cause or mitigation?
A: Mitigation. Roll back or divert, then investigate.
Q: What is the first question to ask when something breaks?
A: What changed?
Q: What makes a postmortem blameless?
A: It explains why each action made sense at the time, and fixes the system around it.

## gcp: Google Cloud
Needs: aws
You know one cloud, so learn the second by translation. BigQuery and Cloud Run are the two worth going deep on.

- [ ] Translate your usual AWS stack service by service
- [ ] Run a BigQuery query and predict its cost beforehand
- [ ] Deploy a container to Cloud Run
- [AWS and Azure compared with Google Cloud](https://docs.cloud.google.com/docs/get-started/aws-azure-gcp-service-comparison) by Google Cloud | ref 20m | The translation table.
- [BigQuery sandbox](https://docs.cloud.google.com/bigquery/docs/sandbox) by Google Cloud | do 60m | Free, no card needed. Query the public datasets.
- [Cloud Run quickstarts](https://docs.cloud.google.com/run/docs/quickstarts) by Google Cloud | do 45m | From container to URL faster than anything comparable on AWS.
- [Google Skills](https://www.skills.google/) by Google | course 240m | Hands-on labs in temporary accounts. Some are free, some need credits.

Drill 45m: Deploy the same small container to Cloud Run and to an AWS service. Compare the steps, the time taken and the idle cost.

Q: What is a GCP project, in AWS terms?
A: Closest to an account: the boundary for billing, permissions and resources.
Q: How does BigQuery charge for on-demand queries?
A: By bytes scanned, so choosing columns and partitions matters more than `LIMIT`.
Q: What is a service account?
A: An identity for software. Attach it to the workload instead of downloading its key.
