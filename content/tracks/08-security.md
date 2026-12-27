# security: Security
Line: Defence first, on the systems you already run. Then the hobby half: breaking things that are made to be broken.

## security-fundamentals: Security fundamentals
A small set of ideas that decides everything else: least privilege, defence in depth, and knowing what you protect from whom.

- [ ] Explain confidentiality, integrity and availability using your own work
- [ ] Say when to encrypt, when to hash and when to sign
- [ ] Do a ten-minute threat model on paper
- [Pre Security path](https://tryhackme.com/path/outline/presecurity) by TryHackMe | course 300m | A gentle, guided start. Some rooms need a subscription.
- [Crypto 101](https://www.crypto101.io/) by Laurens Van Houtven | book 180m | Free. What each tool does, and how people misuse it.
- [CryptoHack](https://cryptohack.org/) by CryptoHack | do 120m | Learn cryptography by breaking it in Python.
- [OWASP cheat sheets](https://cheatsheetseries.owasp.org/) by OWASP | ref 20m | The first place to look for "how do I do this safely?"

Drill 40m: Choose one pipeline you own. Write what an outsider, a careless colleague and a stolen laptop could each do to it.

Q: Encryption or hashing for passwords?
A: Hashing, slow and salted. Nobody should be able to turn it back.
Q: What is least privilege?
A: Exactly the access needed for the task, for only as long as it is needed.
Q: What does a digital signature prove?
A: Who made the message, and that it has not been changed.

## networking: Networking
Needs: http
TCP, DNS, subnets and ports. The layer where "it works on my machine" goes to die.

- [ ] Split a /24 into four subnets in your head
- [ ] Capture a TLS handshake and point at each step
- [ ] Work out whether a failure is DNS, routing, firewall or app
- [Beej's Guide to Networking Concepts](https://beej.us/guide/bgnet0/) by Brian Hall | book 300m | Free and funny, with small Python projects.
- [Network+ N10-009 course](https://www.professormesser.com/network-plus/n10-009/n10-009-video/n10-009-training-course/) by Professor Messer | course 600m | Free videos. Use the index and take what you need.
- [Subnetting practice](https://subnettingpractice.com/) by subnettingpractice.com | do 30m | Ten minutes a day for a week and it sticks.
- [Wireshark user's guide](https://www.wireshark.org/docs/wsug_html_chunked/) by Wireshark | ref 30m | Learn capture filters and "Follow stream" first.

Drill 45m: Capture your machine loading one web page. Find the DNS query, the TCP handshake, the TLS hello and the first request.

Q: How many usable hosts are in a /26 subnet?
A: 62. There are 64 addresses, minus network and broadcast.
Q: TCP or UDP for DNS lookups?
A: Usually UDP. It moves to TCP when an answer is too large.
Q: "Connection refused" or "timed out": what does each suggest?
A: Refused: the machine answered and nothing is listening. Timed out: a firewall or route is dropping packets.

## warehouse-security: Warehouse security
Needs: cloud-warehouses, security-fundamentals
Row and column rules inside the warehouse, so that one table serves everyone and shows each person only their share.

- [ ] Write a row policy driven by a mapping table
- [ ] Mask a column by role, with no copy of the table
- [ ] Test the rules by acting as someone else
- [Row access policies](https://docs.snowflake.com/en/user-guide/security-row-intro) by Snowflake | read 33m | The clearest of the vendor docs. Read it for the ideas, whatever you use.
- [Column-level security](https://docs.snowflake.com/en/user-guide/security-column-intro) by Snowflake | read 30m | Masking policies, with the order they are applied in.
- [Row-level security](https://docs.cloud.google.com/bigquery/docs/row-level-security-intro) by BigQuery | read 13m | The BigQuery way, including its limits.
- [Row-level security](https://docs.aws.amazon.com/redshift/latest/dg/t_rls.html) by Redshift | read 25m | Read with the masking chapter beside it.
- [Row security policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) by PostgreSQL | do 30m | Free to practise on your laptop tonight.

Drill 45m: In Postgres, let each salesperson see only their region and only the last four digits of a phone number. Prove it by logging in as two of them.

Q: Row policy or a view per team?
A: A row policy. One rule on the table cannot be sidestepped by querying the table directly.
Q: Who bypasses row-level security in Postgres by default?
A: Superusers and the table's owner.
Q: What does dynamic masking change on disk?
A: Nothing. It changes only what a query returns.

## data-privacy: Privacy and PII masking
Needs: data-storage
Collect less, keep it for less time, and know where it is. Masking helps, but combining harmless columns can still identify someone.

- [ ] Find personal data you did not know you had
- [ ] Choose between masking, tokenising, hashing and deleting
- [ ] Delete one person's data everywhere, and prove it
- [What is GDPR?](https://gdpr.eu/what-is-gdpr/) by GDPR.eu | read 10m | The rules in plain words. Useful outside Europe too.
- [A friendly introduction to differential privacy](https://desfontain.es/blog/friendly-intro-to-differential-privacy.html) by Damien Desfontaines | read 25m | The best explanation for non-specialists. Read the first three posts.
- [Privacy Framework](https://www.nist.gov/privacy-framework) by NIST | ref 30m | A structure for governance conversations.
- [Programming Differential Privacy](https://programming-dp.com/) by Joseph Near and Chiké Abuah | book 180m | Free, with Python. Chapter 2 on re-identification is a shock.

Drill 45m: Take a sample table and list every column that is personal alone, or in combination. For each, write why you keep it and for how long.

Q: Why is a plain hash of an email weak protection?
A: Anyone can hash a list of known emails and compare. Use a secret key.
Q: Pseudonymous or anonymous?
A: Pseudonymous data can be linked back with extra information, so it is still personal data.
Q: What is k-anonymity?
A: Every person looks the same as at least k−1 others on the identifying columns.

## access-auditing: Access auditing
Needs: warehouse-security
Who read what, when, and should they have? Easy to answer if the logs exist, impossible if they do not.

- [ ] List everyone who read a sensitive table last month
- [ ] Find access that nobody has used for 90 days
- [ ] Alert on a read that looks out of character
- [Access History](https://docs.snowflake.com/en/user-guide/access-history) by Snowflake | read 25m | Column-level reads, ready to query with SQL.
- [BigQuery audit logs](https://docs.cloud.google.com/bigquery/docs/reference/auditlogs) by Google Cloud | ref 19m | What is recorded, and where to find it.
- [Database audit logging](https://docs.aws.amazon.com/redshift/latest/mgmt/db-auditing.html) by Redshift | read 12m | Off by default in part, so check yours.
- [pgAudit](https://www.pgaudit.org/) by PGAudit | do 30m | Proper audit logs for Postgres.

Drill 40m: Write one query that lists users who can read a sensitive table but have not in 90 days. Send it to whoever owns the table.

Q: Why log reads as well as writes?
A: A leak is a read. Writes alone would never show it.
Q: Where should audit logs be stored?
A: Somewhere the people being audited cannot change them.
Q: What is an access review?
A: A regular check that each person still needs what they have.

## pipeline-security: Pipeline and CI security
Needs: ci-cd, secrets-management
Your CI can deploy to production, and it runs code written by strangers. Treat it like production.

- [ ] Set every workflow token to the least it needs
- [ ] Explain how a poisoned dependency reaches your build
- [ ] Fix what a workflow scanner finds in your own repo
- [Top 10 CI/CD security risks](https://owasp.org/projects/top-10-cicd-security-risks) by OWASP | read 40m | Each risk with a real incident behind it.
- [zizmor](https://github.com/zizmorcore/zizmor) by William Woodruff | do 20m | Scans GitHub Actions for exactly these mistakes. Run it now.
- [CI/CD Goat](https://github.com/cider-security-research/cicd-goat) by Cider Security | do 120m | A deliberately broken pipeline to attack.
- [SLSA](https://slsa.dev/) by OpenSSF | read 25m | Levels of proof for where a build came from.

Drill 40m: Run zizmor on your public repos. Fix every high finding, then pin third-party actions to commit hashes.

Q: What is script injection in a workflow?
A: Untrusted text, such as an issue title, pasted into a `run:` step and executed.
Q: What does a lock file protect you from?
A: Silently getting a different dependency version from the one you tested.
Q: What is provenance for a build?
A: Signed evidence of what source and what process produced it.

## iac-security: Infrastructure as code security
Needs: terraform
Catch the public bucket in the pull request, not in the news.

- [ ] Fail a build on an unencrypted store
- [ ] Write one custom rule that matches your company's policy
- [ ] Suppress a finding with a reason and an expiry date
- [Checkov](https://www.checkov.io/) by Prisma Cloud | do 30m | Hundreds of ready-made checks for Terraform and more.
- [Trivy](https://trivy.dev/) by Aqua Security | do 30m | Covers images and code too. It absorbed tfsec, which was on your list.
- [TerraGoat](https://github.com/bridgecrewio/terragoat) by Bridgecrew | do 45m | Bad Terraform to practise on. Never deploy it to an account you care about.
- [Rego policy language](https://www.openpolicyagent.org/docs/policy-language) by Open Policy Agent | read 60m | For rules no scanner ships with.

Drill 40m: Scan TerraGoat, pick three findings, and fix them. Then add the scanner to CI on one of your own repos.

Q: Why scan the plan as well as the code?
A: The plan has real values filled in, so it catches what variables hide.
Q: What should a suppressed finding always include?
A: A reason, an owner and a date to look again.
Q: What do scanners miss?
A: Bad design. They see settings, not whether the system makes sense.

## serverless-security: Serverless security
Needs: iam, cloud-deployment
No server to patch, but the function's role, its inputs and its network are all yours.

- [ ] Give each function its own narrow role
- [ ] Run Glue or Lambda in private subnets that still reach S3
- [ ] Treat every event as untrusted input
- [Security in AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/lambda-security.html) by AWS | read 30m | Start with the shared responsibility page.
- [Lambda in a VPC](https://docs.aws.amazon.com/lambda/latest/dg/configuration-vpc.html) by AWS | read 15m | When you need it, and what stops working.
- [PrivateLink concepts](https://docs.aws.amazon.com/vpc/latest/privatelink/concepts.html) by AWS | read 8m | Reach AWS services without touching the internet.
- [Security in AWS Glue](https://docs.aws.amazon.com/glue/latest/dg/security.html) by AWS | ref 20m | Encryption, roles and connections for your ETL.
- [CloudGoat](https://github.com/RhinoSecurityLabs/cloudgoat) by Rhino Security Labs | do 90m | Vulnerable AWS set-ups to attack in your own account. Destroy them afterwards.

Drill 45m: Take one Lambda or Glue job. Replace its role with the smallest one that works, and remove its route to the internet.

Q: Why one role per function?
A: If one is compromised, the attacker gets only what that function could do.
Q: Gateway or interface endpoint for S3?
A: A gateway endpoint is free and usually enough. Interface endpoints charge by the hour.
Q: How can an S3 file name be an attack?
A: It is input. Putting it into a query or a shell command allows injection.

## security-monitoring: Security monitoring
Needs: iam, monitoring
CloudTrail knows everything that happened. The work is deciding which three things should wake you.

- [ ] Trace one action from an alert back to a person
- [ ] Write a detection, then trigger it on purpose
- [ ] Map your detections to attacker techniques and find the gap
- [What is CloudTrail?](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html) by AWS | read 20m | What is logged by default, and what is not.
- [What is GuardDuty?](https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html) by AWS | read 8m | Managed detection. Turn it on before writing your own.
- [ATT&CK cloud matrix](https://attack.mitre.org/matrices/enterprise/cloud/) by MITRE | ref 30m | What attackers do, in order.
- [Stratus Red Team](https://stratus-red-team.cloud/) by Datadog | do 60m | Runs single attack techniques safely, so you can test an alert.
- [Security Specialty exam guide](https://docs.aws.amazon.com/aws-certification/latest/security-specialty-03/security-specialty-03.html) by AWS | ref 20m | SCS-C03 replaced C02 in December 2025. Check any course you buy.

Drill 60m: Use Stratus to create an access key the way an attacker would. Find it in CloudTrail, then write the alert that would have caught it.

Q: CloudTrail management events or data events for S3 reads?
A: Data events. They are off by default and cost extra.
Q: What is an indicator that a key has been stolen?
A: Use from a new place, or many denied calls as someone explores.
Q: Why test detections on purpose?
A: A rule that has never fired may simply be broken.

## web-exploitation: Web exploitation
Needs: http, sql
Attack practice sites, so that you recognise the same holes in your own code. Only ever on systems you have permission to test.

- [ ] Exploit and then fix a SQL injection
- [ ] Explain the three kinds of cross-site scripting
- [ ] Reach an internal service through SSRF, in a lab
- [Web Security Academy](https://portswigger.net/web-security) by PortSwigger | do 600m | The best free security course on the web, by the makers of Burp. Labs included.
- [OWASP Top 10:2025](https://top10.owasp.org/2025/) by OWASP | read 40m | The current list. Older guides use the 2021 version.
- [Juice Shop](https://owasp.org/projects/juice-shop) by OWASP | do 120m | A modern shop full of holes, with a scoreboard.
- [CS253 Web Security](https://web.stanford.edu/class/cs253/) by Stanford | course 300m | Lectures by Feross Aboukhadijeh. Strong on why browsers work as they do.

Drill 60m: Do five SQL injection labs on Web Security Academy. After each, write the one line of code that would have prevented it.

Q: What stops SQL injection?
A: Parameterised queries. The input is never read as code.
Q: What is SSRF?
A: Making a server send a request for you, often to an internal address.
Q: Stored, reflected or DOM-based?
A: Three kinds of XSS: saved on the server, echoed from the request, or created in the page's own script.

## homelab: Homelab
Needs: linux, networking
A small network you own completely, so that mistakes are free. A Raspberry Pi or an old laptop is plenty.

- [ ] Run a DNS sinkhole for your home
- [ ] Watch your own traffic and explain three surprises
- [ ] Put a vulnerable machine on a separate network and attack it
- [Pi-hole docs](https://docs.pi-hole.net/) by Pi-hole | do 60m | A useful first service. You will learn DNS by breaking it.
- [Raspberry Pi documentation](https://www.raspberrypi.com/documentation/) by Raspberry Pi | ref 20m | Set-up, remote access and hardware.
- [DVWA](https://github.com/digininja/DVWA) by Robin Wood | do 90m | A vulnerable app in one container. Keep it off the internet.
- [VulnHub](https://www.vulnhub.com/) by VulnHub | do 180m | Whole vulnerable machines to download.
- [Zeek documentation](https://docs.zeek.org/en/current/) by Zeek | do 60m | Turns traffic into logs you can query, which suits a data engineer.

Drill 60m: Load a day of Zeek or Pi-hole logs into DuckDB. Find your chattiest device and what it talks to.

Q: What does a DNS sinkhole do?
A: Answers lookups for unwanted domains with nothing, so the connection never starts.
Q: Why isolate a vulnerable machine?
A: Anyone who can reach it can use it to reach everything else.
Q: What is a VLAN for at home?
A: Keeping devices you do not trust away from the ones you do.

## reverse-engineering: Reverse engineering
Needs: linux
Working out what a program does without its source. Slow, absorbing, and it makes you better at debugging everything.

- [ ] Read a small function in assembly and describe it
- [ ] Solve three crackmes in Ghidra
- [ ] Set up a safe place to open a suspicious file
- [OpenSecurityTraining2](https://p.ost2.fyi/) by OST2 | course 600m | Free, serious courses. Start with x86-64 assembly.
- [Reverse Engineering with Ghidra](https://hackaday.io/course/172292-introduction-to-reverse-engineering-with-ghidra) by Hackaday | course 240m | Four sessions from nothing to a solved binary.
- [pwn.college](https://pwn.college/) by Arizona State University | do 600m | Hundreds of small challenges in the browser. Take the fundamentals path.
- [Microcorruption](https://microcorruption.com/) by NCC Group | do 180m | Break into a fictional lock with a debugger in the browser. Oddly addictive.
- [Reverse Engineering 101](https://malwareunicorn.org/workshops/re101.html) by Malware Unicorn | read 60m | Malware triage, step by step.

Drill 60m: Write ten lines of C, compile with and without optimisation, and compare the two in Ghidra.

Q: Static or dynamic analysis?
A: Static reads the program without running it. Dynamic watches it run.
Q: What does a decompiler give you?
A: A plausible C version of the machine code, not the original.
Q: Where should you open unknown malware?
A: In an isolated virtual machine with a snapshot and no route to your network.

## security-scripting: Security scripting
Needs: python, web-exploitation
Python for asking a system many small questions quickly. Only against targets you own or are invited to test.

- [ ] Enumerate endpoints on a practice site without knocking it over
- [ ] Build and send one custom packet
- [ ] Turn a manual exploit into a repeatable script
- [Natas](https://overthewire.org/wargames/natas/) by OverTheWire | do 240m | Web puzzles that become impossible by hand around level 15. That is the point.
- [Requests](https://requests.readthedocs.io/en/latest/) by Requests | ref 15m | Sessions, cookies and timeouts are the parts you need.
- [Scapy](https://scapy.readthedocs.io/en/latest/) by Scapy | do 60m | Build packets by hand and see what comes back.
- [Black Hat Python, 2nd edition](https://nostarch.com/black-hat-python2E) by Justin Seitz and Tim Arnold | book 240m paid | On your list. Short projects, each one a tool.

Drill 45m: Script the solution to Natas level 15, with a delay between requests and a progress line.

Q: Why use a session object?
A: It keeps cookies and reuses the connection, so it is faster and stays logged in.
Q: What is blind SQL injection?
A: You see no data, only a yes or no, and ask one question at a time.
Q: What must you have before scanning anything?
A: Written permission, or ownership.
