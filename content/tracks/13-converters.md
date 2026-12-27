# converters: Power electronics
Path: Electrical path
Line: Switch fast, store a little, waste almost nothing. Simulate first, then build under 50 volts with a current-limited supply. Capacitors stay charged after you unplug.

## power-switches: Power switches
Needs: semiconductors
Silicon, silicon carbide or gallium nitride. The choice sets your frequency, your losses, and how much the layout will punish you.

- [ ] Split a switch's losses into conduction and switching
- [ ] Choose between a MOSFET, an IGBT, SiC and GaN for three jobs
- [ ] Read a safe operating area chart
- [Power Electronics](https://ocw.mit.edu/courses/6-622-power-electronics-spring-2023/) by David Perreault, MIT | course 300m | The best free course: full video, notes and design problems. Take the lectures on devices here.
- [How to GaN](https://epc-co.com/epc/design-support/training-videos/how-to-gan) by EPC | course 90m | Made by a GaN vendor, and still the clearest account of why it changes the layout.

Drill 40m: For a 48 V, 10 A switch at 100 kHz, estimate conduction and switching loss for two real parts. Then repeat at 500 kHz.

Q: What are the two main losses in a switch?
A: Conduction, from current through its resistance, and switching, from voltage and current overlapping at each edge.
Q: Where does SiC win, and where does GaN?
A: SiC at high voltage and power, such as car inverters. GaN at lower voltage and very high frequency, such as small chargers.
Q: Why is an IGBT still used?
A: At high voltage and current it costs less, and its voltage drop grows slowly with current. It is slower to switch.

## dc-dc: Buck and boost converters
Needs: power-switches, signals-systems
Two switches, an inductor and a capacitor. Understand the buck properly and every other converter is a variation.

- [ ] Derive the buck's output from volt-second balance
- [ ] Choose an inductor and capacitor for a given ripple
- [ ] Say what changes when the inductor current reaches zero
- [Introduction to Power Electronics](https://www.coursera.org/learn/power-electronics) by Robert Erickson, CU Boulder | course 480m paid | The course most engineers recommend, by the author of the standard text. Check for a free preview.
- [Power Electronics](https://ocw.mit.edu/courses/6-622-power-electronics-spring-2023/) by David Perreault, MIT | course 240m | The DC/DC lectures, with worked examples. Free.
- [Basic calculation of a buck converter's power stage](https://www.ti.com/lit/an/slva477b/slva477b.pdf) by Texas Instruments | read 20m | Nine pages. Every formula you need for a first design, in order.

Drill 60m: Design a 12 V to 5 V, 3 A buck at 400 kHz on paper. Simulate it, then compare the ripple with your numbers.

Q: What is an ideal buck's output voltage?
A: The input voltage times the duty cycle.
Q: What is volt-second balance?
A: In steady state an inductor's average voltage is zero, so what it gains while on it gives back while off.
Q: What is an ideal boost's output voltage?
A: The input divided by one minus the duty cycle.

## magnetics: Inductors and transformers
Needs: dc-dc, electromagnetics
The part you often have to design yourself, and the usual reason a converter is too hot or too big.

- [ ] Explain what an air gap is for
- [ ] Check that a core will not saturate at peak current
- [ ] Estimate copper loss, including skin effect
- [Power Electronics](https://ocw.mit.edu/courses/6-622-power-electronics-spring-2023/) by David Perreault, MIT | course 180m | The magnetics lectures. Watch these before any handbook.
- [Magnetics design handbook, section 1](https://www.ti.com/lit/ml/slup123/slup123.pdf) by Lloyd Dixon | read 45m | From the famous Unitrode seminars. Old, short and full of insight.

Drill 45m: Design an inductor for your buck: core, turns and gap. Compare it with a part you can buy, in size, resistance and saturation current.

Q: Where is most of the energy stored in a gapped inductor?
A: In the air gap.
Q: What happens when a core saturates?
A: Its inductance collapses, so the current shoots up.
Q: What is skin effect?
A: High-frequency current crowds to the surface of the wire, so a thick wire wastes copper. Many thin insulated strands help.

## gate-drive: Gate drive
Needs: power-switches
A MOSFET's gate is a capacitor that you must charge in nanoseconds, near a node that is trying to stop you.

- [ ] Size a gate driver from charge and switching time
- [ ] Explain the Miller plateau from a scope trace
- [ ] Drive a high-side switch, and say how the bootstrap recharges
- [Fundamentals of MOSFET and IGBT gate driver circuits](https://www.ti.com/lit/ml/slua618a/slua618a.pdf) by Laszlo Balogh, TI | read 90m | The document everyone is sent. Read the first half twice.

Drill 40m: Simulate a MOSFET turning on with 1, 5 and 20 ohms of gate resistance. Record the switching loss and the ringing for each.

Q: What is the Miller plateau?
A: The gate voltage pauses while the drain swings, because all the drive current is charging the gate-to-drain capacitance.
Q: Why not simply use the smallest gate resistor?
A: Faster edges mean less loss, and more ringing and interference.
Q: What is shoot-through?
A: Both switches in a leg on at once, shorting the supply. Dead time prevents it.

## loop-compensation: Closing the loop
Needs: dc-dc, control-systems
A supply that is right at rest can still ring or collapse when the load jumps. This is control theory with smoke.

- [ ] Choose a crossover frequency and defend it
- [ ] Place the poles and zeros of a type II compensator
- [ ] Judge stability from a load step on a scope
- [Switch-mode power converter compensation made easy](https://www.ti.com/lit/ml/slup340/slup340.pdf) by Robert Sheehan and Louis Diana, TI | read 60m | A clear path from power stage to compensator.
- [Demystifying type II and type III compensators](https://www.ti.com/lit/an/slva662/slva662.pdf) by SW Lee, TI | read 40m | The formulas, for both kinds of amplifier.

Drill 60m: Compensate your buck in simulation for 60 degrees of phase margin. Step the load, then cut the margin to 20 and step it again.

Q: How high can you set crossover?
A: As a rule, a tenth to a fifth of the switching frequency.
Q: Why is a boost harder to control than a buck?
A: It has a right-half-plane zero: ask for more output, and it dips first.
Q: What does ringing after a load step tell you?
A: Too little phase margin.

## isolated-converters: Isolated converters
Needs: magnetics, loop-compensation
Flyback, forward, full bridge, LLC. The transformer keeps people safe and also does useful work.

- [ ] Choose a topology from power and voltage
- [ ] Explain why a flyback's transformer is really an inductor
- [ ] Say what a snubber absorbs, and from where
- [Power Electronics](https://ocw.mit.edu/courses/6-622-power-electronics-spring-2023/) by David Perreault, MIT | course 240m | The lectures on isolated and resonant converters.
- [Power Electronics specialization](https://www.coursera.org/specializations/power-electronics) by CU Boulder | course 900m paid | Goes on from the introduction to control and magnetics. For when you are serious.

Drill 45m: Take apart a dead phone charger that has been unplugged for a day. Find the isolation gap, the transformer and the feedback path, and sketch the circuit.

Q: What power range suits a flyback?
A: Up to roughly 100 watts, where few parts and low cost matter most.
Q: What makes soft switching efficient?
A: The switch changes state when its voltage or current is near zero, so there is little overlap.
Q: How does feedback cross the isolation barrier?
A: Usually through an optocoupler, or by sensing a spare winding on the primary side.

## rectifiers-pfc: Rectifiers and power factor correction
Needs: dc-dc, ac-circuits
A diode bridge takes its current in ugly gulps at the peaks. Above a modest power, regulations say you may not.

- [ ] Sketch the input current of a bridge with a big capacitor
- [ ] Explain how a boost stage makes current follow voltage
- [ ] Tell displacement and distortion power factor apart
- [Power factor correction handbook](https://www.onsemi.com/pub/collateral/hbd853-d.pdf) by onsemi | read 90m | Free, thorough, and full of real designs. Read chapter 1 and the overview of topologies.

Drill 40m: Simulate a bridge rectifier with 470 µF and a 50 W load, at low voltage. Measure the power factor, then halve the capacitor.

Q: Why does a capacitor-input rectifier have a poor power factor?
A: It only draws current near the peaks. The pulses are full of harmonics, which carry no useful power.
Q: Which topology does most active correction use?
A: A boost converter, because its input current is smooth and easy to shape.
Q: What does a high power factor buy the user?
A: More real power from the same outlet and wiring.

## inverters: Inverters
Needs: gate-drive, three-phase
DC to AC: solar, motors, cars, backup power. Compare a sine with a triangle and most of the design follows.

- [ ] Explain sine-triangle modulation with a sketch
- [ ] Size the DC bus for a given output voltage
- [ ] Say why dead time distorts the output
- [Power Electronics](https://ocw.mit.edu/courses/6-622-power-electronics-spring-2023/) by David Perreault, MIT | course 180m | The inverter lectures, one phase and then three.
- [Grid-forming inverter controls](https://www.nlr.gov/grid/grid-forming-inverter-controls) by NREL | read 20m | How inverters are learning to hold a grid up by themselves.

Drill 60m: Simulate a single-phase inverter from 24 V. Look at the spectrum before and after the filter, then double the switching frequency.

Q: Why switch at 20 kHz to make 60 Hz?
A: The unwanted harmonics land far from 60 Hz, so a small filter removes them.
Q: What does space vector modulation gain over plain sine PWM?
A: About 15% more output voltage from the same DC bus.
Q: What is dead time?
A: A short gap with both switches off, so that they never conduct together.

## motor-drives: Motor drives
Needs: inverters, machines, control-systems
Field-oriented control makes an AC motor behave like the simple DC one in the textbook. The trick is to stand on the rotor.

- [ ] Explain the Clarke and Park transforms with a picture
- [ ] Say what the d and q currents each do
- [ ] Spin a small brushless motor under closed-loop control
- [Coordinate transformations in FOC](https://docs.simplefoc.com/foc_theory) by SimpleFOC | read 15m | The mathematics, kept short, then code.
- [Field oriented control of permanent magnet motors](https://www.youtube.com/watch?v=cdiZUszYLiA) by Texas Instruments | watch 54m | Builds the idea step by step, with the best diagrams of it.
- [SimpleFOC](https://docs.simplefoc.com/) by SimpleFOC | do 180m | A cheap driver board, a gimbal motor and an evening. Low voltage, and very satisfying.

Drill 60m: Write the Park transform and its inverse. Feed in three sine waves and confirm that d and q come out flat.

Q: What does the q-axis current control?
A: Torque. The d-axis current controls flux.
Q: Why transform into the rotor's frame?
A: Sine waves become constants, and a simple PI controller is good at holding constants.
Q: What is field weakening?
A: Negative d current that opposes the magnets, for more speed at less torque.

## thermal: Thermal design
Needs: power-switches
Every watt you waste must leave through something. Heat flows like current, so you already know the mathematics.

- [ ] Estimate a junction temperature from a datasheet
- [ ] Choose a heatsink, or show that copper is enough
- [ ] Find the hottest part on a board, and explain it
- [Thermal design by insight, not hindsight](https://www.ti.com/lit/an/snva419c/snva419c.pdf) by Marc Davis-Marsh, TI | read 45m | How board copper gets rid of heat, with rules you can use.

Drill 30m: Work out the junction temperature of your buck's switch at 40 °C ambient. Decide whether it needs a heatsink, and what happens at 60 °C.

Q: What is the thermal version of Ohm's law?
A: Temperature rise equals power times thermal resistance.
Q: Why be careful with a datasheet's junction-to-ambient figure?
A: It was measured on a standard test board. Yours will be different.
Q: What does running 10 °C cooler buy you?
A: As a rule of thumb, about twice the life for parts such as electrolytic capacitors.

## power-emi: EMI in converters
Needs: gate-drive, electromagnetics
Every switching converter is a small radio transmitter. Most of the cure is one tight loop.

- [ ] Find the hot loop in a converter's layout
- [ ] Tell common-mode from differential-mode noise
- [ ] Choose which filter part to change from a failed test
- [An engineer's guide to low EMI in DC/DC regulators](https://www.ti.com/lit/slyy208) by Texas Instruments | read 90m | A free e-book, 71 pages: where the noise comes from, layout and filters.
- [EMC design myths](https://learnemc.com/emc-design-myths) by LearnEMC | read 20m | Popular rules that are wrong, and why. A good place to go now that Henry Ott's old site has been taken over by someone else.

Drill 40m: Print the layout of any buck converter evaluation board. Colour in the loop that carries switched current, and measure its area.

Q: What is the hot loop in a buck?
A: Input capacitor, high-side switch, low-side switch and back. Its current switches on and off, so it must be tiny.
Q: What is common-mode noise?
A: Current that flows the same way on both wires and returns through ground or the air.
Q: Why does slowing an edge reduce interference?
A: It removes the highest frequencies, which radiate best. It costs some efficiency.

## battery: Batteries
Needs: electronics
You cannot see how full a battery is, only guess from voltage, current and temperature. That guess is most of the engineering.

- [ ] Read a cell datasheet and find its limits
- [ ] Estimate charge by counting current, and say why it drifts
- [ ] Simulate a discharge and compare it with a datasheet
- [Battery University](https://www.batteryuniversity.com/) by Cadex | read 120m | Free and practical. Read the lithium-ion pages first.
- [Introduction to battery-management systems](https://www.coursera.org/learn/battery-management-systems) by Gregory Plett | course 600m paid | The respected course. Coursera's terms change, so check for a free preview.
- [Battery Management Systems, Volume 1](http://mocha-java.uccs.edu/BMS1/) by Gregory Plett | ref 30m | The companion site to his book.
- [PyBaMM](https://docs.pybamm.org/en/latest/) by PyBaMM | do 90m | Simulate real cell chemistry in Python.

Drill 60m: Discharge a cell in PyBaMM at three rates. Plot voltage against capacity and explain why the fast one ends early.

Q: What does 2C mean?
A: A current that would empty the battery in half an hour.
Q: State of charge or state of health?
A: Charge: how full it is now. Health: how much it can hold compared with new.
Q: Why must a pack be balanced?
A: The weakest cell limits the whole string.
