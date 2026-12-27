# power: Power engineering
Path: Electrical path
Line: From the socket back to the power station. Do these on paper and in software. Mains and anything above it is for licensed people and proper procedures.

## electric-grid: The electric grid
Supply must match demand every second, across a continent. Solar, batteries and data centres are now testing that.

- [ ] Explain what holds the grid at 60 Hz
- [ ] Trace power from a plant to a socket, with the voltages
- [ ] Run a small feeder in OpenDSS and add solar to it
- [Electrical Grid playlist](https://www.youtube.com/playlist?list=PLTZM4MrZKfW-ftqKGSbO-DwDiOGqNmq53) by Practical Engineering | watch 180m | Demonstrations and models. The most enjoyable start.
- [Electricity industry primer](https://www.energy.gov/sites/prod/files/2015/12/f28/united-states-electricity-industry-primer.pdf) by US Department of Energy | read 60m | Who does what. From 2015, so the mix has changed since.
- [Introduction to OpenDSS](https://opendss.epri.com/) by EPRI | ref 40m | The free simulator utilities use.
- [OpenDSSDirect.py: getting started](https://dss-extensions.org/OpenDSSDirect.py/notebooks/GettingStarted.html) by DSS Extensions | do 60m | Drive it from Python on any system.
- [DER hosting capacity tutorial](https://github.com/Team-Nando/Tutorial-DERHostingCapacity-1-AdvancedTools_LV) by Team Nando | do 180m | Notebooks on how much solar a neighbourhood can take.

Drill 60m: Run a sample feeder in OpenDSSDirect. Add solar until a voltage limit breaks, and note where it broke first.

Q: What happens to frequency when demand exceeds supply?
A: It falls, because spinning generators slow down.
Q: Why send power at high voltage?
A: Less current for the same power, so far less is lost as heat.
Q: What is hosting capacity?
A: How much new generation a line can take before something goes out of limits.

## three-phase: Three-phase power
Needs: ac-circuits
Three wires, constant power, and self-starting motors. Once line and phase stop confusing you, power engineering opens up.

- [ ] Convert between line and phase values for star and delta
- [ ] Calculate current from kilowatts, voltage and power factor in your head
- [ ] Work a small network in per-unit
- [Introduction to Electric Power Systems](https://ocw.mit.edu/courses/6-061-introduction-to-electric-power-systems-spring-2011/) by James Kirtley, MIT | course 300m | Notes polished over thirty years, with problems and solutions. The backbone of this tree.
- [CUSP Academy](https://cusp.academy/) by University of Minnesota | course 240m | Teaching materials shared between universities, started by Ned Mohan's group.
- [Electric Power Systems](https://www.coursera.org/learn/electric-power-systems/) by University at Buffalo | course 480m paid | A gentler tour if you want video. Check for a free preview.

Drill 40m: Work out the full-load current of a 1,500 kVA, 480 V transformer. Then do a two-transformer network in per-unit on a 10 MVA base.

Q: What is the formula for three-phase real power?
A: √3 × line voltage × line current × power factor.
Q: Why use per-unit?
A: Transformers disappear from the arithmetic, and healthy values sit near 1, so mistakes stand out.
Q: Why is three-phase power smooth?
A: The three pulsing powers add up to a constant, so motors get steady torque.

## transformers: Transformers
Needs: three-phase, electromagnetics
The quiet machine that makes the grid possible. One number on its nameplate, the impedance, decides how bad a fault can be.

- [ ] Read every number on a transformer nameplate
- [ ] Estimate fault current from percent impedance
- [ ] Say why delta-star is so common, and what it does to zero sequence
- [Electric Machines](https://ocw.mit.edu/courses/6-685-electric-machines-fall-2013/) by James Kirtley, MIT | course 240m | Graduate level. Start with the chapters on magnetic circuits and transformers.
- [Lessons in Electric Circuits](https://www.ibiblio.org/kuphaldt/electricCircuits/) by Tony Kuphaldt | read 90m | Volume II, chapter 9. The gentle version, with practical notes.

Drill 40m: Find a pad-mounted transformer on your street and read the plate from the pavement. Estimate the fault current at its terminals.

Q: A transformer has 5% impedance. Roughly what is the worst fault current at its secondary?
A: About twenty times its rated current, if the supply behind it is strong.
Q: Why does a transformer hum?
A: The core stretches slightly with the magnetic field, twice each cycle, so at 120 Hz on a 60 Hz grid.
Q: What happens if you feed a transformer DC?
A: The core saturates, the current rises until only the winding resistance limits it, and it overheats.

## machines: Motors and generators
Needs: transformers
Motors use around half of the world's electricity. Every one is the same story: two magnetic fields trying to line up.

- [ ] Explain slip, and why an induction motor needs it
- [ ] Say what sets a synchronous generator's speed, voltage and power
- [ ] Choose a starting method for a large motor
- [Electric Machines](https://ocw.mit.edu/courses/6-685-electric-machines-fall-2013/) by James Kirtley, MIT | course 300m | Carry on into the chapters on synchronous and induction machines.
- [Motors and motor control circuits](https://www.coursera.org/learn/motors-circuits-design) by University of Colorado Boulder | course 600m paid | Practical, with sizing exercises. Check for a free preview.

Drill 40m: A four-pole motor on 60 Hz turns at 1,750 rpm. Work out its synchronous speed, slip and rotor frequency. Then say what each does as the load rises.

Q: What is synchronous speed in rpm?
A: 120 times the frequency divided by the number of poles.
Q: Why does a motor draw so much current when it starts?
A: At standstill it looks like a transformer with a shorted secondary. Five to eight times the rated current is normal.
Q: On a big grid, what does a generator's field current control?
A: Reactive power and voltage. The turbine controls real power.

## power-flow: Power flow
Needs: three-phase
Given the loads and the lines, what are the voltages? It is the calculation behind almost every planning decision on the grid.

- [ ] Name the three kinds of bus and what is unknown at each
- [ ] Solve a small network by hand, then with a library
- [ ] Fix a low voltage in three different ways
- [pandapower tutorials](https://github.com/e2nIEE/pandapower/tree/develop/tutorials) by Fraunhofer and University of Kassel | do 120m | Notebooks in Python. Start with "create simple", then "power flow".
- [Introduction to Electric Power Systems](https://ocw.mit.edu/courses/6-061-introduction-to-electric-power-systems-spring-2011/) by James Kirtley, MIT | read 60m | The chapter on load flow, with a short worked program.
- [PyPSA](https://docs.pypsa.org/latest/) by PyPSA | do 90m | Whole energy systems over a year: where power flow meets planning.
- [MATPOWER](https://matpower.org/) by MATPOWER | ref 20m | The research standard, and the home of the test cases everyone uses.

Drill 60m: Build a four-bus network in pandapower. Raise one load until its voltage falls below 0.95, then fix it with a capacitor, a tap change and a second line.

Q: What are the three bus types?
A: Slack (voltage and angle fixed), PV (power and voltage fixed), and PQ (real and reactive power fixed).
Q: What mostly drives real power along a line? And reactive?
A: Real power follows the difference in angle. Reactive power follows the difference in voltage.
Q: Why is power flow solved by iteration?
A: Power is a product of voltages, so the equations are not linear.

## faults: Fault analysis
Needs: transformers, power-flow
Assume something has already gone wrong, then work out how much current flows. Breakers, relays and arc-flash labels all start from this number.

- [ ] Calculate a three-phase fault from per-unit impedances
- [ ] Break an unbalanced set into positive, negative and zero sequence
- [ ] Say why ground faults depend so much on how the system is grounded
- [Tutorial on symmetrical components](https://selinc.com/api/download/100686) by SEL | do 90m | Worked examples from people who make relays. Part 2 has the answers.
- [Introduction to Electric Power Systems](https://ocw.mit.edu/courses/6-061-introduction-to-electric-power-systems-spring-2011/) by James Kirtley, MIT | read 60m | The chapters on symmetrical components and faults.

Drill 45m: For one transformer and one cable, calculate the three-phase and the line-to-ground fault at the far end. Check both in pandapower.

Q: Which fault is the most common on overhead lines?
A: A single line to ground.
Q: What do the three sequences mean, physically?
A: Positive turns the normal way, negative turns backwards, and zero is the same in all three phases.
Q: Where can zero-sequence current flow?
A: Only where there is a return path, such as a grounded neutral. A delta winding blocks it from the line.

## protection: Protection
Needs: faults
Find the fault, isolate the smallest piece, and do it before anything melts. Protection engineers are paid to imagine failures.

- [ ] Coordinate two overcurrent relays with a sensible margin
- [ ] Match relay numbers 50, 51, 87 and 21 to what they do
- [ ] Explain why backup protection is meant to be slower
- [Protective relays](https://ibiblio.org/kuphaldt/socratic/model/mod_prot_relay.pdf) by Tony Kuphaldt | read 90m | A free module with a gentle tutorial, then a full one, then problems.
- [Fundamentals of modern protective relaying](https://ewh.ieee.org/r3/atlanta/ias/2011-2012_Presentations/IEEE%20Seminar%20-%20Fundamentals%20of%20Modern%20Protective%20Relaying%20-%20Part1.pdf) by IEEE Atlanta | read 60m | Slides from a working engineers' seminar, with zones, curves and coordination drawn out.

Drill 45m: Draw a feeder with a main breaker and two branches. Set the pickups and time dials so that only the nearest breaker opens, with 0.3 seconds between them.

Q: What is selectivity?
A: Only the breaker nearest the fault opens, so everyone else keeps their power.
Q: How does differential protection work?
A: It compares the current going in with the current coming out. A difference means a fault inside.
Q: Why does an inverse-time relay trip faster on larger currents?
A: Bigger faults do more damage, and are usually closer. It also leaves time for motors to start.

## electrical-safety: Grounding and electrical safety
Needs: three-phase
Know this before you open a panel, and know it well enough to refuse. Most of it is about giving fault current an easy way home.

- [ ] Explain what a ground wire does during a fault
- [ ] List the steps of lockout and tagout, including the test before touch
- [ ] Read an arc-flash label and say what it asks of you
- [Electrical safety](https://www.osha.gov/electrical) by OSHA | read 60m | The rules and the hazards, in plain words. Follow the links on lockout and arc flash.
- [National Electrical Code](https://www.nfpa.org/codes-and-standards/nfpa-70-standard-development/70) by NFPA | ref 45m | Free to read online with an account. Articles 210, 240 and 250 are the core.
- [Mike Holt](https://www.mikeholt.com/) by Mike Holt | ref 60m | Free videos and graphics on grounding, by the best-known explainer of the Code.

Drill 40m: Trace the path of fault current when a live wire touches the metal case of a washing machine. Then remove the ground wire and trace it again.

Q: Does a ground rod make the breaker trip?
A: No. Earth is a poor conductor. The equipment grounding wire, back to the source, is what carries enough current.
Q: What does a GFCI detect?
A: Current that leaves on the hot wire and does not come back on the neutral. A few milliamps is enough.
Q: What is the last step before touching a locked-out circuit?
A: Test that it is dead, with a meter you have just checked on a live source.

## grid-stability: Frequency and stability
Needs: machines, control-systems
When a large plant trips, spinning metal buys a few seconds. As the grid moves to inverters, something else has to buy them.

- [ ] Sketch frequency for the first minute after a large generator trips
- [ ] Explain inertia, primary response and secondary response
- [ ] Say how a grid-forming inverter differs from a grid-following one
- [Inertia and the power grid: a guide without the spin](https://docs.nlr.gov/docs/fy20osti/73856.pdf) by NREL | read 60m | The clearest explanation there is. The lab has been renamed, so older links are dead.
- [Grid-forming inverters](https://docs.nlr.gov/docs/fy24osti/90256.pdf) by Ben Kroposki, NREL | read 30m | A slide deck on what comes after spinning machines.
- [ESIG](https://www.esig.energy/) by Energy Systems Integration Group | ref 45m | Where the people working on this publish. Look for the reports on weak grids.

Drill 45m: Write a ten-line simulation of frequency after losing 5% of generation. Halve the inertia, then add a battery that responds in 200 ms.

Q: What does inertia do for the grid?
A: It slows the fall in frequency, which gives other controls time to act. It does not bring frequency back.
Q: What is droop?
A: Generators raise their output in proportion to the drop in frequency, so they share the work without talking to each other.
Q: What happens if frequency keeps falling?
A: Relays disconnect blocks of customers to save the rest. In North America that starts at around 59.5 Hz.

## interconnection: Solar, storage and interconnection
Needs: power-flow, protection
A line built for power to flow one way now carries it both ways. The rules for joining in are engineering, not paperwork.

- [ ] Say what IEEE 1547 asks an inverter to do when voltage sags
- [ ] Find what limits solar on a feeder: voltage, heat or protection
- [ ] Explain anti-islanding to a homeowner
- [IEEE 1547-2018 guidance](https://www.nlr.gov/grid/ieee-standard-1547) by NREL | read 60m | The standard itself costs money. These guides explain it for nothing.
- [DER hosting capacity tutorial](https://github.com/Team-Nando/Tutorial-DERHostingCapacity-1-AdvancedTools_LV) by Team Nando | do 120m | Notebooks that find the limit of a real neighbourhood.

Drill 60m: Take the feeder from the grid topic. Find how much solar it can take, then turn on volt-var control and find it again.

Q: What is ride-through?
A: Staying connected through a brief sag or swing, so that thousands of inverters do not all quit and make it worse.
Q: Why must a rooftop system stop when the grid goes down?
A: To avoid energising lines that crews believe are dead, unless it is safely separated from them.
Q: How does solar push voltage up on a feeder?
A: Power flowing back towards the substation raises voltage along the line's resistance, most at the far end.

## large-loads: Large loads and data centres
Needs: grid-stability, protection
A single campus can now draw as much as a city, and drop it in a second. This is where power engineering meets the industry you work in.

- [ ] Draw the path from the transmission line to a rack, with voltages
- [ ] Explain why losing a large load can be as bad as losing a plant
- [ ] Read an interconnection study's conclusions
- [Large load literature review](https://eta-publications.lbl.gov/sites/default/files/2026-07/lbnl_lllreview_august_update_final.pdf) by Lawrence Berkeley National Laboratory | read 60m | A curated map of what is known, updated in August 2026. Read the summaries, then follow what you need.
- [Data centers are already stressing the grid](https://blog.ucs.org/lee-shaver/data-centers-are-already-stressing-the-grid-regulators-are-playing-catch-up/) by Lee Shaver, UCS | read 15m | An advocacy group's view, clearly argued, with the events that worried regulators.
- [Interconnection for AI](https://ifp.org/interconnection-for-ai/) by Institute for Progress | read 30m | A policy group's case for connecting faster. Read it against the one above.

Drill 45m: Design the electrical path for a 20 MW site on one page: supply, transformers, switchgear, backup, UPS. Mark every single point of failure.

Q: Why might a data centre disconnect during a fault miles away?
A: Its own protection sees a voltage dip and moves to backup power. If many do that together, a large load vanishes at once.
Q: What does 2N mean?
A: Two complete, independent systems, each able to carry the whole load.
Q: What is load factor?
A: Average load divided by peak load. Data centres run high, which utilities like for revenue and worry about for capacity.

## power-markets: Electricity markets
Needs: electric-grid
The price at a node can be negative at noon and a thousand dollars at six. Learn why and the grid's data starts to make sense.

- [ ] Explain why prices differ between two nodes at the same moment
- [ ] Tell energy, capacity and ancillary services apart
- [ ] Describe a day-ahead and a real-time settlement
- [Energy primer](https://www.ferc.gov/sites/default/files/2024-01/24_Energy-Markets-Primer_0117_DIGITAL_0.pdf) by FERC | book 150m | The regulator's own handbook, free. Read the chapters on electricity markets.
- [PJM Learning Center](https://learn.pjm.com/) by PJM | course 120m | Free lessons from the largest grid operator in the country.

Drill 45m: Pull a day of nodal prices for one hub with the gridstatus library. Mark the three strangest hours and find out what happened.

Q: What is a locational marginal price made of?
A: Energy, congestion and losses.
Q: How can a price go below zero?
A: Some plants would rather pay than switch off, and the power cannot get to where it is wanted.
Q: What is a capacity market paying for?
A: The promise to be available later, not the energy itself.

## grid-data: Grid data and SCADA
Needs: electric-grid, sql
Meters, sensors and relays produce some of the best public time series anywhere. For a data engineer this is the shortest way in.

- [ ] Load a year of hourly demand and find what is missing
- [ ] Turn meter intervals into peak demand and load factor
- [ ] Say why control networks are kept apart from office networks
- [gridstatus](https://github.com/gridstatus/gridstatus) by Grid Status | do 60m | One Python interface to every US grid operator. Prices, load and fuel mix in a few lines.
- [PUDL](https://catalyst.coop/pudl/) by Catalyst Cooperative | do 60m | Decades of messy US energy filings, cleaned into Parquet with open pipelines. Read their code too.
- [Industrial control systems training](https://www.cisa.gov/resources-tools/programs/industrial-control-systems-and-operational-technology-cybersecurity-training) by CISA | course 240m | Free. How SCADA works, taught through how it is attacked.
- [Electricity Maps](https://www.electricitymaps.com/) by Electricity Maps | ref 10m | The world's grids, live.

Drill 60m: Build a small pipeline: daily load and prices for one region into DuckDB, with a check for missing hours and for the day the clocks change.

Q: What does SCADA stand for, and what does it do?
A: Supervisory control and data acquisition: it gathers readings from remote equipment and sends commands back.
Q: How do you turn 15-minute kWh into kW?
A: Multiply by four.
Q: What two days break naive hourly data every year?
A: The clock changes: one has 23 hours and the other 25. Store UTC.
