# switching: Switching and wireless
Path: Network path
Line: Everything up to the first router. This tree and the next cover the whole CCNA, so test out of what you still know and slow down where you hesitate.

## networking: How networks fit together
Needs: http
TCP, DNS, subnets and ports. The layer where "it works on my machine" goes to die.

- [ ] Split a /24 into four subnets in your head
- [ ] Capture a TLS handshake and point at each step
- [ ] Work out whether a failure is DNS, routing, firewall or app
- [Packet traveling](https://www.practicalnetworking.net/series/packet-traveling/packet-traveling/) by Ed Harmoush | read 11m | One packet, from one host to another, with nothing skipped. The best refresher there is.
- [How data moves through the internet](https://www.youtube.com/watch?v=YJGGYKAV4pA) by Practical Networking | watch 27m | The same journey, drawn as it happens.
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

## network-lab: A lab of your own
Needs: networking
CCNA: 1.2
You can read about this for a month and still freeze at a prompt. Set up somewhere safe to break things first.

- [ ] Build two switches and a router, and ping across them
- [ ] Explain what a hypervisor, a virtual machine and a container each do
- [ ] Save a lab, break it, and get back to where you were
- [Packet Tracer](https://www.netacad.com/cisco-packet-tracer) by Cisco | do 40m | Free with an account. It is a simulation and some commands are missing, but it is enough for most of the CCNA.
- [Intro to the CLI](https://www.youtube.com/watch?v=IYbtai7Nu2g) by Jeremy's IT Lab | watch 31m | Day 4 of his free CCNA course: modes, passwords, and saving your work.
- [Virtualisation and cloud](https://www.youtube.com/watch?v=_S3greGajJA) by Jeremy's IT Lab | watch 39m | Hypervisors and virtual machines, which the exam asks about.
- [Containers](https://www.youtube.com/watch?v=K731pAS22Aw) by Jeremy's IT Lab | watch 14m | Quick, if you already use Docker.
- [Cisco Modeling Labs Free](https://developer.cisco.com/docs/modeling-labs/cml-free/) by Cisco | tool 60m | Real IOS, up to five network devices at a time. Move here when Packet Tracer says no.
- [Containerlab quick start](https://containerlab.dev/quickstart/) by Containerlab | do 45m | A whole network from one YAML file. You will want it once you are past the CCNA.

Drill 40m: Build two computers, two switches and a router. Save it as the starting point for every other lab on this path.

Q: Type 1 or type 2 hypervisor: what is the difference?
A: Type 1 runs directly on the hardware. Type 2 runs as a program on an ordinary operating system.
Q: What does a container share that a virtual machine does not?
A: The host's kernel. That makes it small and quick to start.
Q: Which command keeps your configuration after a reboot?
A: `copy running-config startup-config`

## cabling: Cables, optics and interface errors
Needs: networking
CCNA: 1.1
The first question in most outages is whether the cable works. The counters already know.

- [ ] Say what each error counter in `show interfaces` suggests
- [ ] Choose copper, multimode or single-mode for a given distance
- [ ] Spot a duplex mismatch from its symptoms
- [Switch interfaces](https://www.youtube.com/watch?v=cCqluocfQe0) by Jeremy's IT Lab | watch 32m | Speed, duplex and the error counters, one by one.
- [Interfaces and cables](https://www.youtube.com/watch?v=ieTH5lVhNaY) by Jeremy's IT Lab | watch 36m | Copper, fibre, pin-outs and distances.
- [Understanding Ethernet wiring](https://www.practicalnetworking.net/stand-alone/ethernet-wiring/) by Ed Harmoush | read 45m | What the eight wires do, and why crossover cables existed.
- [FOA guide to fiber optics](https://www.thefoa.org/tech/ref/contents.html) by The Fiber Optic Association | ref 30m | Free and thorough. Look here for connectors, testing and loss budgets.

Drill 30m: Run `netstat -i` on your computer, or `show interfaces` on a switch. Explain every counter that is not zero.

Q: CRC errors are climbing on one port. What do you suspect first?
A: The physical layer: a bad cable, a dirty connector, interference, or a duplex mismatch.
Q: What do you see on each side of a duplex mismatch?
A: Late collisions on the half-duplex side, and CRC errors on the full-duplex side.
Q: How far does Ethernet run on copper, and what comes after that?
A: 100 metres. Then multimode fibre for hundreds of metres, and single-mode for kilometres.

## ethernet-switching: Ethernet and switching
Needs: networking
CCNA: 2.4
A switch learns by watching. Once you can predict its table, most of layer 2 stops being mysterious.

- [ ] Predict what a switch does with a frame, from its MAC table
- [ ] Say which addresses change at each hop, and which do not
- [ ] Explain when a host uses ARP, and whose address it asks for
- [Everything switches do](https://www.youtube.com/watch?v=AhOU2eOpmX0) by Practical Networking | watch 12m | Learn, flood, forward and filter.
- [ARP in 5 minutes](https://www.practicalnetworking.net/series/arp/arp-in-5-minutes/) by Ed Harmoush | read 2m | How an IP address finds its MAC address.
- [Ethernet LAN switching, part 1](https://www.youtube.com/watch?v=u2n762WG0Vo) by Jeremy's IT Lab | watch 38m | The full lesson, with the frame taken apart.
- [Ethernet LAN switching, part 2](https://www.youtube.com/watch?v=5q1pqdmdPjo) by Jeremy's IT Lab | watch 34m | Ping, ARP and the MAC table on real commands.

Drill 25m: Clear the MAC table on a lab switch. Before each ping, write down which ports will see the frame, then check.

Q: What does a switch do with a frame for a MAC address it has not learned?
A: Sends it out of every other port in the same VLAN. That is flooding.
Q: Which addresses change as a packet crosses a router?
A: The MAC addresses. The IP addresses stay the same, unless NAT changes them.
Q: Your host wants to reach 8.8.8.8. Whose MAC address does it ask for?
A: The default gateway's, because the destination is on another network.

## subnetting: Subnetting
Needs: networking
CCNA: 1.3
The CCNA skill that fades fastest and comes back quickest. Ten minutes a day for a week is enough.

- [ ] Find the network, the broadcast and the usable range in under thirty seconds
- [ ] Split a block for sites of different sizes, with no overlaps
- [ ] Summarise four routes into one
- [Subnetting mastery](https://www.youtube.com/playlist?list=PLIFyRwBY_4bQUE4IB5c4VPRyDoLgOdExE) by Practical Networking | watch 48m | The first seven videos teach one small table that answers every question.
- [Practise subnetting](https://subnetipv4.com/) by Practical Networking | do 20m | Endless questions, each with the answer worked out.
- [Variable-length subnet masks](https://www.youtube.com/watch?v=z-JqCedc9EI) by Jeremy's IT Lab | watch 24m | Day 15. Sites of different sizes from one block.
- [cidr.xyz](https://cidr.xyz/) by cidr.xyz | tool 5m | Drag the bits and watch the range change.

Drill 20m: Take 10.20.0.0/22. Fit in sites of 400, 100, 50 and 2 hosts, largest first, and write down what is left over.

Q: What is the usable range of the network that 172.16.45.130/27 is in?
A: 172.16.45.129 to .158. The network is .128 and the broadcast is .159.
Q: What is the smallest subnet that holds 500 hosts?
A: A /23, with 510 usable addresses.
Q: Which three IPv4 ranges are private?
A: 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16.

## ipv6: IPv6
Needs: subnetting
CCNA: 1.4
It is not just a longer IPv4. There is no broadcast and no ARP, and every interface has several addresses at once.

- [ ] Shorten and expand an address without checking
- [ ] Tell global, unique local and link-local addresses apart at a glance
- [ ] Explain how a host gets an address with no DHCP server
- [IPv6, part 1](https://www.youtube.com/watch?v=ZNuXyOXae5U) by Jeremy's IT Lab | watch 39m | Why it exists, and how to write it.
- [IPv6, part 2](https://www.youtube.com/watch?v=BrTMMOXFhDU) by Jeremy's IT Lab | watch 40m | Address types and EUI-64.
- [IPv6 certification](https://ipv6.he.net/certification/) by Hurricane Electric | do 90m | Free levels that test things you have really set up, such as a site people can reach over IPv6.
- [Test your IPv6](https://test-ipv6.com/) by Jason Fesler | tool 5m | Whether your own connection has it, and how well it works.
- [RFC 4291](https://datatracker.ietf.org/doc/html/rfc4291) by IETF | ref 29m | The addressing rules themselves. Short for an RFC.

Drill 30m: Find every IPv6 address on your own machine and name each type. Then capture one neighbour discovery exchange in Wireshark.

Q: How does the MAC address 10:34:56:78:9a:bc become a modified EUI-64 interface ID?
A: Put `ff:fe` in the middle and flip the seventh bit: `1234:56ff:fe78:9abc`.
Q: What replaces ARP in IPv6?
A: Neighbour discovery, which uses ICMPv6 and multicast.
Q: What does an IPv6 host usually have as its default gateway?
A: The router's link-local address, learned from a router advertisement.

## vlans: VLANs and trunks
Needs: ethernet-switching, subnetting
CCNA: 2.1, 2.2
One switch, many networks. Sooner or later every office problem involves a trunk.

- [ ] Carry three VLANs between two switches, and prove it with `show interfaces trunk`
- [ ] Route between VLANs with switch virtual interfaces
- [ ] Set up one port for a phone with a computer behind it
- [Virtual local area networks](https://www.practicalnetworking.net/stand-alone/vlans/) by Ed Harmoush | read 35m | Access ports, trunks, tags and the native VLAN, with the clearest pictures.
- [VLANs lab: layer 3 switching](https://www.youtube.com/watch?v=MQcCr3QW1vE) by Jeremy's IT Lab | do 25m | Day 18. The file for Packet Tracer is linked under the video.
- [VLANs, part 3](https://www.youtube.com/watch?v=OkPB028l2eE) by Jeremy's IT Lab | watch 33m | The lesson behind that lab: virtual interfaces and routed ports.
- [Voice VLANs lab](https://www.youtube.com/watch?v=kGX76QNIjsE) by Jeremy's IT Lab | do 20m | Day 46. A phone and a computer on one cable.

Drill 45m: Two switches, three VLANs, one trunk, routed by virtual interfaces. Then take one VLAN off the trunk, and work out what will break before you test it.

Q: What is the native VLAN?
A: The one whose frames cross a trunk without a tag. Both ends must agree on it.
Q: A switch virtual interface stays down. Name three things to check.
A: The VLAN exists, at least one port in it is up, and the interface is not shut down.
Q: Access port or trunk: what is the difference?
A: An access port carries one VLAN, without tags. A trunk carries many, and tags them.

## spanning-tree: Spanning tree
Needs: vlans
CCNA: 2.5
Spare links make a loop, and a loop takes a network down in seconds. This is what prevents it.

- [ ] Work out the root bridge and every port role on paper
- [ ] Put the root where you want it, and keep it there
- [ ] Say which guard belongs on which port
- [Rapid spanning tree](https://www.youtube.com/watch?v=EpazNsLlPps) by Jeremy's IT Lab | watch 43m | Day 22. The version in use today: roles, states and quick recovery.
- [Understand rapid spanning tree](https://www.cisco.com/c/en/us/support/docs/lan-switching/spanning-tree-protocol/24062-146.html) by Cisco | read 20m | How two switches agree on a port in a moment instead of thirty seconds.
- [Spanning tree, part 1](https://www.youtube.com/watch?v=j-bK-EFt9cY) by Jeremy's IT Lab | watch 39m | Day 20. Start here if the election itself has faded.
- [Root guard](https://www.youtube.com/watch?v=2XE_PgkvSic) by Jeremy's IT Lab | watch 20m | Keeps somebody else's switch from taking over.
- [Loop guard](https://www.youtube.com/watch?v=uJ5_Klha0ig) by Jeremy's IT Lab | watch 19m | For the link that fails in one direction only.
- [Rapid spanning tree lab](https://www.youtube.com/watch?v=YG7r4XHy2JU) by Jeremy's IT Lab | do 20m | Predict the roles, then check them.

Drill 40m: Three switches in a triangle. Predict the blocked port and check it, then pull a link and time the recovery.

Q: How is the root bridge chosen?
A: The lowest bridge ID wins: priority first, then MAC address.
Q: Which guard goes on a port for a desk, and what does it do?
A: BPDU guard, along with PortFast. It shuts the port down if a switch appears there.
Q: What are the three port states in rapid spanning tree?
A: Discarding, learning and forwarding.

## link-aggregation: EtherChannel
Needs: vlans, spanning-tree
CCNA: 2.1, 2.2
Several cables that behave as one. Spanning tree sees a single link, so none of them sits idle.

- [ ] Bundle two links with LACP, at layer 2 and at layer 3
- [ ] Find the one setting that stops a bundle from forming
- [ ] Explain why two 1 Gb links do not make one 2 Gb download
- [EtherChannel](https://www.youtube.com/watch?v=xuo69Joy_Nc) by Jeremy's IT Lab | watch 42m | Day 23. Modes, load balancing and both layers.
- [EtherChannel lab](https://www.youtube.com/watch?v=8gKF2fMMjA8) by Jeremy's IT Lab | do 25m | Build it in Packet Tracer along with him.
- [EtherChannel load balancing](https://www.cisco.com/c/en/us/support/docs/lan-switching/etherchannel/12023-4.html) by Cisco | ref 14m | How each switch picks a link.
- [Linux bonding](https://docs.kernel.org/networking/bonding.html) by The Linux kernel | ref 20m | The server's end of the bundle. Mode 4 is LACP.

Drill 30m: Bundle two links with LACP. Then change the allowed VLANs on one member only, and read what the switch says about it.

Q: Which pairs of LACP modes form a bundle?
A: Active with active, or active with passive. Two passive ends both wait for ever.
Q: Why does one file copy use only one of the links?
A: A hash of the addresses picks the link, so one flow always takes the same one.
Q: Which settings must match on every member port?
A: Speed, duplex, and the VLAN settings: mode, allowed VLANs and native VLAN.

## wireless: Wi-Fi
Needs: ethernet-switching
CCNA: 1.5, 2.2
Radio is a cable that everyone shares and nobody can see. Most complaints come down to channels, signal or roaming.

- [ ] Plan channels for a floor with six access points
- [ ] Read signal and noise figures, and say if they are good enough
- [ ] Choose security for an office network and for a guest network
- [Wireless fundamentals](https://www.youtube.com/watch?v=zuYiktLqNYQ) by Jeremy's IT Lab | watch 36m | Day 55. Radio, bands, channels and interference.
- [Why channels 1, 6 and 11?](https://www.oscium.com/training/why-channels-1-6-11/) by Oscium | read 4m | One picture that settles it. They sell analysers.
- [Wireless security](https://www.youtube.com/watch?v=wHXKo9So5y8) by Jeremy's IT Lab | watch 34m | Day 57. From WEP to WPA3.
- [Wireless architectures](https://www.youtube.com/watch?v=uX1h0F6wpBY) by Jeremy's IT Lab | watch 38m | Day 56. Standalone access points, controllers and cloud management.
- [Understanding Wi-Fi](https://www.wiisfi.com/) by wiisfi.com | ref 60m | Enormous and precise. For when you want to know what your router can really do.

Drill 30m: Walk around your home with a Wi-Fi analyser. Note the signal in each room, and which channels your neighbours use.

Q: Which 2.4 GHz channels do you use, and why?
A: 1, 6 and 11. A channel is about 20 MHz wide but they are only 5 MHz apart, so the others overlap.
Q: Is −65 dBm stronger or weaker than −80 dBm?
A: Stronger, by 15 dB. That is about thirty times the power.
Q: What does WPA3 fix in WPA2's shared passwords?
A: A captured handshake can no longer be used to guess the password offline.

## network-troubleshooting: Finding the fault
Needs: vlans, ipv6
CCNA: 1.6, 2.3, 2.4
Method beats memory. Change one thing at a time, and believe the counters before the story.

- [ ] Follow a fault from the host to the first hop that is broken
- [ ] Check a network diagram against CDP and LLDP
- [ ] Read a traceroute without blaming the wrong router
- [Troubleshooting with traceroute](https://storage.googleapis.com/site-media-prod/meetings/NANOG80/2259/20201020_Steenbergen_Troubleshooting_With_Traceroute_v1.pdf) by Richard Steenbergen | read 20m | The classic guide, updated in 2020. It will stop you from sending bad complaints.
- [The life of a packet](https://www.youtube.com/watch?v=4YrYV2io3as) by Jeremy's IT Lab | watch 20m | Day 12. Know the healthy version by heart, and the fault stands out.
- [CDP and LLDP](https://www.youtube.com/watch?v=_hnMZBzXRRk) by Jeremy's IT Lab | watch 39m | Day 36. How to find out what is really plugged in where.
- [Traceroute is safe and effective to use](https://blog.apnic.net/2025/02/11/psa-traceroute-safe-and-effective-to-use/) by Brandon Hitzel | read 20m | How each system's version differs, with many examples.
- [Networking! ACK!](https://jvns.ca/networking-zine.pdf) by Julia Evans | read 20m | A free zine. The whole subject on a few cheerful pages.

Drill 45m: Have a friend, or a script, break your lab in one place. Write down each test and what it rules out, until one cause is left.

Q: One router in the middle of a traceroute is slow, but the hops after it are fast. Is it broken?
A: No. Answering probes is low-priority work for a router. The traffic it forwards is not affected.
Q: What can you choose in an extended ping?
A: The source address, the size and the count, among others. The source tests the way back as well.
Q: A laptop has the address 169.254.10.7. What happened?
A: It asked for an address by DHCP, got no answer, and gave itself one.
