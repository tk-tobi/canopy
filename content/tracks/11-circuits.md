# circuits: Circuits and signals
Path: Electrical path
Line: The fundamentals, picked up again. Get the intuition back first and the algebra follows. Everything else on the electrical path leans on this tree.

## electronics: Electronics
Voltage, current, and the parts that shape them. Simulate first, then build, then measure why it is different.

- [ ] Predict the voltage at any point in a simple circuit
- [ ] Use a transistor as a switch, with the right resistor
- [ ] Choose a capacitor to smooth a noisy supply
- [Falstad circuit simulator](https://www.falstad.com/circuit/) by Paul Falstad | do 60m | Watch current flow. Nothing builds intuition faster.
- [Ultimate Electronics](https://ultimateelectronicsbook.com/) by CircuitLab | book 300m | A free interactive book with live circuits.
- [6.002 Circuits and Electronics](https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/) by MIT OpenCourseWare | course 900m | Anant Agarwal's lectures. The full treatment.

Drill 60m: Simulate an LED driven by a transistor, then build it. Measure three voltages and explain any difference.

Q: What does Ohm's law say?
A: Voltage equals current times resistance.
Q: What does a capacitor resist?
A: Sudden changes in voltage. An inductor resists sudden changes in current.
Q: Why put a resistor in series with an LED?
A: To limit the current. An LED will otherwise draw until it burns out.

## ac-circuits: AC circuits and power factor
Needs: electronics
Phasors turn calculus into arithmetic. Power factor is the first idea here that costs real money, so it is a good place to get the feel back.

- [ ] Convert between a sine wave, a phasor and a complex impedance
- [ ] Explain real, reactive and apparent power without the beer analogy
- [ ] Size a capacitor to correct a lagging load
- [Khan Academy: electrical engineering](https://www.khanacademy.org/science/electrical-engineering) by Khan Academy | course 180m | The quickest honest refresher. Take the units on AC analysis.
- [Lessons in Electric Circuits](https://www.ibiblio.org/kuphaldt/electricCircuits/) by Tony Kuphaldt | book 180m | Free. Volume II is AC, with patient explanations of power factor.
- [Introduction to Electric Power Systems, notes](https://ocw.mit.edu/courses/6-061-introduction-to-electric-power-systems-spring-2011/) by James Kirtley, MIT | read 60m | Read the chapters on AC power flow for the engineer's version.

Drill 30m: A 10 kW motor runs at 480 V with a power factor of 0.75. Work out the current, then the reactive power needed to reach 0.95, then the new current.

Q: What does reactive power do, if it does no work?
A: It moves energy back and forth to build electric and magnetic fields. It still needs current, so it still heats the wires.
Q: What is power factor?
A: Real power divided by apparent power. For clean sine waves it is the cosine of the angle between voltage and current.
Q: Does an inductive load lead or lag?
A: The current lags the voltage. Capacitors make it lead, which is why they correct motors.

## semiconductors: Diodes and transistors
Needs: electronics
Three devices do most of the work: the diode, the bipolar transistor and the MOSFET. Know each as a switch before you know it as an amplifier.

- [ ] Say what region a transistor is in from three voltages
- [ ] Choose a MOSFET for switching 2 A from a 3.3 V pin
- [ ] Explain why a transistor used as a switch still gets hot
- [Modern Semiconductor Devices for Integrated Circuits](https://www.chu.berkeley.edu/modern-semiconductor-devices-for-integrated-circuits-chenming-calvin-hu-2010/) by Chenming Hu | book 180m | Free from the author, who helped invent the FinFET. Read chapters 4 to 6.
- [6.002 Circuits and Electronics](https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/) by MIT OpenCourseWare | course 180m | The lectures on the MOSFET, as a switch and then as an amplifier.
- [The Art of Electronics, 3rd edition](https://artofelectronics.net/) by Horowitz and Hill | book 240m paid | The book engineers keep on the desk. Chapters 2 and 3 are the ones to reread.

Drill 45m: Switch a small 12 V fan from a microcontroller pin. Choose the MOSFET, the gate resistor and the diode, and say what each prevents.

Q: What does threshold voltage tell you, and what does it not?
A: It is where the MOSFET barely starts to conduct. For a proper switch, look at the gate voltage at which on-resistance is specified.
Q: Why put a diode across a relay coil or motor?
A: The current in an inductor cannot stop at once. The diode gives it a path, so the voltage does not spike and kill the switch.
Q: BJT or MOSFET: which is controlled by current?
A: The BJT, by base current. A MOSFET is controlled by gate voltage, and needs current only to charge the gate.

## op-amps: Op-amps and analog
Needs: electronics
Two rules get you through most circuits. The rest is learning when those rules stop being true.

- [ ] Derive the gain of an inverting amplifier from the two rules
- [ ] Spot when bandwidth, not gain, is the limit
- [ ] Read noise and offset off a datasheet, and add them up
- [Precision Labs: op amps](https://www.ti.com/video/series/precision-labs/ti-precision-labs-op-amps.html) by Texas Instruments | course 240m | Free and excellent. Short videos, each with a problem to solve.
- [Op Amps for Everyone](https://web.mit.edu/6.101/www/reference/op_amps_everyone.pdf) by Ron Mancini, TI | book 150m | A free classic. Read chapters 1 to 5, then keep it for reference.

Drill 45m: Design an amplifier that takes a 0 to 50 mV sensor to 0 to 3 V. Simulate it, then add 5 mV of offset and see what survives.

Q: What are the two golden rules of an op-amp with negative feedback?
A: No current flows into the inputs, and the output does whatever keeps the two inputs equal.
Q: What is gain-bandwidth product?
A: Gain times bandwidth is roughly fixed. A 1 MHz part at a gain of 100 has about 10 kHz of bandwidth.
Q: Why add negative feedback at all?
A: It gives up raw gain for accuracy: the result depends on resistors you choose instead of on the chip.

## digital-logic: Digital logic
Needs: semiconductors
Gates, flip-flops, state machines. It is the bridge between circuits and code, and it makes both FPGAs and microcontrollers less mysterious.

- [ ] Draw a state machine and turn it into flip-flops and gates
- [ ] Explain setup time and hold time with a timing diagram
- [ ] Bring an outside signal into a clocked system safely
- [HDLBits](https://hdlbits.01xz.net/wiki/Main_Page) by Henry Wong | do 180m | Small Verilog puzzles marked in the browser. Relearn logic by writing it.
- [Nand to Tetris](https://www.nand2tetris.org/) by Nisan and Schocken | course 900m | Build a computer from one gate up. Part one is hardware, and it is a joy.

Drill 45m: Design a traffic light as a state machine on paper, then write it on HDLBits or in a simulator.

Q: What is metastability?
A: A flip-flop caught changing its mind, because the input moved too close to the clock edge. Two flip-flops in a row make it very unlikely to matter.
Q: Combinational or sequential?
A: Combinational output depends only on the inputs now. Sequential logic also remembers.
Q: Why use one clock everywhere if you can?
A: Every crossing between clocks is a place where data can be corrupted now and then, which is the hardest kind of bug.

## signals-systems: Signals and frequency
Needs: ac-circuits
Every signal is a sum of sine waves, and every linear circuit simply treats each one differently. After that, filters are obvious.

- [ ] Sketch the spectrum of a square wave
- [ ] Read gain and phase from a Bode plot
- [ ] Choose a filter's cut-off from what must be kept and what must go
- [But what is the Fourier transform?](https://www.youtube.com/watch?v=spUNpyF58BY) by 3Blue1Brown | watch 20m | The picture that makes it stick. Watch it before any textbook.
- [Signals and Systems](https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/) by Alan Oppenheim, MIT | course 600m | The classic lectures by the author of the textbook. Take the first ten.
- [The Scientist and Engineer's Guide to DSP](https://www.dspguide.com/) by Steven Smith | book 180m | Free, with very little algebra. Chapters 8 to 14 cover the Fourier transform and filters.

Drill 40m: In Python, add 60 Hz hum to a slow signal. Look at the spectrum, remove the hum with a filter, and measure what you lost.

Q: What is special about a filter's cut-off frequency?
A: Power has fallen to half there, which is 3 dB down, or about 71% of the amplitude.
Q: How steep is a single RC filter?
A: It falls 20 dB for every tenfold rise in frequency.
Q: What does a sharp edge in time look like in frequency?
A: Very wide. Fast edges carry high frequencies, however slow the clock is.

## control-systems: Control systems
Needs: signals-systems
Measure, compare, correct. The same loop holds a drone level, a motor at speed, a supply at 5 volts and the grid at 60 hertz.

- [ ] Tune a PID loop by hand and say what each term did
- [ ] Read phase margin from a Bode plot, and predict the overshoot
- [ ] Explain why delay makes a loop unstable
- [What is PID control?](https://www.youtube.com/watch?v=wkfEZmsQqiA) by Brian Douglas, MATLAB | watch 12m | The first of a short series. Watch all of it: windup and noise come later.
- [Control tutorials](https://ctms.engin.umich.edu/CTMS/) by University of Michigan | do 180m | Cruise control, a motor, a pendulum. Each one from model to controller.
- [Feedback Systems, 2nd edition](https://fbswiki.org/wiki/index.php/Feedback_Systems:_An_Introduction_for_Scientists_and_Engineers) by Åström and Murray | book 300m | Free from the authors, and the best modern text.
- [Python Control Systems Library](https://python-control.readthedocs.io/en/latest/) by python-control | tool 20m | Bode plots and step responses without a MATLAB licence.

Drill 60m: Model a heater with a delay in python-control. Tune PI for no overshoot, double the delay, and see what happens to your tuning.

Q: What does the integral term fix, and what does it risk?
A: It removes steady error. It can also wind up while the output is at its limit, and then overshoot badly.
Q: What is phase margin?
A: How much more delay, in degrees, the loop can take at crossover before it oscillates. Around 45 to 60 is comfortable.
Q: Why filter the derivative term?
A: It amplifies fast changes, so it amplifies noise.

## electromagnetics: Electromagnetics
Needs: ac-circuits
You rarely solve Maxwell's equations at work. You use what they imply: where current returns, why loops radiate, how a transformer couples.

- [ ] Say which way an induced current flows, and why
- [ ] Trace the return path of a fast signal
- [ ] Decide when a wire has become a transmission line
- [Electricity and Magnetism](https://ocw.mit.edu/courses/8-02-physics-ii-electricity-and-magnetism-spring-2007/) by MIT OpenCourseWare | course 300m | With animations of fields that make the equations visible.
- [The Feynman Lectures, volume II](https://www.feynmanlectures.caltech.edu/II_toc.html) by Richard Feynman | book 180m | Free to read online. Chapters 13 to 18 for the ideas behind machines and waves.
- [Physics and engineering applets](https://www.falstad.com/mathphysics.html) by Paul Falstad | do 40m | Fields, waves and antennas you can poke.

Drill 40m: Find three loops on a circuit board or in a cable near you. For each, say what current flows round it, how big the loop is, and how you would shrink it.

Q: What does Lenz's law say?
A: An induced current opposes the change that made it.
Q: Where does a high-frequency return current flow?
A: Right under the signal, in the nearest plane, because that path has the least inductance.
Q: When does a trace act as a transmission line?
A: When the edge is short compared with the time to travel along it. A few centimetres is enough for modern parts.

## measurement: Test and measurement
Needs: electronics
The instrument is part of the circuit. Half of strange readings are the probe, the ground clip or the meter.

- [ ] Take a clean measurement of a fast edge, with a short ground
- [ ] Say when an oscilloscope's ground clip would cause a short circuit
- [ ] Estimate the error in a reading before you trust it
- [Oscilloscope basics](https://www.tek.com/en/documents/primer/oscilloscope-basics) by Tektronix | read 20m | Bandwidth, sampling, triggering and probes, from the people who make them.
- [How to use an oscilloscope](https://learn.sparkfun.com/tutorials/how-to-use-an-oscilloscope) by SparkFun | do 40m | Hands-on, with a real one in front of you.
- [How to use a multimeter](https://learn.sparkfun.com/tutorials/how-to-use-a-multimeter) by SparkFun | read 23m | Worth ten minutes even if you think you know.

Drill 40m: Measure the same 5 V supply's ripple twice: once with the long ground clip, once with a ground spring or a short wire. Explain the difference.

Q: Why use a 10x probe by default?
A: It loads the circuit far less and has much more bandwidth, at the cost of a tenth of the signal.
Q: What must you check before clipping a scope's ground to a circuit?
A: That the point is at earth potential or the circuit is isolated. The clip is wired to earth through the plug.
Q: What bandwidth do you need for a 1 ns edge?
A: About 0.35 divided by the rise time, so 350 MHz, and more if you want to see it accurately.

## spice: Circuit simulation
Needs: electronics
Cheap, fast, and wrong in ways you must learn to expect. Simulate to find out what you did not think of, not to prove that you are right.

- [ ] Run transient, AC and parameter sweeps
- [ ] Include the parasitics that decide the result
- [ ] Say what the model leaves out
- [Getting started with LTspice](https://learn.sparkfun.com/tutorials/getting-started-with-ltspice) by SparkFun | do 45m | First circuit to first plot. LTspice is free and runs on a Mac.
- [LTwiki](https://ltwiki.org/) by LTwiki | ref 30m | What the official help leaves out, by users.
- [Falstad circuit simulator](https://www.falstad.com/circuit/) by Paul Falstad | tool 15m | For intuition in ten seconds, before you open the serious one.

Drill 45m: Simulate a filter you can also build. Compare the cut-off, then add the capacitor's series resistance to the model and compare again.

Q: Why does an ideal simulation of a power supply look so clean?
A: It has no series resistance, no stray inductance and perfect switches. Those are where the trouble is.
Q: AC or transient analysis for a filter's response?
A: AC. It shows gain and phase against frequency, around one operating point.
Q: A simulation will not converge. What do you try first?
A: Look for something impossible, such as an ideal source driving a capacitor, and add small realistic resistances.

## simulation: Simulation
Needs: python
Ask "what if" before spending money. The skill is knowing which details you can safely leave out.

- [ ] Build a model and check it against something known
- [ ] Say what the model ignores
- [ ] Refine until the answer stops changing
- [MATLAB Onramp](https://matlabacademy.mathworks.com/details/matlab-onramp/gettingstarted) by MathWorks | do 120m | Free, in the browser, with instant checks.
- [Simulink Onramp](https://matlabacademy.mathworks.com/details/simulink-onramp/simulink) by MathWorks | do 120m | The same for block diagrams.
- [COMSOL Learning Center](https://www.comsol.com/support/learning-center) by COMSOL | course 180m | Free courses, though the software needs a licence.
- [OpenModelica](https://openmodelica.org/) by OSMC | do 90m | Free and open. Good for systems that mix heat, motion and electricity.

Drill 60m: Model a cooling cup of coffee in Python or Simulink. Measure a real one for 20 minutes and compare.

Q: What is mesh convergence?
A: Making the mesh finer until the answer barely moves.
Q: Verification or validation?
A: Verification: did I solve the equations correctly? Validation: are they the right equations?
Q: What should you do before trusting any simulation?
A: Compare it with a case you can solve by hand or have measured.
