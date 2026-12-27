# hardware: Hardware
Path: Electrical path
Line: From a schematic to a board you can hold. The second version always works better, so make the first one soon.

## schematics: Schematics and datasheets
Needs: electronics
A schematic is written for people. A datasheet is a contract, and the important terms are in the footnotes.

- [ ] Find the five numbers that matter in a datasheet in five minutes
- [ ] Draw a schematic that a stranger can follow
- [ ] Tell absolute maximum from recommended conditions, and respect both
- [Designing Electronics that Work](https://designingelectronics.com/) by Hunter Scott | book 180m paid | The practical book that courses skip: choosing parts, reviewing, ordering, testing. The site has a sample chapter.
- [How to read a schematic](https://learn.sparkfun.com/tutorials/how-to-read-a-schematic/all) by SparkFun | read 13m | A quick refresher on the symbols.

Drill 40m: Take the datasheet of a regulator you have used. Find its maximum input, dropout, thermal resistance and the capacitor it insists on. Then find one surprise.

Q: What does "absolute maximum" mean?
A: Beyond this it may be damaged. It is not a condition to run at.
Q: "Typical" or "maximum": which do you design with?
A: The worst case, minimum or maximum. Typical is a hope.
Q: What makes a schematic easy to read?
A: Signals flow left to right, power sits at the top and ground at the bottom, and every net has a sensible name.

## board-power: Powering a board
Needs: schematics, dc-dc
Most dead boards have a power problem. Budget it, sequence it, and keep a small store of charge next to every chip.

- [ ] Write a power budget for each rail
- [ ] Choose between a linear regulator and a switcher
- [ ] Place decoupling capacitors, and say what each size is for
- [Designing Electronics that Work](https://designingelectronics.com/) by Hunter Scott | read 60m paid | The sections on power and on decoupling.
- [Circuit board decoupling](https://learnemc.com/decoupling) by LearnEMC | read 15m | Corrects a good deal of folklore, with and without a power plane.

Drill 40m: Write the power tree of a small board: battery, 3.3 V and 1.8 V. Give each rail its current, its regulator, its heat and its order of starting.

Q: What is a decoupling capacitor for?
A: It supplies sudden current locally, because the inductance back to the regulator is too high.
Q: How much heat does a linear regulator make?
A: The voltage it drops times the current through it.
Q: Why do small ceramic capacitors disappoint at their rated voltage?
A: Their capacitance falls with applied DC voltage, often by half or more.

## pcb-design: PCB design
Needs: schematics
Placement is most of the job. Do it well and the routing nearly does itself.

- [ ] Take a small board from schematic to manufacturing files
- [ ] Keep an unbroken ground plane under every fast signal
- [ ] Set design rules from your manufacturer's limits
- [Getting started in KiCad 10](https://docs.kicad.org/10.0/en/getting_started_in_kicad/getting_started_in_kicad.html) by KiCad | do 120m | The official walk-through, and it is very good. Do it exactly once.
- [How to achieve proper grounding](https://www.youtube.com/watch?v=ySuUZEjARPY) by Rick Hartley, Altium | watch 140m | The talk that changes how people lay out boards. Energy travels in the space between copper.
- [STM32 board in KiCad, start to finish](https://www.youtube.com/watch?v=aVUqaB0IMh4) by Phil's Lab | watch 100m | A complete design explained as he goes. An older KiCad, the same thinking.

Drill 120m: Design a 40 mm board with a USB-C connector, a regulator and two LEDs. Get it through the design rule check, then order it.

Q: Why not split the ground plane between analog and digital?
A: Return currents cross the gap by the long way round, which makes noise. Separate the parts instead, over one solid plane.
Q: What is a stack-up?
A: The order and thickness of a board's layers, which sets impedance and where return currents flow.
Q: What do you place first?
A: Connectors and anything fixed by the case, then the power supply and the fastest parts.

## signal-integrity: Signal integrity
Needs: pcb-design, electromagnetics
It is the edge that matters, not the clock. A slow bus with a fast driver can still ring.

- [ ] Decide whether a trace needs a controlled impedance
- [ ] Fix ringing with one resistor in the right place
- [ ] Route a differential pair, and know what matters about it
- [High-speed layout guidelines](https://www.ti.com/lit/an/scaa082a/scaa082a.pdf) by Texas Instruments | read 40m | Short, practical and illustrated.
- [How to achieve proper grounding](https://www.youtube.com/watch?v=ySuUZEjARPY) by Rick Hartley, Altium | watch 140m | Watch the first hour again, now thinking about fields.

Drill 40m: Simulate a 1 ns edge down 15 cm of 50-ohm line into an open end. Add a series resistor at the driver and find the value that stops the ringing.

Q: What causes a reflection?
A: A change in impedance along the line.
Q: How does series termination work?
A: The driver plus the resistor match the line, so the wave that bounces off the far end is absorbed when it gets back.
Q: How fast does a signal travel on a board?
A: About 15 cm in a nanosecond, which is half the speed of light.

## soldering: Soldering and rework
Needs: electronics
An hour of practice on scrap saves a week of doubt about whether it is the design or the joint.

- [ ] Solder a surface-mount chip with 0.5 mm pins
- [ ] Remove a part without lifting the pads
- [ ] Tell a good joint from a cold one by eye
- [Guide to excellent soldering](https://learn.adafruit.com/adafruit-guide-excellent-soldering) by Adafruit | do 45m | Clear photos of good joints and bad ones.

Drill 60m: Buy a practice kit. Solder 20 passives and one chip, remove the chip, clean the pads and put it back.

Q: What does flux do?
A: It removes oxide, so solder wets the metal. More flux solves most problems.
Q: What does a cold joint look like?
A: Dull, lumpy, and sitting on the metal instead of flowing into it.
Q: What do you heat, the solder or the joint?
A: The joint. Then let the joint melt the solder.

## board-bring-up: Board bring-up
Needs: board-power, measurement
New boards fail in ordinary ways. Go slowly, one rail at a time, and write everything down.

- [ ] Check for shorts before applying any power
- [ ] Bring up a board with a current limit and a plan
- [ ] Decide whether a fault is design, assembly or firmware
- [Board bring-up](https://circuitcellar.com/resources/quickbits/board-bring-up/) by Circuit Cellar | read 10m | The process in brief, from engineers.
- [Designing Electronics that Work](https://designingelectronics.com/) by Hunter Scott | read 40m paid | The chapters on testing and debugging.

Drill 45m: Write a bring-up sheet for a board you own: resistance of each rail, expected voltage and current, and the order of tests. Then run it.

Q: What do you measure before first power?
A: Resistance from each power rail to ground.
Q: Why use a bench supply with a current limit, and not USB?
A: It protects the board from a short, and shows you how much current is flowing.
Q: Two identical boards, and one fails. What do you suspect?
A: Assembly. If both fail in the same way, suspect the design.

## emc: EMC and compliance
Needs: signal-integrity, power-emi
You cannot sell it until it passes. Designing for the test costs little, and fixing it afterwards costs a new board.

- [ ] Say which tests your product would face
- [ ] Run a cheap pre-scan at your desk
- [ ] Name the usual antenna: the cable
- [Introduction to EMC](https://learnemc.com/introduction-to-emc) by LearnEMC | read 15m | The vocabulary: sources, victims and the path between them.
- [Identifying current paths](https://learnemc.com/identifying-current-paths) by LearnEMC | read 15m | The one skill behind all the rest. Then follow their list of free articles.
- [Designing Electronics that Work](https://designingelectronics.com/) by Hunter Scott | read 30m paid | The section on certification, in practical terms.

Drill 40m: Make a small loop probe from coax. Sweep it over a running board with a scope or a cheap software radio, and find the loudest spot.

Q: What usually radiates from a small product?
A: Its cables, driven by common-mode current from the board.
Q: Intentional or unintentional radiator?
A: Intentional ones transmit on purpose, such as Wi-Fi, and face stricter rules. A certified radio module saves a great deal of work.
Q: What is the cheapest time to fix EMC?
A: During layout.

## manufacturing: Designing for manufacture
Needs: pcb-design
One board is a project. A thousand is a different problem: parts run out, machines have limits, and every unit has to be tested.

- [ ] Produce files that a factory accepts without questions
- [ ] Find a second source for the riskiest part
- [ ] Design the test before the board
- [Build Better Handbook](https://instrumental.com/build-better-handbook) by Instrumental | read 90m | How hardware companies go from prototype to production, stage by stage. Free.
- [PCB capabilities](https://jlcpcb.com/capabilities/pcb-capabilities) by JLCPCB | ref 12m | A real factory's limits. Put them in your design rules before you start.
- [bunnie's blog](https://www.bunniestudios.com/) by Andrew Huang | ref 45m | Stories from factory floors by someone who has shipped a lot. Read the ones on manufacturing.

Drill 45m: Take your board and price it at 10, 100 and 1,000. Find the part that dominates, and the part most likely to go out of stock.

Q: What are EVT, DVT and PVT?
A: Three builds that ask: does it work, does the design meet its requirements, and can the line make it at speed.
Q: What is a test point for?
A: It lets a fixture touch a net, so every board can be checked in seconds.
Q: What is a fiducial?
A: A bare copper mark that lets the assembly machine line itself up.

## fpga: FPGAs
Needs: digital-logic
You describe hardware, and everything happens at once. That is the hard part, and also the point.

- [ ] Blink an LED from a clock divider you wrote
- [ ] Simulate before you synthesise, every time
- [ ] Close timing on a design that first failed
- [Nandland](https://nandland.com/) by Russell Merrick | course 180m | Friendly first steps in Verilog and VHDL.
- [Introduction to FPGA](https://www.youtube.com/playlist?list=PLEBQazB0HUyT1WmMONxRZn9NmQ_9CIKhb) by Shawn Hymel, DigiKey | watch 150m | A cheap board and open-source tools, from nothing to a soft processor.
- [Verilog tutorial](https://zipcpu.com/tutorial/) by Dan Gisselquist | course 240m | Teaches formal checking from the very first lesson. A better habit than most professionals have.
- [fpga4fun](https://www.fpga4fun.com/) by Jean P. Nicolle | ref 45m | Small projects: a serial port, a music box, a video signal.

Drill 90m: Write a serial transmitter in Verilog. Simulate it, then read its output on a real terminal.

Q: How is Verilog unlike a program?
A: Every block runs at the same time. The order in the file mostly does not matter.
Q: What does "failing timing" mean?
A: Some path is too slow for the clock. Add a register in the middle, or slow the clock.
Q: FPGA or microcontroller?
A: An FPGA for exact timing and many parallel streams. A microcontroller for nearly everything else.

## daq: Data acquisition
Needs: electronics
Where physical signals become rows in a table. Sample too slowly and you will record something that never happened.

- [ ] Choose a sample rate and defend it
- [ ] Explain aliasing with a picture
- [ ] Log a sensor with timestamps you can trust
- [The Scientist and Engineer's Guide to DSP](https://www.dspguide.com/) by Steven Smith | book 240m | Free. Read chapters 2 and 3 for noise, sampling and converters.
- [Sensor fundamentals](https://www.ni.com/en/shop/data-acquisition/sensor-fundamentals.html) by NI | read 30m | What each sensor type really measures.
- [Data acquisition systems](https://www.ni.com/en/shop/data-acquisition.html) by NI | read 20m | The parts of a system, by the people who sell them.

Drill 60m: Sample a 50 Hz sine at 60, 100 and 500 Hz in Python. Plot all three and explain what you see at 60.

Q: What does the Nyquist rule require?
A: Sampling at more than twice the highest frequency in the signal.
Q: Why put a filter before the converter?
A: Frequencies above half the sample rate fold back as false signals, and cannot be removed later.
Q: What does 12-bit resolution mean over 0 to 5 V?
A: 4,096 steps, about 1.2 mV each.

## cad: CAD
Design a thing, then hold it. Fusion is free for personal use, and one finished part teaches more than ten tutorials.

- [ ] Fully constrain a sketch
- [ ] Change one dimension and have the model update cleanly
- [ ] Print or cut a part that fits something you own
- [Learn Fusion 360 in 30 days](https://www.youtube.com/playlist?list=PLrZ2zKOtC_-C4rWfapgngoe9o2-ng8ZBr) by Kevin Kennedy | course 600m | One project a day. Skip ahead whenever you like.

Drill 90m: Model a bracket or a case for something on your desk. Measure with calipers, print it, and write down what you would change.

Q: What does "fully constrained" mean?
A: No part of the sketch can move, because sizes and relations fix it.
Q: What is parametric modelling?
A: Dimensions are values you can change, and the shape is rebuilt from them.
Q: Why add clearance between printed parts?
A: Printers are not exact. Around 0.2 mm lets parts fit.
