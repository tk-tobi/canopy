# routing: Routing and services
Path: Network path
Line: How packets find their way, and the services every network quietly depends on. Finish this tree and the one before it, and you have covered the CCNA.

## routing-tables: Reading a routing table
Needs: subnetting
CCNA: 3.1
Three rules decide where every packet goes. Learn them in the right order and no table can surprise you.

- [ ] Name the route a packet will take, from the table alone
- [ ] Explain the order: longest prefix, then administrative distance, then metric
- [ ] Read every column of `show ip route`
- [How routers forward packets](https://www.youtube.com/watch?v=Ep-x_6kggKA) by Practical Networking | watch 15m | Two routers, two tables and one packet.
- [Route selection in routers](https://www.cisco.com/c/en/us/support/docs/ip/enhanced-interior-gateway-routing-protocol-eigrp/8651-21.html) by Cisco | read 10m | The three rules, from the source. Old and still exact.
- [Routing fundamentals](https://www.youtube.com/watch?v=aHwAm8GYbn8) by Jeremy's IT Lab | watch 31m | Day 11, if you want the whole lesson.
- [Dynamic routing](https://www.youtube.com/watch?v=xSTgb8JLkvs) by Jeremy's IT Lab | watch 45m | Day 24. Distance, metric, and the kinds of protocol.

Drill 20m: Print the routing table of your own machine. Predict the route for three addresses, then check with `ip route get` or `route get`.

Q: A router has 10.0.0.0/8 from a static route and 10.1.0.0/16 from OSPF. Which carries 10.1.2.3?
A: The /16. The longest match wins, wherever the route came from.
Q: When does administrative distance decide?
A: When two sources offer the same prefix and length. The lower number wins.
Q: What are the default distances for connected, static, external BGP and OSPF routes?
A: 0, 1, 20 and 110.

## static-routing: Static routes
Needs: routing-tables, ipv6
CCNA: 3.2
Simple, predictable, and wrong the moment something changes. Know when that is a fair trade.

- [ ] Configure default, network, host and floating routes, for IPv4 and IPv6
- [ ] Explain why a route can be configured and still be missing from the table
- [ ] Find a missing return route
- [Static routing](https://www.youtube.com/watch?v=YCv4-_sMvYE) by Jeremy's IT Lab | watch 38m | Day 11, part 2. Next hop, exit interface, and when to use both.
- [Troubleshooting static routes](https://www.youtube.com/watch?v=3z8YGEVFTiA) by Jeremy's IT Lab | do 10m | A short lab where something is wrong. Find it before he does.
- [Floating static routes](https://www.youtube.com/watch?v=KuKC0G3LZc8) by Jeremy's IT Lab | do 23m | A spare path that appears only when it is needed.
- [IPv6 static routes](https://www.youtube.com/watch?v=rwkHfsWQwy8) by Jeremy's IT Lab | watch 44m | Day 33. The same four kinds, with one new trap.

Drill 30m: Two routers and two links. Use the second link only when the first one fails, then pull the cable and watch the table change.

Q: What makes a static route float?
A: An administrative distance higher than the main route's, so it appears only when that one goes.
Q: A ping arrives but no reply comes back. What do you check?
A: The far side's route to your network. Every path needs a way back.
Q: Which IPv6 static route needs an exit interface as well as a next hop?
A: One whose next hop is a link-local address, because that address could be on any link.

## ospf: OSPF
Needs: static-routing
CCNA: 3.3
Every router draws the same map, then finds its own shortest paths. When neighbours will not form, the reason is nearly always on a short list.

- [ ] Bring up OSPFv2 and OSPFv3 in a single area
- [ ] Name the settings that must match between neighbours
- [ ] Choose the designated router, and say why there is one
- [OSPF neighbour states](https://www.youtube.com/watch?v=X0OBAPc3dpM) by Practical Networking | watch 14m | From down to full. Where it stops tells you what is wrong.
- [OSPF configuration and show commands](https://www.youtube.com/watch?v=Jgs2-M9-gsI) by Practical Networking | watch 31m | Set it up, then learn to read what it tells you.
- [OSPF, part 3](https://www.youtube.com/watch?v=3ew26ujkiDI) by Jeremy's IT Lab | watch 48m | Day 28. Network types, neighbour requirements and LSAs.
- [OSPF lab](https://www.youtube.com/watch?v=Goekjm3bK5o) by Jeremy's IT Lab | do 21m | The one to do, because it starts out broken.
- [Practical OSPF](https://www.youtube.com/playlist?list=PLIFyRwBY_4bSkwy0-im5ERL-_CeBxEdx3) by Practical Networking | course 408m | All 23 videos, well past the CCNA.

Drill 45m: Three routers in area 0, with IPv4 and IPv6. Break the neighbours three ways: timers, area and MTU. Learn what each one looks like.

Q: Which settings must match before two OSPF routers become neighbours?
A: Area, subnet, hello and dead timers, and authentication. If the MTU differs, they get stuck while exchanging databases.
Q: How is the designated router chosen?
A: Highest priority, then highest router ID. A better one that arrives later does not take over.
Q: How does OSPF work out the cost of a link?
A: Reference bandwidth divided by the link's bandwidth. The default reference is 100 Mb/s, so raise it on anything modern.

## gateway-redundancy: HSRP and VRRP
Needs: vlans, routing-tables
CCNA: 3.4
A host knows only one gateway. These protocols let two routers share that address, so either of them can fail.

- [ ] Read `show standby brief` and say which router is carrying the traffic
- [ ] Make the right router take over again after it recovers
- [ ] Line up the active gateway with the spanning tree root
- [First hop redundancy protocols](https://www.youtube.com/watch?v=43WnpwQMolo) by Jeremy's IT Lab | watch 40m | Day 29. HSRP, VRRP and GLBP side by side.
- [HSRP lab](https://www.youtube.com/watch?v=uho5Z2nFhb8) by Jeremy's IT Lab | do 22m | Two routers, one address, and a failure.
- [Spanning tree and HSRP together](https://www.youtube.com/watch?v=BgIEhyoETgU) by Jeremy's IT Lab | do 19m | Why the root and the gateway belong on the same switch.
- [HSRP features](https://www.cisco.com/c/en/us/support/docs/ip/hot-standby-router-protocol-hsrp/9234-hsrpguidetoc.html) by Cisco | ref 19m | Tracking, timers and versions.

Drill 30m: Two routers sharing one address. Keep a ping running, turn off the active router, and count the packets you lose.

Q: What is preemption, and is it on by default?
A: The router with the higher priority takes its role back. It is off in HSRP and on in VRRP.
Q: Why do hosts not notice when the gateway fails over?
A: The virtual IP and MAC addresses move to the other router. Nothing changes on the host.
Q: HSRP or VRRP, in a network with several vendors?
A: VRRP, because it is an open standard. HSRP belongs to Cisco.

## dhcp: DHCP
Needs: vlans
CCNA: 1.7
Nobody thinks about it until a whole floor has no address.

- [ ] Configure a server and a relay on a router
- [ ] Name the four messages, and who sends each
- [ ] Work out why one VLAN gets no addresses
- [DHCP](https://www.youtube.com/watch?v=hzkleGAC2_Y) by Jeremy's IT Lab | watch 37m | Day 39. Server, client and relay.
- [DHCP lab](https://www.youtube.com/watch?v=cgMsoIQB9Wk) by Jeremy's IT Lab | do 18m | All three roles in one small network.
- [Troubleshoot DHCP in enterprise networks](https://www.cisco.com/c/en/us/support/docs/ip/dynamic-address-allocation-resolution/27470-100.html) by Cisco | ref 30m | Long. The message-by-message tables are the part to keep.

Drill 30m: Put the server in a different VLAN from its clients. Capture the exchange on both sides of the relay, and find what the relay changed.

Q: What are the four DHCP messages, in order?
A: Discover, offer, request, acknowledge.
Q: Why do clients in another VLAN need a relay?
A: They broadcast, and routers do not forward broadcasts. `ip helper-address` passes the request on as unicast.
Q: How does the server know which pool to use for a relayed request?
A: From the relay's own address, which it writes in the `giaddr` field.

## dns: DNS
Needs: networking
CCNA: 4.4
It is not always DNS, but check it first. Names fail in ways that look like everything else.

- [ ] Choose the right records for a web app and a mail server
- [ ] Follow a lookup from the root to the answer with `dig +trace`
- [ ] Explain why a change has not reached everyone yet
- [Mess with DNS](https://messwithdns.net/) by Julia Evans | do 45m | A real domain to break, with experiments to follow. Nothing teaches it faster.
- [How DNS works](https://dnsimple.com/comics/how-dns-works/) by DNSimple | read 10m | A comic. Good enough to send to a colleague.
- [What happens when you update your DNS?](https://jvns.ca/blog/how-updating-dns-works/) by Julia Evans | read 8m | Why "wait for it to propagate" is not quite true.
- [How DNS works, packet by packet](https://www.youtube.com/watch?v=3FPaTvCJojQ) by Chris Greer | watch 18m | The same lookup, seen in Wireshark.
- [Implement DNS in a weekend](https://implement-dns.wizardzines.com/) by Julia Evans | do 240m | Write your own resolver in Python. After this it holds no secrets.
- [DNS records](https://www.cloudflare.com/learning/dns/dns-records/) by Cloudflare | ref 4m | One short page for each type.

Drill 30m: Use `dig` to map a company you know: its web host, its mail provider and its name servers. Note each TTL.

Q: Can you put a CNAME on example.com itself?
A: No. The top of a zone must hold SOA and NS records, and a CNAME cannot sit beside others. Some providers offer an ALIAS instead.
Q: What does an MX record point to?
A: A host name, never an IP address, with a preference number. The lowest is tried first.
Q: What is a PTR record for?
A: Turning an IP address back into a name. Mail servers check it.

## nat: NAT and PAT
Needs: routing-tables
CCNA: 4.3
Thousands of hosts behind one address. It bought IPv4 thirty more years, and it breaks anything that must be reached from outside.

- [ ] Configure static NAT, a pool, and PAT on one interface
- [ ] Read `show ip nat translations`, and name all four addresses
- [ ] Explain why a server behind NAT cannot be reached until you say so
- [NAT or PAT, static or dynamic](https://www.youtube.com/watch?v=KA56kj23RPU) by Practical Networking | watch 7m | The four kinds, sorted out for good.
- [Dynamic PAT](https://www.youtube.com/watch?v=2t8-WRZWCq8) by Practical Networking | watch 15m | The one your home router does all day.
- [NAT, part 2](https://www.youtube.com/watch?v=kILDNs4KjYE) by Jeremy's IT Lab | watch 30m | Day 45. The commands.
- [Dynamic NAT lab](https://www.youtube.com/watch?v=vNs1xxiwGJs) by Jeremy's IT Lab | do 15m | A pool first, then one shared address.
- [How NAT traversal works](https://tailscale.com/blog/how-nat-traversal-works) by David Anderson, Tailscale | read 39m | How two machines behind NAT still find each other. A small masterpiece.

Drill 30m: Put two hosts behind one address and open the same website from both. Predict the translation table before you look.

Q: How does PAT tell two hosts apart?
A: By port. Each connection gets its own port on the shared address.
Q: Inside local or inside global: which one is the private address?
A: Inside local. Inside global is what the outside world sees.
Q: Is NAT a firewall?
A: No. It hides addresses as a side effect. Deciding what may come in is a separate job.

## access-lists: Access lists
Needs: routing-tables
CCNA: 4.6
Read from the top, stop at the first match, refuse the rest. Most mistakes are about order.

- [ ] Write a wildcard mask without a calculator
- [ ] Put a list on the right interface, in the right direction
- [ ] Insert a line in the middle without rewriting the list
- [Wildcard masks](https://www.youtube.com/watch?v=_PuyU1PJDo0) by Practical Networking | watch 15m | What they are, and how to get one from a subnet mask.
- [Access control lists](https://www.youtube.com/playlist?list=PLIFyRwBY_4bRkAk_BkWL3ea6lRvOn8AKs) by Practical Networking | watch 76m | Eight short videos: numbered, named, IPv6, and where to put them.
- [Extended ACLs lab](https://www.youtube.com/watch?v=1cuMzWBrEYs) by Jeremy's IT Lab | do 22m | Requirements in English, which you turn into rules.
- [Commonly used IP ACLs](https://www.cisco.com/c/en/us/support/docs/ip/access-lists/26448-ACLsamples.html) by Cisco | ref 13m | Examples to copy and adapt.

Drill 30m: Let the office reach one web server on port 443 only, and let the admins use SSH. Test what should work, then test what should not.

Q: What is at the end of every access list?
A: An invisible `deny any`. If you allow nothing, you have refused everything.
Q: Which wildcard mask matches 192.168.16.0/20?
A: 0.0.15.255, the subnet mask turned inside out.
Q: Where do you put a standard ACL, and why?
A: Near the destination. It sees only the source, so near the source it would block too much.

## layer-2-security: Layer 2 security
Needs: vlans, dhcp
CCNA: 4.7
Inside the building, every device believes the first answer it hears. These settings stop strangers from answering.

- [ ] Choose which ports to trust, and defend the choice
- [ ] Explain how ARP inspection uses what DHCP snooping learned
- [ ] Bring back a port that shut itself down
- [DHCP snooping](https://www.youtube.com/watch?v=qYYeg2kz1yE) by Jeremy's IT Lab | watch 28m | Day 50. The attack first, then the defence.
- [Dynamic ARP inspection](https://www.youtube.com/watch?v=HwbTKaIvL6s) by Jeremy's IT Lab | watch 33m | Day 51. It builds directly on the last one.
- [Port security](https://www.youtube.com/watch?v=sHN3jOJIido) by Jeremy's IT Lab | watch 34m | Day 49. Limits, sticky addresses and what happens on a violation.
- [Dynamic ARP inspection lab](https://www.youtube.com/watch?v=oLF2mbmYMAk) by Jeremy's IT Lab | do 21m | Both protections, in the right order.
- [IPv6 RA guard](https://datatracker.ietf.org/doc/html/rfc6105) by IETF | ref 13m | New in version 2.0 of the exam, along with storm control.

Drill 40m: Add a rogue DHCP server to your lab and watch a client believe it. Turn on snooping, trust one port, and try again.

Q: Which ports does DHCP snooping trust?
A: Only those that lead towards the real server. Server messages are dropped everywhere else.
Q: What does dynamic ARP inspection compare each message with?
A: The table of addresses, MACs and ports that DHCP snooping built.
Q: What does RA guard stop?
A: A host pretending to be an IPv6 router by sending router advertisements.

## device-access: Managing devices safely
Needs: network-lab, access-lists
CCNA: 4.1, 4.2
The management side holds the keys to the building. Log in as yourself, over SSH, from somewhere expected.

- [ ] Set up SSH with named users, and turn Telnet off
- [ ] Point a device at a TACACS+ or RADIUS server, with a way in when that server is down
- [ ] Copy new software over SCP, and check it before using it
- [SSH](https://www.youtube.com/watch?v=AvgYqI2qSD4) by Jeremy's IT Lab | watch 31m | Day 42. Console, VTY lines, and why Telnet has to go.
- [SSH lab](https://www.youtube.com/watch?v=QnHq7iCOtTc) by Jeremy's IT Lab | do 16m | The six commands, in the order that works.
- [Security fundamentals](https://www.youtube.com/watch?v=VvFuieyTTSw) by Jeremy's IT Lab | watch 39m | Day 48. AAA is the part this topic needs.
- [OpenSSH guidelines](https://infosec.mozilla.org/guidelines/openssh) by Mozilla | read 13m | The same habits on servers.
- [FTP and TFTP](https://www.youtube.com/watch?v=50hcfsoBf4Q) by Jeremy's IT Lab | watch 31m | Day 43. The exam now wants SFTP and SCP, but the upgrade steps are the same.

Drill 30m: Allow SSH only, with a named user and an access list on the VTY lines. Then try to get in from a host that should be refused.

Q: TACACS+ or RADIUS for administrators?
A: TACACS+. It encrypts the whole message and can approve each command. RADIUS is the usual choice for network users.
Q: Why keep a local user when you have an AAA server?
A: So that you can still log in when the server cannot be reached.
Q: What are the three As?
A: Authentication, who you are. Authorisation, what you may do. Accounting, what you did.

## vpns: VPNs and IPsec
Needs: nat
CCNA: 4.5
A private road across a public network. IPsec joins buildings, and WireGuard shows how small the idea can be.

- [ ] Explain what IKE does and what ESP does
- [ ] Choose between tunnel and transport mode
- [ ] Connect two machines with WireGuard
- [What is IPsec?](https://www.cloudflare.com/learning/network-layer/what-is-ipsec/) by Cloudflare | read 7m | Protocols, modes and ports on one page.
- [WireGuard quick start](https://www.wireguard.com/quickstart/) by Jason Donenfeld | do 30m | Two keys, two files, and a tunnel.
- [GRE tunnels lab](https://www.youtube.com/watch?v=_MMuU5viinM) by Jeremy's IT Lab | do 22m | The plain tunnel that IPsec often protects.
- [Unofficial WireGuard documentation](https://github.com/pirate/wireguard-docs) by Nick Sweeting | ref 41m | Every setting explained, with examples to copy.
- [The WireGuard paper](https://www.wireguard.com/papers/wireguard.pdf) by Jason Donenfeld | read 60m | Unusually readable. The design choices are the lesson.

Drill 45m: Connect your laptop and a small cloud server with WireGuard. Capture the traffic inside the tunnel and outside it.

Q: Tunnel or transport mode between two offices?
A: Tunnel mode. The whole original packet is encrypted and gets a new header.
Q: ESP or AH: which one encrypts?
A: ESP. AH only proves that nothing was changed, and is rarely used.
Q: Pings work over a VPN but large transfers hang. Why?
A: The extra headers leave less room in each packet. Lower the MTU, or clamp the TCP segment size.

## network-monitoring: SNMP, syslog and time
Needs: device-access
CCNA: 5.4, 5.6
When it breaks at night, your evidence is whatever you were already collecting, from clocks that agree.

- [ ] Read a syslog line and name its facility, severity and meaning
- [ ] Set up SNMPv3 and poll one counter
- [ ] Get every device onto the same time
- [Syslog](https://www.youtube.com/watch?v=RaQPSKQ4J5A) by Jeremy's IT Lab | watch 28m | Day 41. The message format and the eight levels.
- [SNMP](https://www.youtube.com/watch?v=HXu0Ifj0oWU) by Jeremy's IT Lab | watch 29m | Day 40. Managers, agents, polls and traps.
- [NTP](https://www.youtube.com/watch?v=qGJaJx7OfUo) by Jeremy's IT Lab | watch 43m | Day 37. It left the exam topics in version 2.0, and you still need it.
- [LibreNMS](https://docs.librenms.org/) by LibreNMS | tool 45m | Free monitoring that finds your devices by itself.
- [The syslog protocol](https://datatracker.ietf.org/doc/html/rfc5424) by IETF | ref 20m | The tables of facilities and severities.

Drill 30m: Send every lab device's logs to one place. Unplug a cable, then put the messages from both ends in order.

Q: Which syslog severity is worse, 2 or 5?
A: 2. Zero is an emergency and 7 is debugging.
Q: Polling or traps: what is the difference?
A: Polling asks on a schedule. A trap is sent by the device when something happens, and it can get lost.
Q: Why use SNMPv3?
A: Earlier versions send their password, the community string, in plain text.

## ansible-networks: Automation with Ansible
Needs: device-access
CCNA: 5.3, 5.5
The same change on forty switches is not forty times the work. It can still be forty times the damage, so learn to check first.

- [ ] Run one command on every device and collect the answers
- [ ] Compare device, controller, cloud and code-based management
- [ ] Preview a change before making it
- [Your first command and playbook](https://docs.ansible.com/projects/ansible/latest/network/getting_started/first_playbook.html) by Ansible | do 30m | Written for network devices, and short.
- [Ansible, Puppet and Chef](https://www.youtube.com/watch?v=Kog9gHTjALI) by Jeremy's IT Lab | watch 22m | Day 63. Why Ansible suits network gear better.
- [Software-defined networking](https://www.youtube.com/watch?v=7HhWCeXDTpA) by Jeremy's IT Lab | watch 28m | Day 62. What a controller takes over from the devices.
- [Run commands on IOS](https://docs.ansible.com/projects/ansible/latest/collections/cisco/ios/ios_command_module.html) by Ansible | ref 7m | The module the exam has in mind. The examples are at the bottom.

Drill 45m: In a Cisco Modeling Labs or Containerlab network, collect the software version from every device with a playbook. Load the answers into DuckDB.

Q: What does idempotent mean for a playbook?
A: Running it twice leaves the same result as running it once.
Q: Northbound and southbound: what do they mean on a controller?
A: Northbound faces your applications. Southbound faces the devices.
Q: What do you have to install on a switch to use Ansible?
A: Nothing. It connects over SSH or an API.

## network-ai: AI in network operations
Needs: network-monitoring
CCNA: 5.1, 5.2
Given its own place in version 2.0 of the exam. The model suggests, and the network still has to agree.

- [ ] Say what an agent may read, what it may propose, and who approves
- [ ] Write a prompt with instructions, a persona, an output format and data limits
- [ ] Check an AI's diagnosis against the device before acting on it
- [What is agentic NetOps?](https://netboxlabs.com/docs/learn/concepts/agentic-netops/) by NetBox Labs | read 3m | A clear definition, from a company that sells it.
- [AI and machine learning](https://www.youtube.com/watch?v=Fn_kAv35W5A) by Jeremy's IT Lab | watch 42m | Day 59. Made for version 1.1, and still the ideas you need.
- [What has to be in place first](https://netboxlabs.com/docs/learn/concepts/agentic-netops-readiness/) by NetBox Labs | read 3m | Good questions to ask before trusting one with your network.
- [NetBox MCP server](https://github.com/netboxlabs/netbox-mcp-server) by NetBox Labs | do 45m | Lets a model read your network's records, and only read them.
- [CCNA v2.0 exam topics](https://learningcontent.cisco.com/documents/marketing/exam-topics/200-301_CCNA_v2.0_Exam_Topics_PDF.pdf) by Cisco | ref 5m | Section 5 says exactly what is expected.

Drill 30m: Give a model the output of three `show` commands from a broken lab, with the secrets removed. Ask for causes, evidence, and a test for each. Then mark its work.

Q: What must you remove before sending a configuration to a public AI service?
A: Passwords, keys and community strings, and anything else your data rules cover, such as addresses and names.
Q: Which parts of a prompt does the CCNA name?
A: Data classification, output format, persona and instructions.
Q: Why start an agent with read-only access?
A: It can be confident and wrong. A person approves the changes until it has earned more.
