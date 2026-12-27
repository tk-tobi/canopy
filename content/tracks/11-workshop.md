# workshop: Workshop
Line: Hardware, power and the grid. Nothing here is urgent, so follow it for as long as it is fun.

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

## embedded: Embedded systems
Needs: electronics
Code that touches the world, with little memory and no one to restart it.

- [ ] Blink an LED by writing to a register yourself
- [ ] Debounce a button with an interrupt
- [ ] Explain what an RTOS does for you
- [Wokwi](https://wokwi.com/) by Wokwi | do 60m | Simulates Arduino, ESP32 and Pico in the browser. Start before buying anything.
- [Bare metal programming guide](https://github.com/cpq/bare-metal-programming-guide) by Sergey Lyubka | read 58m | From a blank file to a blinking light, with no libraries.
- [Introduction to RTOS](https://www.youtube.com/playlist?list=PLEBQazB0HUyQ4hAPU1cJED6t3DU0h34bz) by Shawn Hymel, DigiKey | watch 150m | Tasks, queues and semaphores with FreeRTOS.
- [Embedded Rust Discovery Book](https://docs.rust-embedded.org/discovery-mb2/) by Rust Embedded | do 300m | On a micro:bit. Two skills at once.
- [Interrupt](https://interrupt.nordicsemi.com/blog/) by Memfault, now Nordic | ref 30m | The best firmware blog. Search it when stuck.

Drill 60m: In Wokwi, read a sensor every second without `delay()`, while a button toggles a light instantly.

Q: What does `volatile` tell the compiler?
A: The value can change outside the program, so read it every time.
Q: What should an interrupt handler do?
A: Very little: record that it happened, and let the main loop do the work.
Q: What is a watchdog timer?
A: It restarts the device unless the program checks in regularly.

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
