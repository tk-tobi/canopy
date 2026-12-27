# solutions: Solution engineering
Days: 76–90
Line: The half of forward-deployed work that is not code: finding the real problem, proving it is solved, and leaving something that lasts.

## requirements: Requirements
Needs: customer-discovery
Turn what people say into statements you can test. An ambiguous requirement is a disagreement postponed.

- [ ] Rewrite "it should be fast" as something measurable
- [ ] Separate the need from the solution someone asked for
- [ ] Get written agreement on what is out of scope
- [EARS](https://alistairmavin.com/ears/) by Alistair Mavin | read 5m | Five sentence patterns that remove most ambiguity. Learn them today, use them tomorrow.
- [How to write a good requirement](https://www.nasa.gov/reference/appendix-c-how-to-write-a-good-requirement/) by NASA | read 10m | A checklist from people whose mistakes are expensive.
- [Learning about users and their needs](https://www.gov.uk/service-manual/user-research/start-by-learning-user-needs) by GOV.UK | read 5m | How to phrase a need without smuggling in a solution.
- [User story mapping](https://jpattonassociates.com/story-mapping/) by Jeff Patton | read 20m | Lay work out along the user's journey, then cut a thin slice across it.

Drill 45m: Take a one-line request from work. Write three needs, five EARS requirements and three things that are out of scope, then check them with whoever asked.

Q: What makes a requirement testable?
A: Someone who was not in the meeting could check whether it has been met.
Q: Functional or non-functional: "responds in 2 seconds"?
A: Non-functional. It says how well, not what.
Q: What do you do when someone asks for a specific feature?
A: Ask what they would do with it, then write that need down.

## process-mapping: Process mapping
Needs: customer-discovery
Draw how the work happens today before suggesting a change. The gap between the official process and the real one is where the value is.

- [ ] Draw a swimlane map live, in front of the people who do the work
- [ ] Mark waiting time apart from working time
- [ ] Find the step that exists only because of an old constraint
- [BPMN quick start](https://www.process.st/bpmn-tutorial/) by Process Street | read 11m | The handful of symbols you really need.
- [What is process mapping?](https://asana.com/resources/process-mapping) by Asana | read 11m | The kinds of map, and when each one helps.
- [EventStorming](https://www.eventstorming.com/) by Alberto Brandolini | read 15m | Map a process with sticky notes and a room full of people.
- [bpmn.io](https://bpmn.io/) by Camunda | tool 10m | Draw proper BPMN in the browser, free.

Drill 60m: Map one recurring task end to end, with a lane for each person or system. Time each step and each wait, then circle the longest wait.

Q: As-is or to-be: which do you draw first?
A: As-is. You cannot improve a process nobody agrees on.
Q: Where does most of the time in a process usually go?
A: Waiting between steps, not the steps themselves.
Q: What does a swimlane show that a flowchart does not?
A: Who does each step, so handoffs stand out.

## solution-architecture: Solution architecture
Needs: requirements
Deciding, and recording why. A diagram that one audience understands beats one that covers everything.

- [ ] Draw the same system at two levels for two audiences
- [ ] Write a one-page decision record with the options you rejected
- [ ] Name the trade-off in every choice you make
- [The C4 model](https://c4model.com/) by Simon Brown | read 30m | Four zoom levels. Most teams need only the first two.
- [Visualising software architecture](https://www.youtube.com/watch?v=x2-rSnhpw0g) by Simon Brown | watch 36m | The talk, with plenty of bad diagrams put right.
- [Documenting architecture decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions) by Michael Nygard | read 6m | The post that started decision records. Copy its format.
- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/) by Microsoft | ref 45m | A catalogue that applies to any cloud, with honest "when not to use" sections.

Drill 45m: Write a decision record for the last technical choice you made at work, including the option you nearly picked.

Q: What are the four C4 levels?
A: Context, containers, components and code.
Q: What does a decision record contain?
A: Context, the decision, its status and the consequences.
Q: What makes a diagram fail?
A: Unlabelled arrows, mixed levels of detail, and no key.

## system-design: System design
Needs: solution-architecture, distributed-systems
Interviews and real life ask for the same thing: state the numbers, choose something simple, then say what breaks first.

- [ ] Estimate storage and traffic in two minutes, out loud
- [ ] Drive a 45-minute design without waiting to be asked
- [ ] Name the bottleneck and the next step at ten times the load
- [System Design in a Hurry](https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction) by Hello Interview | course 240m | A clear structure for the interview, written by former interviewers.
- [System Design Primer](https://github.com/donnemartin/system-design-primer) by Donne Martin | ref 90m | The big reference. Use the index, do not read it straight through.
- [Load balancing](https://samwho.dev/load-balancing/) by Sam Rose | read 12m | Animated and exact. See why round robin struggles.
- [Napkin math](https://github.com/sirupsen/napkin-math) by Simon Eskildsen | ref 16m | The numbers to know, and practice at using them.

Drill 60m: Design an ingestion service for 50,000 events a second in 45 minutes, talking aloud and recording yourself. Watch it back at double speed.

Q: Roughly how many seconds are in a day, for estimating?
A: 86,400. Call it 100,000.
Q: What should you settle before drawing any boxes?
A: Who uses it, how much traffic, how fresh the data must be, and what may be lost.
Q: What is the usual first bottleneck in a simple web system?
A: The database.

## rapid-prototyping: Rapid prototyping
Needs: requirements
A prototype exists to answer one question. Decide the question first, and be ready to throw the code away.

- [ ] Put something clickable in front of a user within a day
- [ ] Fake the hard part honestly, and say that you did
- [ ] Stop at the time limit and decide
- [Get started with Streamlit](https://docs.streamlit.io/get-started) by Streamlit | do 45m | Data to a working interface in an afternoon.
- [Shape Up](https://basecamp.com/shapeup) by Ryan Singer | book 150m | Free. Fix the time, vary the scope. Read part one.
- [The Design Sprint](https://www.gv.com/sprint/) by GV | read 15m | Question to tested prototype in five days.
- [Agentic engineering patterns](https://simonwillison.net/guides/agentic-engineering-patterns/) by Simon Willison | read 60m | How to use coding agents to go faster without losing control.

Drill 90m: Pick a pain from your discovery interview. In 90 minutes, build something that person can click, show it to them, and only watch.

Q: What should you write down before starting a prototype?
A: The question it answers, and what result would change your mind.
Q: What is a Wizard of Oz prototype?
A: It looks automatic, but a person does the work behind it.
Q: Why is a polished prototype risky?
A: People comment on the colours, and assume that it is nearly finished.

## enterprise-integrations: Enterprise integrations
Needs: api-integrations, authentication
Large companies run on single sign-on, user provisioning, message queues and nightly files. Knowing the vocabulary earns trust quickly.

- [ ] Explain SAML and OIDC to an IT admin
- [ ] Say what SCIM solves that single sign-on does not
- [ ] Pick between an API, an event and a file drop
- [Understanding SAML](https://developer.okta.com/docs/concepts/saml/) by Okta | read 11m | The flow behind most enterprise logins.
- [OAuth 2.0 and OpenID Connect](https://developer.okta.com/docs/concepts/oauth-openid/) by Okta | read 11m | The modern equivalent, side by side with the older one.
- [SCIM](https://scim.cloud/) by SCIM | read 10m | Adding and, more importantly, removing users automatically.
- [Messaging patterns](https://www.enterpriseintegrationpatterns.com/patterns/messaging/) by Gregor Hohpe and Bobby Woolf | ref 60m | The vocabulary for connecting systems. Older than Kafka and still exact.
- [Salesforce API basics](https://trailhead.salesforce.com/content/learn/modules/api_basics) by Trailhead | do 60m | You will meet Salesforce. Free, hands-on, and typical of the kind.

Drill 45m: Add single sign-on to your API using a free identity provider tenant. Then remove the user and check that access really ends.

Q: Authentication or provisioning: what is SCIM?
A: Provisioning. It creates, updates and removes accounts.
Q: In SAML, what are the IdP and the SP?
A: The identity provider vouches for the user. The service provider is your app.
Q: Why do enterprises still send files?
A: They cross every boundary, are easy to audit, and need nothing from the other side.

## security-reviews: Security reviews
Needs: security-fundamentals, solution-architecture
A client's security team can stop a project. Arrive with a data-flow diagram, honest answers and evidence.

- [ ] Run a one-hour threat model on your own system
- [ ] Answer a vendor questionnaire without overclaiming
- [ ] Explain what a SOC 2 report does and does not show
- [Beginner's guide to threat modeling](https://shostack.org/resources/threat-modeling) by Adam Shostack | read 19m | Four questions that carry the whole practice.
- [Threat modeling cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html) by OWASP | read 12m | The steps, ready to follow.
- [What is SOC 2?](https://www.vanta.com/collection/soc-2/what-is-soc-2) by Vanta | read 23m | Vendor-written but clear about Type 1 and Type 2.
- [Application Security Verification Standard](https://asvs.owasp.org/) by OWASP | ref 30m | Pick level 1 and use it as your own pre-review.

Drill 60m: Draw the data flow of your API. Mark every trust boundary, write one threat for each, and fix the cheapest.

Q: What are Shostack's four questions?
A: What are we working on? What can go wrong? What will we do about it? Did we do a good job?
Q: SOC 2 Type 1 or Type 2?
A: Type 1 checks the design on one day. Type 2 checks that it worked over months.
Q: What do you say when a control is missing?
A: Say so, with a date and what covers the gap until then.

## roi-measurement: Measuring return
Needs: process-mapping
If nobody measured before, nobody can prove after. Capture the baseline in week one.

- [ ] Record a baseline before changing anything
- [ ] Give a range with its assumptions, not one number
- [ ] Say what else could explain the improvement
- [How to measure the true value of AI](https://www.cio.com/article/4106788/ai-roi-how-to-measure-the-true-value-of-ai-2.html) by CIO | read 14m | What executives look for, in their words.
- [AI ROI measurement](https://www.n-ix.com/ai-roi-measurement/) by N-iX | read 20m | A consultancy's framework, strong on baselines and control groups.
- [Trustworthy online experiments](https://experimentguide.com/) by Kohavi, Tang and Xu | book 180m paid | How to know something worked. Chapter 1 is free on the site.
- [DORA research](https://dora.dev/research/) by DORA | ref 20m | Measures for software delivery that have held up.

Drill 45m: For the process you mapped, write: volume per month, minutes each, error rate, cost per hour. Estimate the saving as low, likely and high.

Q: What is the simplest honest formula for time saved?
A: Volume × (minutes before − minutes after) × cost per minute, minus the cost to build and run.
Q: Why report a median as well as a mean?
A: A few extreme cases can move the mean without most people noticing any change.
Q: What makes a before-and-after comparison weak?
A: Something else may have changed too. A control group or staged rollout is stronger.

## technical-documentation: Technical documentation
Good documentation is what stays when you leave the client. Know which of four jobs a page is doing, and do only that one.

- [ ] Sort an existing page into tutorial, how-to, reference or explanation
- [ ] Write a runbook that someone else follows successfully
- [ ] Cut a page by a third without losing anything
- [Diátaxis](https://diataxis.fr/) by Daniele Procida | read 45m | Four kinds of documentation, four different needs. It explains why most docs feel wrong.
- [Technical writing courses](https://developers.google.com/tech-writing) by Google | course 120m | Free and short. Do part one, then edit something real.
- [Documentation guide](https://www.writethedocs.org/guide/) by Write the Docs | ref 30m | The community handbook.
- [Developer documentation style guide](https://developers.google.com/style) by Google | ref 10m | For settling arguments about wording.

Drill 45m: Write a runbook for one alert. Hand it to someone who has never seen the system, watch in silence, and note every hesitation.

Q: Tutorial or how-to guide?
A: A tutorial teaches a beginner. A how-to helps someone who already knows what they want.
Q: What should a runbook start with?
A: How to tell that this is the right page: the symptom.
Q: What is the best test of documentation?
A: Watching someone use it without helping them.

## customer-demos: Customer demos
Needs: rapid-prototyping
Show the result first, in their words, with their data. Everything else answers a question they then ask.

- [ ] Open with the finished outcome in the first minute
- [ ] Recover calmly when something breaks
- [ ] End with a clear next step and a date
- [Giving great software demos](https://simonhearne.com/2020/great-demos/) by Simon Hearne | read 31m | A practitioner's complete guide, including remote demos.
- [The Great Demo! top ten](https://customerthink.com/the-great-demo-top-ten-list/) by Peter Cohan | read 10m | "Do the last thing first", from the person who made it famous.
- [How to Speak](https://www.youtube.com/watch?v=Unzc731iCUY) by Patrick Winston | watch 64m | An MIT tradition. Useful for any room you will ever stand in.

Drill 45m: Demo your prototype to someone in five minutes and record it. Count the seconds before they see something useful, then halve that.

Q: What does "do the last thing first" mean?
A: Start with the finished result, then show how you got there if they ask.
Q: What do you do when a demo fails live?
A: Say so plainly, switch to a recording or screenshots, and carry on with the story.
Q: What should you find out before a demo?
A: Who will be there, what each of them cares about, and what a good outcome is.
