# cloudnet: Cloud and Linux networking
Path: Network path
Line: The networking inside your servers, clusters and cloud accounts. The packets are the same ones, and most of the names are new.

## packet-analysis: Reading packets
Needs: networking
CCNA: 2.4
The one witness that cannot be argued with. When two teams blame each other, the capture decides.

- [ ] Write a capture filter and a display filter, and say which is which
- [ ] Tell from a capture whether the network, the client or the server is slow
- [ ] Follow one connection from its first packet to its last
- [Wireshark masterclass](https://www.youtube.com/playlist?list=PLW8bTPfXNGdC5Co0VnBK1yVzAwSSphzpJ) by Chris Greer | watch 97m | Ten short lessons. He analyses packets for a living, and it shows.
- [tcpdump by example](https://danielmiessler.com/blog/tcpdump) by Daniel Miessler | read 33m | For servers with no screen. Keep it open while you work.
- [Traffic analysis exercises](https://www.malware-traffic-analysis.net/training-exercises.html) by Brad Duncan | do 90m | Real captures with a story to work out. They contain live malware, so follow his instructions.
- [Sample captures](https://wiki.wireshark.org/SampleCaptures) by Wireshark | ref 10m | One of every protocol, for when you cannot make your own.
- [Practical Packet Analysis](https://nostarch.com/packetanalysis3) by Chris Sanders | book 300m paid | Chapters 8 to 11 cover the protocols and slow networks.

Drill 40m: Capture a slow page load. Split the time into DNS, connection, TLS, waiting for the server, and transfer.

Q: Capture filter or display filter: what is the difference?
A: A capture filter decides what is saved. A display filter only hides part of what you have.
Q: A server acknowledges a request at once, and its data comes two seconds later. What is slow?
A: The application. The quick acknowledgement shows that the network is fine.
Q: A SYN is answered with a reset. What does that tell you?
A: Something is there and it refused, usually because nothing is listening on that port.

## sockets: Programming with sockets
Needs: packet-analysis, async-python
Write a server with nothing underneath it once, and every framework makes more sense.

- [ ] Write a TCP server that handles many clients at once
- [ ] Explain why one `recv` is not one message
- [ ] Design a small protocol with clear message boundaries
- [Socket programming guide](https://docs.python.org/3/howto/sockets.html) by Python | read 15m | Short and honest. Read the part on message length twice.
- [Beej's Guide to Network Programming](https://beej.us/guide/bgnet/) by Brian Hall | book 240m | In C, and a pleasure to read. The classic.
- [Protohackers](https://protohackers.com/) by James Stanley | do 180m | Write servers that are then tested over the real internet. The first three are enough to learn from.

Drill 60m: Write a chat server in Python with `asyncio`. Connect two clients, then send it half a message and wait.

Q: Why can `recv` return half a message?
A: TCP carries a stream of bytes. It keeps their order but not your boundaries, so you have to mark them.
Q: What does `TIME_WAIT` protect against?
A: Late packets from an old connection being taken for part of a new one.
Q: What is the listen backlog?
A: The queue of connections waiting for your program to accept them.

## tcp-performance: TCP in depth
Needs: packet-analysis
Your copy is not slow because the link is small. It is slow because of distance, loss and windows.

- [ ] Work out the top speed of one connection from its window and its delay
- [ ] Explain slow start, and why short transfers never reach full speed
- [ ] Compare CUBIC, BBR and QUIC in a sentence each
- [Building blocks of TCP](https://hpbn.co/building-blocks-of-tcp/) by Ilya Grigorik | read 29m | A free chapter of his book, and the best half hour on the subject.
- [12 simple ideas to explain TCP](https://www.youtube.com/watch?v=JFch3ctY6nE) by Practical Networking | watch 44m | Sequence numbers, windows and retransmission, one step at a time.
- [The road to QUIC](https://blog.cloudflare.com/the-road-to-quic/) by Alessandro Ghedini, Cloudflare | read 12m | What HTTP/3 runs on, and what was wrong before it.
- [BBR](https://queue.acm.org/detail.cfm?id=3022184) by Neal Cardwell and others, Google | read 33m | Measure the pipe instead of filling it until something drops.
- [TCP congestion control: a systems approach](https://tcpcc.systemsapproach.org/) by Larry Peterson, Lawrence Brakmo and Bruce Davie | book 240m | Free. How the internet avoids collapse, from 1988 to now.

Drill 40m: Run `iperf3` to a distant server with one stream, then with eight. Explain the difference using the delay and the window.

Q: One connection has a 64 KB window and a 100 ms round trip. What is the most it can carry?
A: About 5 Mb/s, however fast the link is. It sends one window per round trip.
Q: What does TCP do when a packet is lost?
A: Sends it again and slows down, because it reads loss as a sign of congestion.
Q: Why do tools that copy large files open many connections?
A: Each has its own window, so together they can fill a long, fast link.

## tls: TLS and certificates
Needs: networking
Everything you send relies on it, and most people learn it during an outage caused by an expired certificate.

- [ ] Point at each step of a TLS 1.3 handshake
- [ ] Run a small certificate authority of your own
- [ ] Fix a broken chain, and say how you knew
- [The illustrated TLS 1.3 connection](https://tls13.xargs.org/) by Michael Driscoll | read 40m | Every byte of a real connection, explained. Click on everything.
- [Everything you should know about certificates and PKI](https://smallstep.com/blog/everything-pki/) by Mike Malone, smallstep | read 46m | The missing manual, and a funny one.
- [TLS handshake](https://www.youtube.com/watch?v=ZkL10eoG1PY) by Practical Networking | watch 28m | The older version 1.2, which you will still meet.
- [Your own certificate authority](https://smallstep.com/docs/step-ca/getting-started/) by smallstep | do 45m | Free and quick to set up.
- [badssl.com](https://badssl.com/) by Chromium | tool 10m | Every way a certificate can be wrong, ready to test against.

Drill 45m: Create an authority, issue a certificate and serve a page with it. Let the certificate expire, and see what each client says.

Q: What does a certificate prove?
A: That an authority you trust has confirmed this key belongs to this name.
Q: A site works in your browser and fails in `curl`. What do you suspect?
A: A missing intermediate certificate. Browsers often fill that gap, and most tools do not.
Q: What is mutual TLS?
A: The client shows a certificate too, so both sides know who they are talking to.

## linux-networking: Linux networking
Needs: linux, vlans
Every container, cloud server and home router is this underneath: namespaces, bridges and a routing table.

- [ ] Connect two network namespaces with a bridge
- [ ] Use `ip`, `ss` and `nft` without looking them up
- [ ] Explain where a packet goes between the card and your program
- [Container networking from scratch](https://labs.iximiuz.com/tutorials/container-networking-from-scratch) by Ivan Velichko | do 60m | Build what Docker builds, by hand, in a Linux machine in your browser. Superb.
- [Linux interfaces for virtual networking](https://developers.redhat.com/articles/2026/04/03/introduction-to-linux-interfaces-for-virtual-networking) by Red Hat | read 19m | Bridge, bond, veth, VXLAN and the rest, each with a picture.
- [nftables in ten minutes](https://wiki.nftables.org/wiki-nftables/index.php/Quick_reference-nftables_in_10_minutes) by netfilter | ref 8m | The firewall that replaced iptables.
- [Receiving data in the Linux network stack](https://blog.packagecloud.io/monitoring-tuning-linux-networking-stack-receiving-data/) by Joe Damato | read 87m | From the network card to your program, with every counter on the way. Old, long and unmatched.

Drill 45m: Build two namespaces, a bridge, and NAT to the internet by hand. Then compare with what Docker made on the same machine.

Q: What is a veth pair?
A: A virtual cable. What goes in at one end comes out at the other, often in a different namespace.
Q: Which command shows what is listening, and which program it is?
A: `ss -tlnp`
Q: Why does a Linux machine drop packets meant for somebody else?
A: Forwarding is off by default. Turning on `net.ipv4.ip_forward` makes it a router.

## load-balancing: Load balancing
Needs: tcp-performance, dns
Sharing the work sounds easy until one server is slow. The layer you balance at decides what you can see.

- [ ] Choose layer 4 or layer 7 for a service, and say why
- [ ] Design a health check that cannot take everything down
- [ ] Explain how one address can be in forty cities
- [Load balancing](https://samwho.dev/load-balancing/) by Sam Rose | read 11m | Moving pictures of each method coping, or not. Lovely work.
- [What is anycast?](https://www.cloudflare.com/learning/cdn/glossary/anycast-network/) by Cloudflare | read 3m | The same address, announced from everywhere.
- [Maglev](https://research.google/pubs/maglev-a-fast-and-reliable-software-network-load-balancer/) by Google | read 45m | The paper behind their load balancer. It keeps connections in place when servers come and go.

Drill 45m: Put HAProxy or nginx in front of three small servers and make one of them slow. Compare round robin with least connections at the 99th percentile.

Q: Layer 4 or layer 7: what can each one see?
A: Layer 4 sees addresses and ports. Layer 7 sees the request itself, so it can route by path and try again.
Q: Why does least connections cope better with a slow server?
A: Connections pile up on it, so it is given fewer new ones.
Q: What is anycast?
A: One address announced from many places. Routing takes each user to one that is close in network terms.

## cloud-networks: Cloud networks
Needs: subnetting, routing-tables, aws
A VPC is a network you already understand, with the switches taken away. There is no broadcast and no spanning tree, and the router is everywhere.

- [ ] Lay out a VPC across three zones, with room to grow
- [ ] Trace a packet through route tables, security groups and network ACLs
- [ ] Say what makes a subnet public
- [Amazon VPC for on-premises network engineers](https://aws.amazon.com/blogs/apn/amazon-vpc-for-on-premises-network-engineers-part-one/) by AWS | read 40m | Written for people with a CCNA. It translates each idea you know.
- [How Amazon VPC works](https://docs.aws.amazon.com/vpc/latest/userguide/how-it-works.html) by AWS | read 7m | The parts and what they are called.
- [AWS networking workshop](https://catalog.workshops.aws/networking/en-US) by AWS | do 180m | Build it step by step in your own account. Delete it when you finish, because gateways cost money by the hour.
- [VPC networks](https://docs.cloud.google.com/vpc/docs/vpc) by Google Cloud | read 17m | One network spans the whole world here, which changes the design.

Drill 60m: Write a VPC in Terraform with public and private subnets in two zones. Prove that nothing outside can reach the private ones.

Q: Security group or network ACL: which one remembers connections?
A: The security group. A network ACL does not, so replies need a rule of their own.
Q: What makes a subnet public in AWS?
A: A route to an internet gateway. The server needs a public address as well.
Q: Why can two peered VPCs not share an address range?
A: A route could mean either of them. Plan your ranges before you need to connect them.

## private-connectivity: Private connections
Needs: cloud-networks, vpns
How data gets from a company's network to a cloud service without crossing the internet. Every large customer asks.

- [ ] Choose between peering, a transit gateway, PrivateLink and a VPN
- [ ] Explain PrivateLink to a security reviewer
- [ ] Fix the private DNS that everybody forgets
- [Multi-VPC network infrastructure](https://docs.aws.amazon.com/whitepapers/latest/building-scalable-secure-multi-vpc-network-infrastructure/welcome.html) by AWS | read 60m | Every option compared, with when to use it.
- [AWS PrivateLink and Snowflake](https://docs.snowflake.com/en/user-guide/admin-security-privatelink) by Snowflake | read 15m | A real one from end to end, DNS included.
- [What is AWS PrivateLink?](https://docs.aws.amazon.com/vpc/latest/privatelink/what-is-privatelink.html) by AWS | read 3m | The two halves, provider and consumer.
- [Databricks networking](https://docs.databricks.com/aws/en/security/network/) by Databricks | ref 10m | The same problem on another platform.

Drill 40m: Draw how a customer's data centre would reach a data warehouse privately: addresses, DNS, and every firewall on the way. Mark who owns each part.

Q: Why is PrivateLink safer than peering when you connect to a vendor?
A: It exposes one service in one direction. Peering joins two whole networks.
Q: Why does a private endpoint need a DNS change?
A: The service's usual name has to resolve to the private address, or traffic still takes the public way.
Q: Is VPC peering transitive?
A: No. If A peers with B, and B with C, A still cannot reach C.

## container-networking: Kubernetes networking
Needs: linux-networking, docker
Every pod gets an address and can reach every other. Something has to make that true, and someone has to limit it.

- [ ] Follow a packet between pods on two different nodes
- [ ] Explain what a Service really is
- [ ] Write a network policy that allows only what is needed
- [Tracing the path of network traffic in Kubernetes](https://learnkube.com/kubernetes-network-packets) by LearnKube | read 22m | Pod to pod, pod to service, and back, with a drawing for each step.
- [The Kubernetes networking guide](https://www.tkng.io/) by Michael Kashin | do 120m | Every part explained, with labs that run on a laptop.
- [Cilium and eBPF labs](https://isovalent.com/labs/) by Isovalent | do 60m | Free and in the browser. They make Cilium, so expect to like it.
- [Services, load balancing and networking](https://kubernetes.io/docs/concepts/services-networking/) by Kubernetes | ref 15m | The official word on each object.

Drill 60m: Make a cluster of two nodes with `kind`. Capture traffic between pods on different nodes, and find where the addresses change.

Q: What is a ClusterIP?
A: A virtual address. Rules in each node's kernel rewrite it to the address of a real pod.
Q: What may a pod talk to when there is no network policy?
A: Everything. The first policy that selects a pod switches it to refusing whatever is not listed.
Q: What does a CNI plugin do?
A: Gives each pod an interface and an address, and makes pods reachable across nodes.

## ebpf: eBPF
Needs: linux-networking
Small programs, checked first, that run inside the kernel. Modern tools use them to see and steer traffic at almost no cost.

- [ ] Trace every new TCP connection on a machine with one command
- [ ] Explain what the verifier refuses, and why
- [ ] Name three jobs that eBPF has taken over
- [What is eBPF?](https://ebpf.io/what-is-ebpf/) by ebpf.io | read 14m | The whole idea with good diagrams.
- [bpftrace in one-liners](https://github.com/bpftrace/bpftrace/blob/master/docs/tutorial_one_liners.md) by Brendan Gregg | do 40m | Twelve small lessons. You are asking the kernel real questions by the third.
- [Learning eBPF](https://github.com/lizrice/learning-ebpf) by Liz Rice | do 180m | The code for her book, with a link to a free copy.
- [Linux eBPF tracing tools](https://www.brendangregg.com/ebpf.html) by Brendan Gregg | ref 41m | The map of what already exists. Look here before writing your own.

Drill 40m: On a Linux machine, run `tcpconnect` for five minutes. Explain the three connections you did not expect.

Q: Why can an eBPF program not crash the kernel?
A: A verifier checks it before it loads. Every memory access must be safe, and it must finish.
Q: What is XDP?
A: An eBPF hook in the network driver. It can drop or redirect a packet before the kernel has done any real work.
Q: What is an eBPF map for?
A: Sharing data between the program in the kernel and your program outside it.

## zero-trust: Zero trust networks
Needs: vpns, tls
Being inside the building should prove nothing. Check who is asking, and from which device, every time.

- [ ] Explain why a VPN alone is not zero trust
- [ ] Put one internal service behind identity instead of location
- [ ] Connect your own devices in a mesh, and write its access rules
- [How Tailscale works](https://tailscale.com/blog/how-tailscale-works) by Avery Pennarun, Tailscale | read 15m | Mesh VPNs explained by someone who builds one.
- [BeyondCorp](https://research.google/pubs/beyondcorp-a-new-approach-to-enterprise-security/) by Rory Ward and Betsy Beyer, Google | read 25m | The paper that started it: Google stops trusting its own offices.
- [Zero trust architecture](https://csrc.nist.gov/pubs/sp/800/207/final) by NIST | ref 60m | The official definition, for when somebody is selling you one.

Drill 45m: Put your laptop, your phone and one server on a mesh network. Allow SSH from the laptop only, and prove it.

Q: What idea does zero trust replace?
A: That traffic from inside the network can be trusted.
Q: What is lateral movement?
A: An attacker going from one machine to the next. Small, separate permissions get in the way.
Q: In a mesh VPN, what does the central server see?
A: Public keys and rules, not your traffic. Devices encrypt to each other.
