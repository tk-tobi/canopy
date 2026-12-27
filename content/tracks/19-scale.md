# scale: Networks at scale
Path: Network path
Line: Past the CCNA. How the internet, data centres and power grids are really wired, and how to change them without holding your breath.

## bgp: BGP
Needs: ospf
The protocol that holds the internet together, on policy and a good deal of trust. Data centres and cloud links run on it as well.

- [ ] Bring up a session and announce a prefix
- [ ] Say which of three paths wins, and why
- [ ] Send traffic out through one provider and bring it back through another
- [What is BGP?](https://www.cloudflare.com/learning/security/glossary/what-is-bgp/) by Cloudflare | read 7m | Networks, paths and policy, before any commands.
- [BGP for all](https://learn.nsrc.org/bgp) by NSRC | course 300m | Free videos from people who have taught network operators all over the world.
- [BGP labs](https://bgplabs.net/) by Ivan Pepelnjak | do 240m | Dozens of small exercises, free, in containers or in the cloud. The best practice there is.
- [Best path selection](https://www.cisco.com/c/en/us/support/docs/ip/border-gateway-protocol-bgp/13753-25.html) by Cisco | ref 14m | The whole tie-break list, in order.
- [BGP toolkit](https://bgp.he.net/) by Hurricane Electric | tool 10m | Look up any network and see who it connects to.

Drill 60m: Connect three routers in three autonomous systems. Send traffic the long way round with local preference, then with a longer AS path.

Q: What does local preference decide, and who sees it?
A: Which way traffic leaves. It stays inside your own network, and the highest wins.
Q: Why does internal BGP need a full mesh or route reflectors?
A: A router does not pass a route it learned from one internal neighbour on to another.
Q: How does BGP avoid loops between networks?
A: A router refuses any route that already has its own AS number in the path.

## internet-routing: Keeping internet routing safe
Needs: bgp
Anyone can announce your addresses, and now and then somebody does. Learn how the defences work, and where they stop.

- [ ] Look up who announces an address, and whether they are allowed to
- [ ] Explain the difference between a hijack and a leak
- [ ] Say what RPKI protects, and what it does not
- [How Facebook disappeared from the internet](https://blog.cloudflare.com/october-2021-facebook-outage/) by Cloudflare | read 7m | Six hours in 2021, watched from outside. DNS and BGP failing together.
- [Is BGP safe yet?](https://isbgpsafeyet.com/) by Cloudflare | do 10m | Tests your own provider, then explains the result.
- [RPKI](https://blog.cloudflare.com/rpki/) by Cloudflare | read 17m | How a signature says who may announce what.
- [MANRS tutorials](https://manrs.org/resources/training/tutorials/) by MANRS | course 120m | Free. The habits every network operator is asked to keep.
- [BGP operations and security](https://datatracker.ietf.org/doc/html/rfc7454) by IETF | ref 39m | A checklist of filters.
- [RIPEstat](https://stat.ripe.net/) by RIPE NCC | tool 15m | The history of any prefix, on one page.

Drill 30m: Pick a bank or a university. Find its prefixes, its providers, and whether its routes are signed.

Q: What does RPKI origin validation check?
A: That the network announcing a prefix is allowed to. It does not check the rest of the path.
Q: Why does a hijacker announce a longer prefix than yours?
A: The longest match wins, so a /24 beats your /22 wherever it is heard.
Q: Peering or transit: what is the difference?
A: Peers exchange their own traffic, often for free. A transit provider is paid to reach everyone.

## data-centre-fabrics: Leaf and spine
Needs: bgp, link-aggregation
When servers talk mostly to each other, a tree of ever bigger switches becomes the bottleneck. So you build it flat.

- [ ] Draw a leaf and spine network for 40 racks, and work out its oversubscription
- [ ] Explain how traffic is shared over equal paths without reordering packets
- [ ] Say what is lost when one spine dies
- [Introducing data center fabric](https://engineering.fb.com/2014/11/14/production-engineering/introducing-data-center-fabric-the-next-generation-facebook-data-center-network/) by Alexey Andreyev, Meta | read 16m | Why they stopped buying the biggest switches. Still the clearest account.
- [The evolution of Google's Jupiter network](https://cloud.google.com/blog/topics/systems/the-evolution-of-googles-jupiter-data-center-network) by Google Cloud | read 8m | What comes after the spine.
- [BGP in large data centres](https://datatracker.ietf.org/doc/html/rfc7938) by IETF | read 58m | RFC 7938. Why the internet's protocol moved indoors.
- [Cloud Native Data Center Networking](https://www.oreilly.com/library/view/cloud-native-data/9781492045595/) by Dinesh Dutt | book 420m paid | The one book on this topic. Vendor-neutral, and clear about trade-offs.

Drill 40m: Each leaf has 48 ports of 25 Gb down and 6 of 100 Gb up, one to each spine. Work out the oversubscription, then again with one spine gone.

Q: How many switches does traffic between any two racks cross in a leaf and spine network?
A: Always three: leaf, spine, leaf. Delay is the same everywhere.
Q: What is oversubscription?
A: Bandwidth towards the servers, divided by bandwidth towards the spines.
Q: What happens to capacity when one spine out of four fails?
A: You lose a quarter of it, and nothing is cut off.

## evpn-vxlan: EVPN and VXLAN
Needs: data-centre-fabrics
Layer 2 carried over a layer 3 network, with BGP keeping track of who is where. Most modern fabrics run this.

- [ ] Explain underlay and overlay to somebody else
- [ ] Stretch a VLAN between two leaves and ping across it
- [ ] Say what route types 2 and 5 carry
- [EVPN network reference](https://docs.nvidia.com/networking-ethernet-software/guides/EVPN-Network-Reference/Introduction/) by NVIDIA | read 20m | The introduction and the overlay chapter are enough to begin with.
- [L2 EVPN with SR Linux](https://learn.srlinux.dev/tutorials/l2evpn/intro/) by Nokia | do 90m | A real fabric in free containers, built in the right order: underlay, then overlay.
- [VXLAN and EVPN labs](https://evpn.bgplabs.net/) by Ivan Pepelnjak | do 180m | Short exercises that add one idea at a time.
- [Routed EVPN](https://learn.srlinux.dev/tutorials/l3evpn/rt5-only/) by Nokia | do 45m | Route type 5, for when you do not need to stretch anything.

Drill 60m: Capture one ping as it crosses your overlay. Name every header from the outside in, and add up the overhead.

Q: How much does VXLAN add to each packet over IPv4?
A: 50 bytes, so raise the MTU in the underlay.
Q: What does EVPN replace?
A: Flooding to find out where a host is. BGP tells every switch instead.
Q: How many segments can VXLAN have, compared with VLANs?
A: About 16 million, against 4,094.

## wan: WANs, MPLS and SD-WAN
Needs: bgp, vpns
Joining sites together used to mean renting a private network. Now it often means managing several ordinary ones well.

- [ ] Explain what a label does that an IP lookup does not
- [ ] Compare MPLS, internet VPNs and SD-WAN on cost, control and guarantees
- [ ] Choose links for a hospital, a shop and a substation
- [WAN architectures](https://www.youtube.com/watch?v=BW3fQgdf4-w) by Jeremy's IT Lab | watch 38m | Day 53. Leased lines, MPLS and internet VPNs.
- [What is MPLS, and why isn't it dead yet?](https://www.networkworld.com/article/829388/what-is-mpls.html) by Network World | read 8m | A fair answer to a fair question.
- [SD-WAN or MPLS?](https://www.cloudflare.com/learning/network-layer/sd-wan-vs-mpls/) by Cloudflare | read 6m | Short. They sell an alternative to both.
- [B4](https://research.google/pubs/b4-experience-with-a-globally-deployed-software-defined-wan/) by Google | read 45m | How they run the links between their data centres nearly full.

Drill 30m: Compare two ways to connect five offices. Include what happens to each when a digger cuts a cable.

Q: What does a router in the middle of an MPLS network look at?
A: The outer label. Only the routers at the edge look at the IP address.
Q: What does SD-WAN choose between, and how?
A: The links at each site. It measures loss and delay on each one, and picks for every application.
Q: Underlay and overlay: which is which?
A: The underlay is the real network. The overlay is the tunnels on top of it.

## qos: Quality of service
Needs: tcp-performance
It does not make a link faster. It decides who waits when there is not enough.

- [ ] Mark voice, video and backups, and say what each is promised
- [ ] Explain policing and shaping with one drawing
- [ ] Measure the bufferbloat on your own connection
- [QoS, part 2](https://www.youtube.com/watch?v=4vurfhVjcMM) by Jeremy's IT Lab | watch 42m | Day 47. Marking, queues, shaping and policing.
- [Bufferbloat](https://www.bufferbloat.net/projects/bloat/wiki/Introduction/) by Bufferbloat.net | read 11m | Why a big download ruins a call, and how to fix it.
- [QoS, part 1](https://www.youtube.com/watch?v=H6FKJMiiL6E) by Jeremy's IT Lab | watch 33m | Day 46. Voice, power over Ethernet, and why queues matter.
- [Bufferbloat test](https://www.waveform.com/tools/bufferbloat) by Waveform | tool 5m | Gives your connection a grade.

Drill 30m: Test your home connection while a large upload runs. Turn on smart queues in the router if it has them, and test again.

Q: Shaping or policing: what is the difference?
A: Shaping holds the extra traffic and sends it later. Policing drops or re-marks it at once.
Q: What is bufferbloat?
A: Buffers so big that they fill up instead of dropping. Nothing is lost, and everything is late.
Q: How is voice usually marked, and how is it queued?
A: DSCP 46, called EF, in a priority queue with a limit.

## time-sync: Time on the network
Needs: network-monitoring
Logs, databases, trades and power grids all assume that the clocks agree. Milliseconds are easy. Microseconds are engineering.

- [ ] Say what accuracy you need before choosing a protocol
- [ ] Set up `chrony` and read its offset
- [ ] Explain how hardware timestamps remove most of the error
- [Deploying Precision Time Protocol at Meta](https://engineering.fb.com/2022/11/21/production-engineering/precision-time-protocol-at-meta/) by Oleg Obleukhov and Ahmad Byagowi | read 28m | Where the error comes from, and what each fix buys.
- [chrony: examples and accuracy](https://chrony-project.org/examples.html) by chrony | read 14m | Configurations to copy, with the accuracy each one gives.
- [Time synchronization in the electric power system](https://www.naspi.org/documents/tstf-time-synchronization-electric-power-system-march-2017) by NASPI | ref 60m | What the grid needs its clocks for, and what goes wrong. It ties in with grid data.
- [PTP on a Raspberry Pi](https://www.jeffgeerling.com/blog/2021/time-card-and-ptp-on-raspberry-pi-compute-module-4) by Jeff Geerling | read 4m | Proof that you can try this at home.

Drill 30m: Give `chrony` four sources and watch the offset for an hour. Then block one, and see what it does.

Q: NTP or PTP, when you need microseconds?
A: PTP, with hardware timestamps. NTP gives milliseconds over the internet, and does better on a quiet local network.
Q: Why use at least four NTP servers?
A: One that lies can be outvoted. With two, you cannot tell which is wrong.
Q: What does a stratum number tell you?
A: How many steps a clock is from a reference such as GPS. It says nothing about how good it is.

## ai-fabrics: Networks for AI clusters
Needs: data-centre-fabrics, qos
Thousands of GPUs wait for the slowest message. That turns ordinary network problems into expensive ones.

- [ ] Explain why training traffic is so hard to spread over equal paths
- [ ] Say what RDMA skips, and what it asks of the network in return
- [ ] Compare a network that never drops with one that recovers quickly
- [RoCE networks for AI training at scale](https://engineering.fb.com/2024/08/05/data-center-engineering/roce-network-distributed-ai-training-at-scale/) by Meta | read 11m | What they built, what broke, and what they changed.
- [Networking blueprint for AI and ML](https://www.cisco.com/c/en/us/td/docs/dcn/whitepapers/cisco-data-center-networking-blueprint-for-ai-ml-applications.html) by Cisco | read 25m | ECN and PFC step by step. Skip the parts about products.
- [Ultra Ethernet](https://ultraethernet.org/) by Ultra Ethernet Consortium | ref 15m | Where this is going: a transport that expects loss and several paths.

Drill 30m: Eight GPUs each send 400 Gb/s through four links of 800 Gb/s. If each flow picks a link at random, how often is one overloaded? Simulate it.

Q: Why does AI training overload links that are only half full on average?
A: It makes a few enormous flows. When two or three land on the same link, there is nothing small to even it out.
Q: ECN and PFC: what does each do?
A: ECN marks packets so that senders slow down. PFC pauses the neighbour so that nothing is dropped.
Q: What is the danger of PFC?
A: Pauses spread backwards, and can stop traffic that had no part in the problem.

## ot-networks: Industrial and substation networks
Needs: access-lists, time-sync
Where the electrical path and this one meet. Safety comes first, then availability, and a device may stay in place for thirty years.

- [ ] Draw the levels of a plant network, and put the main boundary in the right place
- [ ] Explain why Modbus needs the network to protect it
- [ ] Say what a GOOSE message does in a substation, and how fast
- [Digital substations and IEC 61850](https://escholarship.org/uc/item/5kp7n3cn) by Juan Lozano and others | read 25m | An eight-page primer: the data model, GOOSE, and what security was left out.
- [The attack on the Ukrainian power grid](https://nsarchive.gwu.edu/sites/default/files/documents/3891751/SANS-and-Electricity-Information-Sharing-and.pdf) by E-ISAC and SANS | read 42m | December 2015, step by step. Every step had a defence.
- [GRFICS](https://github.com/Fortiphyd/GRFICSv3) by Fortiphyd Logic | do 120m | A virtual chemical plant to attack and defend. Free.
- [Industrial control systems training](https://www.cisa.gov/resources-tools/programs/industrial-control-systems-and-operational-technology-cybersecurity-training) by CISA | course 240m | Free online courses from the US government.
- [Guide to operational technology security](https://csrc.nist.gov/pubs/sp/800/82/r3/final) by NIST | ref 60m | SP 800-82. Use the chapters on architecture and segmentation.

Drill 45m: On paper, or in GRFICS, divide a plant into zones. List every flow that has to cross between them, and refuse the rest.

Q: Why can you not simply scan an industrial network?
A: Old controllers can hang or restart when probed. Listen passively, and test on spares.
Q: How does plain Modbus check who is sending a command?
A: It does not. Anyone who can reach the device can write to it, so the network has to protect it.
Q: What is GOOSE?
A: A multicast message sent straight over Ethernet, which tells protection devices to act within a few milliseconds.

## network-observability: Flows and telemetry
Needs: network-monitoring, sql
Network data is event data with an odd schema. If you know SQL, you are already ahead here.

- [ ] Find the top talkers from flow records in SQL
- [ ] Compare polling, streaming telemetry and flow export
- [ ] Set an alert about what users feel, not about what devices say
- [Akvorado](https://github.com/akvorado/akvorado) by Vincent Bernat and others | do 45m | Flow records into Kafka and ClickHouse, with a good interface. The live demo is linked at the top.
- [VPC flow logs](https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs.html) by AWS | read 10m | The fields, and what is left out.
- [gNMIc](https://gnmic.openconfig.net/) by OpenConfig | do 45m | Subscribe to a device and watch its counters stream in.

Drill 45m: Load a day of flow records into DuckDB. Name the five biggest conversations, and one that should not be there.

Q: What is in a flow record?
A: Addresses, ports, protocol, packets, bytes and times. Not the content.
Q: Why can sampled flows miss an attack?
A: With one packet kept in every thousand, short conversations often leave no trace.
Q: Why prefer streaming telemetry to polling?
A: Devices send often and by themselves, so you see short spikes that a five-minute poll averages away.

## network-as-code: Networks as code
Needs: ansible-networks, ci-cd
Your habits from software, applied to switches: one source of truth, a review, a test, and then the change.

- [ ] Keep the intended network in one place, and generate configurations from it
- [ ] Test a change against a model before it touches a device
- [ ] Find drift, and explain where it came from
- [Nornir tutorial](https://nornir.readthedocs.io/en/latest/tutorial/) by Nornir | do 60m | Automation in plain Python, for when YAML gets in the way.
- [Batfish](https://pybatfish.readthedocs.io/en/latest/) by Batfish | do 90m | Ask "who can still reach this?" before you deploy. Works from configuration files alone.
- [Python for network engineers](https://pynet.twb-tech.com/free-python-course.html) by Kirk Byers | course 300m | Free lessons by email, from the author of Netmiko. Skip ahead if Python is not new.
- [NetBox](https://netboxlabs.com/docs/netbox/) by NetBox Labs | tool 45m | The usual source of truth: sites, devices, addresses and cables. There is a public demo.
- [Netmiko](https://ktbyers.github.io/netmiko/) by Kirk Byers | ref 10m | SSH to nearly any device, with the prompts handled.

Drill 60m: Keep your lab's VLANs in a YAML file. Generate the configuration, check it in CI and apply it. Then change one switch by hand, and have a script find it.

Q: What is a source of truth?
A: The place that says how the network should be. Devices are compared with it, and not the other way round.
Q: What can Batfish find that a syntax check cannot?
A: Behaviour: who can reach what, and which routes appear, without any real devices.
Q: What kind of rollback do you want when changing a remote router?
A: One that happens by itself, such as a confirmed commit or a timed reload, in case you cut yourself off.

## network-design: Designing a network
Needs: ospf, gateway-redundancy
The best network is one you can explain at three in the morning. Every clever idea will be yours to debug.

- [ ] Turn a one-page request into requirements with numbers
- [ ] Name each failure domain, and everything that shares its fate
- [ ] Write the change plan, the test, and the way back
- [Campus network design principles](https://nsrc.org/workshops/2026/nsrc-nren-cndo/networking/cndo/en/presentations/Campus-Design-Principles.pdf) by NSRC | read 15m | Thirty-two plain slides: where to route, where to switch, and what never to do.
- [The 2022 Rogers outage](https://crtc.gc.ca/eng/publications/reports/xona2024.htm) by Xona Partners for the CRTC | read 15m | The independent report. One deleted filter, twelve million customers, and no way in to fix it.
- [Campus network design and operations](https://learn.nsrc.org/cndo) by NSRC | course 300m | The full free video course behind those slides.
- [The twelve networking truths](https://datatracker.ietf.org/doc/html/rfc1925) by Ross Callon | read 3m | An April Fools' RFC that is completely true. Read it every year.
- [Computer Networks: A Systems Approach](https://book.systemsapproach.org/) by Larry Peterson and Bruce Davie | book 600m | The textbook, free online. For the reasons behind everything on this path.

Drill 60m: Design a network for a company of 200 people on two floors. One page, one diagram, an addressing plan, and a list of what you left out on purpose.

Q: What is a failure domain?
A: Everything that stops working when one thing fails.
Q: Why keep each layer 2 area small?
A: A loop or a broadcast storm takes down the whole area, so a small one does less damage.
Q: What turned one mistake into a national outage at Rogers in 2022?
A: Removing a filter flooded the core routers with routes, and engineers relied on that same core to get in and fix it.
