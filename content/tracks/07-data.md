# data: Data platforms
Line: Your home ground. This branch goes from using the tools to knowing why they are built the way they are.

## distributed-systems: Distributed systems
Needs: http
Networks drop messages, clocks disagree and machines pause. Everything in this branch is a response to those three facts.

- [ ] Explain what a system can and cannot promise during a network split
- [ ] Say why "exactly once" is usually "at least once" plus deduplication
- [ ] Find the consistency level your database gives you by default
- [Designing Data-Intensive Applications, 2nd edition](https://dataintensive.net/) by Martin Kleppmann and Chris Riccomini | book 600m paid | The one to read cover to cover. The 2026 edition is a real update, so skip old copies.
- [Distributed Systems lectures](https://www.youtube.com/watch?v=UEAMfLPZZhE) by Martin Kleppmann | watch 420m | His Cambridge course, free. This is lecture 1.1; the playlist follows on.
- [Gossip Glomers](https://fly.io/dist-sys/) by Fly.io and Kyle Kingsbury | do 300m | Build a broadcast, a counter and a log while a tester breaks the network.
- [Consistency models](https://jepsen.io/consistency) by Jepsen | ref 20m | The map of what every guarantee means.
- [MapReduce](https://static.googleusercontent.com/media/research.google.com/en//archive/mapreduce-osdi04.pdf) by Dean and Ghemawat | read 60m | From your reading list. Short, clear, and the root of Hadoop and Spark.

Drill 60m: Do the first two Gossip Glomers challenges, in any language.

Q: What does CAP really say?
A: During a network partition you must choose between consistency and availability.
Q: What is a quorum?
A: Enough nodes that any read set overlaps any write set: R + W > N.
Q: Why not order events by wall-clock time across machines?
A: Clocks drift and jump, so a later event can carry an earlier time.

## data-storage: Warehouses, lakes and lakehouses
Needs: sql
Rows or columns, files or tables, who manages the metadata. Those three choices explain most of the products.

- [ ] Explain why column storage suits analytics
- [ ] Say what a table format adds on top of Parquet files
- [ ] Place object, NoSQL, SQL, cache and warehouse storage in one design
- [Fundamentals of Data Engineering](https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/) by Joe Reis and Matt Housley | book 360m paid | On your reading list. Tool-neutral, and good on trade-offs.
- [Data Engineering Zoomcamp](https://github.com/DataTalksClub/data-engineering-zoomcamp) by DataTalksClub | course 1200m | Free, complete and hands-on. Take the modules you need at your own pace.
- [Lakehouse](https://www.cidrdb.org/cidr2021/papers/cidr2021_paper17.pdf) by Armbrust, Ghodsi, Xin and Zaharia | read 40m | The paper that argued for merging the two. Eight pages.
- [Parquet overview](https://parquet.apache.org/docs/overview/) by Apache Parquet | read 25m | Row groups, pages and statistics: why queries can skip most of a file.
- [Iceberg table spec](https://iceberg.apache.org/spec/) by Apache Iceberg | ref 45m | Read the overview and the section on snapshots.

Drill 45m: Write the same data as CSV and as Parquet, sorted and unsorted. Query each with DuckDB and compare size, time and rows scanned.

Q: Why does column storage compress well?
A: Neighbouring values are alike, so simple encodings shrink them.
Q: What do Iceberg and Delta add to Parquet files?
A: Transactions, snapshots, schema changes and a list of which files make up the table.
Q: What is predicate pushdown?
A: Filtering while reading, by using file statistics to skip blocks that cannot match.

## data-modeling: Data modelling
Needs: data-storage
Decide what one row means, and everything downstream gets easier. Most broken dashboards are grain problems.

- [ ] State the grain of any table in one sentence
- [ ] Build a type 2 history table and query it as of a date
- [ ] Choose between a star schema and one wide table
- [Kimball dimensional modelling techniques](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/) by Kimball Group | ref 90m | The original definitions, free and short.
- [The Analytics Setup Guidebook](https://www.holistics.io/books/setup-analytics/) by Holistics | book 120m | Free. Connects old modelling ideas to cloud warehouses.
- [How we structure our dbt projects](https://docs.getdbt.com/best-practices/how-we-structure/1-guide-overview) by dbt Labs | read 30m | Staging, intermediate, marts, and the reasons.
- [Practical Data Modeling](https://practicaldatamodeling.substack.com/) by Joe Reis | read 45m | A book being written in public. Some posts are for subscribers.

Drill 60m: Model a subscription business: customers, plans, changes and payments. Write the grain above every table.

Q: What is the grain of a table?
A: What exactly one row represents.
Q: What is a slowly changing dimension, type 2?
A: A new row for every change, with valid-from and valid-to dates.
Q: What is a fan-out join?
A: A join that repeats rows and inflates sums, because the other side has several matches.

## dbt: dbt
Needs: sql, data-modeling
You know the basics. The next step is incremental models that are actually correct, unit tests, and contracts between teams.

- [ ] Write an incremental model that handles late rows
- [ ] Unit test a tricky transformation with fixed inputs
- [ ] Put a contract on a model other teams use
- [dbt Learn](https://learn.getdbt.com/catalog) by dbt Labs | course 300m | Free courses. Skip fundamentals; take incremental, testing and mesh.
- [Incremental models](https://docs.getdbt.com/docs/build/incremental-models) by dbt Labs | read 12m | Then follow the link to strategies for your warehouse.
- [Unit tests](https://docs.getdbt.com/docs/build/unit-tests) by dbt Labs | read 15m | Test the logic without touching real data.
- [Model contracts](https://docs.getdbt.com/docs/mesh/govern/model-contracts) by dbt Labs | read 9m | A build fails before a consumer does.

Drill 60m: In one of your dbt projects, make a full-refresh table incremental with a three-day lookback. Prove that both versions give the same rows.

Q: Why add a lookback window to an incremental model?
A: Late rows arrive after the maximum timestamp has moved past them.
Q: Data test or unit test?
A: A data test checks real rows after a build. A unit test checks logic on made-up rows before it.
Q: What does a `unique_key` do in an incremental model?
A: Replaces existing rows with the same key instead of adding duplicates.

## spark: Spark
Needs: distributed-systems, sql
Most Spark problems are shuffle problems. Learn to read the UI and you can fix jobs others only resize.

- [ ] Find the slowest stage in the UI and explain it
- [ ] Fix a skewed join in two different ways
- [ ] Say when Spark is too much machine for the job
- [Spark SQL and DataFrames guide](https://spark.apache.org/docs/latest/sql-programming-guide.html) by Apache Spark | read 90m | The official guide, now at version 4. Skim RDDs, live in DataFrames.
- [Performance tuning](https://spark.apache.org/docs/latest/sql-performance-tuning.html) by Apache Spark | read 21m | Joins, partitions and adaptive execution.
- [PySpark getting started](https://spark.apache.org/docs/latest/api/python/getting_started/index.html) by Apache Spark | do 60m | Live notebooks, nothing to install.
- [The Internals of Spark Core](https://books.japila.pl/apache-spark-internals/) by Jacek Laskowski | ref 60m | For when you need to know exactly what happens.

Drill 60m: Create a join where one key holds half the rows. Watch the last task drag, then fix it with a broadcast join and with salting.

Q: What is a shuffle?
A: Moving rows between machines so that equal keys meet. It costs disk, network and time.
Q: What causes skew?
A: A few keys holding far more rows than the others, so one task does most of the work.
Q: When does a broadcast join help?
A: When one side is small enough to copy to every executor.

## databricks: Databricks
Needs: spark, data-storage
Spark, Delta tables, governance and scheduling in one place. The free edition is enough to learn on.

- [ ] Build bronze, silver and gold tables with a scheduled job
- [ ] Set permissions in Unity Catalog
- [ ] Say what you would lose by leaving
- [Databricks Free Edition](https://docs.databricks.com/aws/en/getting-started/free-edition) by Databricks | do 30m | A real workspace with no card.
- [Databricks training](https://www.databricks.com/learn/training/home) by Databricks | course 300m | Free self-paced courses. Take the data engineering path.
- [Medallion architecture](https://docs.databricks.com/aws/en/lakehouse/medallion) by Databricks | read 8m | Raw, cleaned, ready to use. A naming habit more than a law.
- [Data Engineer Associate](https://www.databricks.com/learn/certification/data-engineer-associate) by Databricks | ref 10m | The exam outline, if you want the certificate.

Drill 60m: Rebuild one small dbt or Python pipeline in the free edition. Note what became easier and what became harder.

Q: What is Unity Catalog for?
A: One place for permissions, lineage and discovery across workspaces.
Q: What does a Delta table's log contain?
A: An ordered list of which files were added and removed by each commit.
Q: What is the point of a bronze layer?
A: Raw data kept as it arrived, so everything after it can be rebuilt.

## kafka: Kafka
Needs: distributed-systems
A log that many readers follow at their own pace. Partitions give you both ordering and scale, and force you to choose a key.

- [ ] Choose a partition key and say what it orders
- [ ] Predict what happens when a consumer joins or dies
- [ ] Handle a message that can never be processed
- [Apache Kafka 101](https://developer.confluent.io/courses/apache-kafka/events/) by Confluent | course 120m | Short free videos with exercises. The standard starting point.
- [Kafka visualisation](https://softwaremill.com/kafka-visualisation/) by SoftwareMill | do 20m | Change partitions, replicas and consumers, and watch messages move.
- [Gently Down the Stream](https://www.gentlydownthe.stream/) by Mitch Seymour | read 10m | A children's book about otters that explains Kafka properly.
- [Turning the database inside out](https://martin.kleppmann.com/2015/03/04/turning-the-database-inside-out.html) by Martin Kleppmann | read 37m | Why a log is such a powerful centre for a system.

Drill 60m: Run Kafka in Docker. Produce with a key, start two consumers in a group, kill one, and watch where its partitions go.

Q: Where is order guaranteed in Kafka?
A: Within one partition only.
Q: What happens with more consumers than partitions in a group?
A: The extra consumers sit idle.
Q: What is a dead letter topic?
A: A place for messages that keep failing, so one bad message cannot block the rest.

## stream-processing: Stream processing
Needs: kafka
Flink, Beam and Spark Streaming all answer the same question: when is a window finished, if data can always be late?

- [ ] Explain event time, processing time and watermarks with a drawing
- [ ] Choose how late is too late, and what to do then
- [ ] Rewrite a nightly batch job as a stream, and decide if it was worth it
- [Streaming 101](https://www.oreilly.com/radar/the-world-beyond-batch-streaming-101/) by Tyler Akidau | read 34m | The essay that set the vocabulary. Nothing newer explains it better.
- [Streaming 102](https://www.oreilly.com/radar/the-world-beyond-batch-streaming-102/) by Tyler Akidau | read 53m | Watermarks, triggers and accumulation, with animations.
- [Apache Flink 101](https://developer.confluent.io/courses/apache-flink/intro/) by Confluent | course 180m | Free, with exercises you can run in Docker.
- [Tour of Beam](https://tour.beam.apache.org/) by Apache Beam | do 90m | Learn Beam in the browser, in Python, Java or Go.
- [Structured Streaming guide](https://spark.apache.org/docs/latest/streaming/index.html) by Apache Spark | ref 45m | The version you can use where you already run Spark.

Drill 60m: Count events per minute with Flink SQL. Send one event five minutes late, and explain what happened to it.

Q: What is a watermark?
A: The system's claim that it has probably seen everything up to this event time.
Q: Tumbling, sliding or session window for user visits?
A: Session. It closes after a gap in activity.
Q: What happens to an event later than the allowed lateness?
A: It is dropped, or sent to a side output if you asked for one.

## cdc: Change data capture
Needs: postgresql, kafka
Read the database's own log instead of asking it what changed. You get every change, including deletes, with almost no load.

- [ ] Rebuild a table from a stream of changes
- [ ] Explain why polling an `updated_at` column misses things
- [ ] Notice a replication slot filling the disk before it does
- [Debezium tutorial](https://debezium.io/documentation/reference/stable/tutorial.html) by Debezium | do 60m | The official walk-through in Docker.
- [Real-time CDC with Postgres and Debezium](https://www.redpanda.com/blog/change-data-capture-postgres-debezium-kafka-connect) by Redpanda | do 60m | The same for Postgres, step by step.
- [Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html) by Chris Richardson | read 6m | How to change a row and publish an event without losing either.
- [Mastering Postgres replication slots](https://www.morling.dev/blog/mastering-postgres-replication-slots/) by Gunnar Morling | read 19m | How CDC takes down a database, and how to prevent it.

Drill 60m: Stream one table through Debezium. Insert, update and delete a row, then read the three messages closely.

Q: What two things does polling `updated_at` miss?
A: Deletes, and changes that happen between two polls.
Q: What problem does the outbox pattern solve?
A: Writing to a database and a broker is not atomic. The outbox puts both in one transaction.
Q: Why is an abandoned replication slot dangerous?
A: Postgres keeps the log for it for ever, until the disk is full.

## orchestration: Orchestration with DAGs
Needs: data-storage
Airflow, Prefect, Dagster and Composer all schedule work and remember what ran. The skill that carries across is writing tasks that are safe to run again.

- [ ] Backfill a month without duplicating a row
- [ ] Explain the data interval to a colleague
- [ ] Decide what deserves a retry and what deserves an alert
- [Functional data engineering](https://maximebeauchemin.medium.com/functional-data-engineering-a-modern-paradigm-for-batch-data-processing-2327ec32c42a) by Maxime Beauchemin | read 16m | Pure tasks, immutable partitions. From Airflow's creator, and the idea that matters most.
- [Airflow tutorials](https://airflow.apache.org/docs/apache-airflow/stable/tutorial/index.html) by Apache Airflow | do 90m | Written for Airflow 3, which changed a good deal.
- [Astronomer Academy](https://academy.astronomer.io/) by Astronomer | course 180m | Free courses, kept up to date.
- [DAG writing best practices](https://www.astronomer.io/docs/airflow/dag-best-practices) by Astronomer | read 20m | Good and bad examples side by side.
- [Prefect quickstart](https://www.prefect.io/docs/v3/get-started/quickstart) by Prefect | do 30m | The same ideas with less ceremony. Try both.
- [Managed Airflow overview](https://docs.cloud.google.com/composer/docs/composer-3/composer-overview) by Google Cloud | ref 8m | What Cloud Composer does for you.

Drill 60m: Write a daily DAG that overwrites one partition per run. Clear and rerun three days in the middle, and check the totals do not move.

Q: What makes a task idempotent?
A: Running it again for the same date gives the same result, usually by overwriting that date's partition.
Q: Why not use "now" inside a task?
A: A rerun would then process the wrong period. Use the run's data interval.
Q: What is a backfill?
A: Running a pipeline for past dates, after a fix or for a new table.

## event-orchestration: Event-driven orchestration
Needs: aws
EventBridge, Step Functions and n8n: react to something happening, instead of asking every five minutes whether it has.

- [ ] Route one event to three consumers that do not know each other
- [ ] Build a state machine with a retry and a catch
- [ ] Automate a chore in n8n in under an hour
- [Step Functions workshop](https://catalog.workshops.aws/stepfunctions/en-US) by AWS | do 180m | The best way in. Modules stand alone.
- [Get started with Step Functions](https://docs.aws.amazon.com/step-functions/latest/dg/getting-started.html) by AWS | do 45m | If you want something shorter.
- [Event-driven architecture visuals](https://serverlessland.com/event-driven-architecture/visuals) by David Boyne | read 30m | One idea to a drawing. Good for explaining this to others.
- [What is EventBridge?](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html) by AWS | read 15m | Buses, rules, pipes and schedules.
- [Learn n8n](https://learn.n8n.io/) by n8n | course 120m | Official free courses.

Drill 60m: When a file lands in S3, validate it, load it, and send a message either way. Use EventBridge and Step Functions and write no polling code.

Q: Orchestration or choreography?
A: Orchestration has a conductor that knows the steps. In choreography, each service reacts to events.
Q: Standard or Express workflow for a two-day approval?
A: Standard. Express workflows end within five minutes.
Q: Why must event consumers be idempotent?
A: Delivery is at least once, so the same event can arrive twice.

## cloud-warehouses: BigQuery and Snowflake
Needs: data-storage
Both separate storage from compute. They differ in how you pay, and that shapes how you should write queries.

- [ ] Cut the bytes scanned by a query by 90 percent
- [ ] Size a Snowflake warehouse from evidence
- [ ] Explain partitioning and clustering to an analyst
- [Snowflake in 20 minutes](https://docs.snowflake.com/en/user-guide/tutorials/snowflake-in-20minutes) by Snowflake | do 30m | Exactly that, on a free trial.
- [Snowflake architecture explained](https://select.dev/blog/snowflake-architecture-explained-3-crucial-layers) by SELECT | read 15m | The three layers, and what each means for your bill.
- [BigQuery query performance](https://docs.cloud.google.com/bigquery/docs/best-practices-performance-overview) by Google Cloud | read 40m | Follow its links to each technique.
- [Partitioned tables](https://docs.cloud.google.com/bigquery/docs/partitioned-tables) by Google Cloud | read 14m | The biggest single lever on cost.
- [Snowflake developer guides](https://www.snowflake.com/en/developers/guides/) by Snowflake | do 90m | Step-by-step projects. Pick one near your work.

Drill 45m: In the BigQuery sandbox, take a query on a large public table and note the bytes scanned. Reduce them three times, and write down which change did what.

Q: Does `LIMIT 10` make a BigQuery query cheaper?
A: Not on an ordinary table. The scan is the cost.
Q: In Snowflake, what does a bigger warehouse change?
A: More machines per query. It helps large scans, and wastes money on small ones.
Q: Partition or cluster on a user ID with millions of values?
A: Cluster. Partitions suit columns with few distinct values, such as dates.

## nosql: DynamoDB, Aurora and RDS
Needs: distributed-systems, sql
Relational databases answer questions you have not thought of yet. DynamoDB answers the ones you planned, at any scale.

- [ ] List the access patterns before designing a table
- [ ] Spot a hot partition before launch
- [ ] Choose between RDS, Aurora and DynamoDB, with reasons
- [The DynamoDB Guide](https://www.dynamodbguide.com/) by Alex DeBrie | read 90m | Free, and friendlier than the official docs.
- [Single-table design](https://www.alexdebrie.com/posts/dynamodb-single-table/) by Alex DeBrie | read 16m | What it is, and when not to do it.
- [Advanced design patterns for DynamoDB](https://www.youtube.com/watch?v=HaEPXoXVf2k) by Rick Houlihan | watch 60m | Fast and famous. Watch it after the guide, and pause often.
- [What is Aurora?](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/CHAP_AuroraOverview.html) by AWS | read 20m | How it differs from plain RDS.
- [Dynamo](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf) by DeCandia et al. | read 60m | The paper that began it. Consistent hashing in the wild.

Drill 45m: Design a table for orders by customer, orders by status, and one order by ID. Write the key for each question before creating anything.

Q: What does the partition key decide in DynamoDB?
A: Which partition stores the item, and so how evenly the load spreads.
Q: Query or Scan?
A: Query reads one partition key. Scan reads the whole table, and you pay for all of it.
Q: What is a global secondary index?
A: A copy of the data under a different key, updated a moment later.

## web-scraping: Data extraction
Needs: http, python
Getting data out of pages, APIs and queues. The polite way is also the reliable way.

- [ ] Find the hidden JSON endpoint before parsing any HTML
- [ ] Obey `robots.txt`, rate limits and the site's terms
- [ ] Detect that a page's layout changed before your users do
- [Inspect Element](https://inspectelement.org/) by Leon Yin and Piotr Sapiezynski | read 90m | Finding undocumented APIs, taught by data journalists. Start here.
- [Scrapy tutorial](https://docs.scrapy.org/en/latest/intro/tutorial.html) by Scrapy | do 60m | The framework for crawling at scale.
- [Scraping sandbox](https://toscrape.com/) by Zyte | do 45m | Two fake sites made to be scraped.
- [Playwright for Python](https://playwright.dev/python/docs/intro) by Microsoft | do 45m | For pages that need a real browser. A last resort, not a first.
- [dlt](https://dlthub.com/docs/intro) by dltHub | do 45m | Loads messy sources into a warehouse with schemas and state handled.

Drill 60m: Get every book from the scraping sandbox into DuckDB. Then rerun it and make sure nothing is duplicated.

Q: What should you look for before parsing HTML?
A: A JSON request in the browser's network panel.
Q: What is a polite crawl?
A: Slow, identified, cached, and within `robots.txt` and the terms.
Q: What breaks a scraper most often?
A: A layout change that returns empty fields and no error.

## data-quality: Data quality and contracts
Needs: testing, dbt
Trust is lost the first time someone else finds the error. Check at the door, and agree in writing on what "good" means.

- [ ] Write checks for freshness, volume, uniqueness and range
- [ ] Decide which failures stop the pipeline, and which only warn
- [ ] Agree a contract with a producer
- [How to add tests to your data pipelines](https://www.startdataengineering.com/post/how-to-add-tests-to-your-data-pipeline/) by Start Data Engineering | read 10m | A short, practical order to add them in.
- [Add data tests to your DAG](https://docs.getdbt.com/docs/build/data-tests) by dbt Labs | read 19m | The tests you should already have.
- [Try GX Core](https://docs.greatexpectations.io/docs/core/introduction/try_gx) by Great Expectations | do 30m | Checks outside dbt, with readable reports.
- [Data contracts](https://datacontract.com/) by datacontract.com | read 30m | A specification and tooling for promises between teams.
- [Monitoring data quality at scale](https://www.uber.com/us/en/blog/monitoring-data-quality-at-scale/) by Uber | read 14m | What to do when you have too many tables for hand-written rules.

Drill 45m: Choose your most used table. Add five checks, then break the data on purpose and see which ones catch it.

Q: What four checks should every important table have?
A: Freshness, row volume, uniqueness of the key, and required fields not null.
Q: What belongs in a data contract?
A: Schema, meaning, freshness, an owner, and how changes are announced.
Q: Block or warn when a check fails?
A: Block if bad data would do harm downstream. Warn if a person can judge it later.
