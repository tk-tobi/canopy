# firmware: Firmware
Path: Electrical path
Line: Software that has to be right the first time, because nobody is there to restart it. Your testing and CI habits from the other trees are an advantage here.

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

## embedded-c: C for embedded
Needs: linux
The language is small. The care it needs is not. Learn what the compiler is allowed to assume about you.

- [ ] Use fixed-width types and bit masks without hesitation
- [ ] Explain `static`, `const` and `volatile` in one line each
- [ ] Name five things that are undefined behaviour
- [Beej's Guide to C](https://beej.us/guide/bgc/) by Brian Hall | book 240m | Free, relaxed and complete. Quick if you already program.
- [A guide to undefined behavior in C and C++](https://blog.regehr.org/archives/213) by John Regehr | read 31m | Why your correct-looking code may be deleted. Three parts, all worth it.
- [Embedded Artistry for beginners](https://embeddedartistry.com/beginners/) by Phillip Johnston | ref 30m | A sensible map of the field and what to read next.

Drill 45m: Write a ring buffer in C with no dynamic memory. Compile it with every warning on, and test it on your computer before any board.

Q: Why avoid `malloc` in firmware?
A: Memory breaks into fragments over months, and there is nobody to handle the failure.
Q: How do you set bit 3 of a register, and leave the others alone?
A: `REG |= (1u << 3);`
Q: What does `static` mean on a variable inside a function?
A: It keeps its value between calls, and lives in fixed memory instead of on the stack.

## microcontrollers: Inside a microcontroller
Needs: embedded-c, digital-logic
What happens between power-on and `main()`. Do it once by hand and vendor tools stop being magic.

- [ ] Write a linker script and startup code that reach `main`
- [ ] Find a peripheral's registers in a reference manual
- [ ] Explain where code, constants, stack and globals live
- [From Zero to main()](https://interrupt.nordicsemi.com/blog/zero-to-main-1/) by François Baldassari, Interrupt | read 30m | The start of a superb series on what comes before your code.
- [Modern Embedded Systems Programming](https://www.state-machine.com/video-course) by Miro Samek | course 600m | Free videos that go from registers to an RTOS he writes in front of you. The best there is.

Drill 60m: Blink an LED with no vendor library: startup code, linker script, and registers from the manual.

Q: What are the first two entries in a Cortex-M vector table?
A: The initial stack pointer, then the address of the reset handler.
Q: Who copies initial values into RAM?
A: The startup code, before `main`. It also sets the rest of the globals to zero.
Q: What is memory-mapped I/O?
A: Peripherals appear as addresses, so reading or writing them is an ordinary load or store.

## serial-buses: UART, I2C, SPI and CAN
Needs: microcontrollers, digital-logic
Four ways for chips to talk. Each fails in its own way, and a logic analyser shows you which.

- [ ] Choose a bus for a display, a sensor and a car
- [ ] Decode a captured I2C transaction by eye
- [ ] Design a message frame that recovers after noise
- [I2C](https://learn.sparkfun.com/tutorials/i2c/all) by SparkFun | read 17m | How it works and why it needs pull-ups.
- [SPI](https://learn.sparkfun.com/tutorials/serial-peripheral-interface-spi/all) by SparkFun | read 12m | Faster and simpler, with more wires.
- [CAN bus explained](https://www.csselectronics.com/pages/can-bus-simple-intro-tutorial) by CSS Electronics | read 24m | Clear and kept up to date. How cars and machines talk.
- [PulseView](https://sigrok.org/wiki/PulseView) by sigrok | tool 20m | Free software that decodes all of these with a ten-dollar analyser.

Drill 45m: Read a temperature sensor over I2C and capture it. Label the start, the address, the acknowledge and the data. Then remove the pull-ups and look again.

Q: Why does I2C need pull-up resistors?
A: Devices can only pull the line low. The resistor brings it back up.
Q: How do two CAN nodes avoid a collision?
A: They compare each bit as they send. A zero wins, so the lower identifier carries on and the other waits.
Q: What are the four SPI signals?
A: Clock, data out, data in, and a chip select for each device.

## interrupts-timing: Interrupts and timing
Needs: microcontrollers
Two things now happen at once, and they share memory. Most mystery bugs in firmware live here.

- [ ] Share a variable between an interrupt and the main loop safely
- [ ] Debounce a button without blocking
- [ ] Measure the worst case, not the average
- [Modern Embedded Systems Programming](https://www.state-machine.com/video-course) by Miro Samek | course 120m | The lessons on interrupts and race conditions.
- [A guide to debouncing](https://my.eng.utah.edu/~cs5780/debouncing.pdf) by Jack Ganssle | read 40m | He measured real switches. The results are worse than you think.

Drill 45m: Toggle a pin at the start and end of an interrupt handler. Measure how long it takes and how much it varies, then make it half as long.

Q: What is a race condition in firmware?
A: An interrupt changes something while the main code is halfway through using it.
Q: What is a critical section?
A: A short stretch where interrupts are held off, so shared data stays consistent.
Q: How long can a cheap button bounce?
A: Usually a few milliseconds, now and then far longer. Many designs wait 10 to 20.

## rtos: Real-time operating systems
Needs: interrupts-timing
Tasks with priorities and deadlines. Real time means predictable, not fast.

- [ ] Split a program into tasks, and defend the priorities
- [ ] Recreate priority inversion, then fix it
- [ ] Choose between a queue, a semaphore and a mutex
- [Mastering the FreeRTOS Real Time Kernel](https://github.com/FreeRTOS/FreeRTOS-Kernel-Book) by Richard Barry | book 240m | Free, by its author. Tasks, queues and interrupts are the core.
- [Introduction to RTOS](https://www.youtube.com/playlist?list=PLEBQazB0HUyQ4hAPU1cJED6t3DU0h34bz) by Shawn Hymel, DigiKey | watch 150m | The same ideas on an ESP32, with a challenge after each video.
- [Zephyr: getting started](https://docs.zephyrproject.org/latest/develop/getting_started/index.html) by Zephyr Project | do 90m | The modern open-source choice, with drivers and a build system included.

Drill 60m: Write three tasks: one samples, one filters, one reports. Join them with queues, then starve one on purpose and find it.

Q: What is priority inversion?
A: A low-priority task holds something a high-priority one needs, while a middle one keeps it from finishing.
Q: Mutex or semaphore for protecting shared data?
A: A mutex. It has an owner, and it can lend that owner a higher priority.
Q: What makes a system real-time?
A: A late answer counts as a wrong one.

## firmware-debugging: Debugging firmware
Needs: serial-buses, interrupts-timing
Printing changes the timing. Learn the debugger, the fault registers and the logic analyser, and you can stop guessing.

- [ ] Set a breakpoint and a watchpoint over SWD
- [ ] Turn a hard fault into a line number
- [ ] Prove whether a fault is hardware or software
- [How to debug a hard fault](https://interrupt.nordicsemi.com/blog/cortex-m-hardfault-debug/) by Chris Coleman, Interrupt | read 30m | From a frozen board to the guilty line. Keep it bookmarked.
- [OpenOCD](https://openocd.org/) by OpenOCD | tool 20m | The open-source bridge between GDB and your chip.
- [probe-rs](https://probe.rs/) by probe-rs | tool 15m | A modern alternative that is far easier to set up.

Drill 45m: Write through a null pointer on purpose. Use the fault registers and the saved stack to find the line without looking at your code.

Q: What does a watchpoint do?
A: It stops when an address is written, which finds whoever corrupts your variable.
Q: What does the processor save when a Cortex-M fault happens?
A: Eight registers on the stack, including the address of the instruction at fault.
Q: The bug vanishes when you add a print. What do you suspect?
A: Timing, a race, or memory that was never initialised.

## bootloaders-ota: Bootloaders and updates
Needs: microcontrollers, security-fundamentals
The one piece of code that must never fail, because it is what fixes everything else.

- [ ] Write a bootloader that checks before it jumps
- [ ] Survive losing power halfway through an update
- [ ] Refuse firmware that you did not sign
- [How to write a bootloader from scratch](https://interrupt.nordicsemi.com/blog/how-to-write-a-bootloader-from-scratch/) by François Baldassari, Interrupt | do 90m | Follow it on a real board.
- [Device firmware update cookbook](https://interrupt.nordicsemi.com/blog/device-firmware-update-cookbook/) by François Baldassari, Interrupt | read 20m | The designs that work in the field, and why.
- [MCUboot](https://docs.mcuboot.com/) by MCUboot | ref 30m | What to use in a product instead of your own.

Drill 60m: Draw the flash layout for two firmware slots. List every moment when power could fail, and say what the board does next.

Q: What is an A/B update?
A: Write the new version to the spare slot, switch over, and go back if it does not start.
Q: Hash or signature?
A: A hash catches corruption. A signature also proves who made it.
Q: What should new firmware do before it is trusted for good?
A: Confirm that it works, for example by reaching the server. If it never does, the bootloader reverts.

## low-power: Low-power design
Needs: microcontrollers, battery
Years on a coin cell come from sleeping, not from a clever chip. Add up the charge and find the leak.

- [ ] Write a power budget that predicts battery life
- [ ] Get a board to its datasheet sleep current
- [ ] Find what is keeping it awake
- [Modern Embedded Systems Programming](https://www.state-machine.com/video-course) by Miro Samek | course 60m | The lessons on the idle loop, and on sleeping instead of spinning.
- [Battery University](https://www.batteryuniversity.com/) by Cadex | read 45m | The pages on coin cells, self-discharge and temperature.

Drill 45m: A sensor wakes every minute for 50 ms at 15 mA and sleeps at 4 µA. Estimate its life on a 220 mAh cell, then find the change that helps most.

Q: How do you find average current?
A: Add up current times time for each state, then divide by the whole period.
Q: The board sleeps at 300 µA, not 3. What are the usual suspects?
A: Floating pins, a peripheral left on, a regulator's own current, or the debugger.
Q: Is it better to run slowly or to finish quickly and sleep?
A: Usually finish quickly, because everything else can then switch off.

## firmware-testing: Testing firmware
Needs: embedded-c, testing, ci-cd
Most firmware logic never needed the hardware. Separate it, test it on your computer in milliseconds, and keep the board for the rest.

- [ ] Test a driver's logic with a fake register
- [ ] Run firmware in a simulator in CI
- [ ] Test on real hardware every night, without touching it
- [Unity](https://www.throwtheswitch.org/unity) by ThrowTheSwitch | do 40m | A tiny test framework in plain C.
- [Renode](https://renode.readthedocs.io/en/latest/) by Antmicro | do 90m | Runs your actual binary on a simulated board, in GitHub Actions if you like.

Drill 60m: Take your ring buffer and frame parser. Put them under test on your computer, in CI, with a sanitizer switched on.

Q: What is a hardware abstraction layer good for in tests?
A: You can swap the real hardware for a fake one.
Q: What is hardware in the loop?
A: The real board, with a computer playing the part of the world around it.
Q: What can host tests never find?
A: Timing, electrical and compiler-specific problems.

## firmware-safety: Reliable and safe firmware
Needs: rtos, firmware-testing
When software moves something heavy, a bug is an injury. These habits are cheap, and they help on ordinary products too.

- [ ] Use a watchdog so that it catches a stuck task, not only a stuck chip
- [ ] Apply ten strict rules to one module
- [ ] Say what the product does when a sensor lies
- [The power of ten](https://spinroot.com/gerard/pdf/P10.pdf) by Gerard Holzmann, NASA JPL | read 20m | Ten rules for safety-critical code. Six pages, no wasted words.
- [A case study of Toyota unintended acceleration](https://betterembsw.blogspot.com/2014/09/a-case-study-of-toyota-unintended.html) by Philip Koopman | read 60m | The most important cautionary tale in the field. Watch the linked talk.
- [Embedded C Coding Standard](https://barrgroup.com/free-downloads) by Barr Group | ref 30m | Free rules aimed squarely at preventing bugs.
- [MISRA](https://misra.org.uk/) by MISRA | ref 15m | What the car industry uses. The documents cost a little.

Drill 40m: Hold one of your modules to the power of ten. List every rule that it breaks, and fix the three that worry you most.

Q: Where should the watchdog be fed?
A: In one place, and only after every task has reported that it is alive.
Q: What is a safe state?
A: The condition a system goes to when it cannot trust itself, such as motor off and brake on.
Q: Why ban recursion in safety-critical code?
A: So that the deepest stack use can be proved in advance.

## embedded-linux: Embedded Linux
Needs: embedded, linux, docker
When the product needs a screen, a network and a file system. You are now responsible for a whole operating system.

- [ ] Build a bootable image with Buildroot
- [ ] Describe what starts, from ROM to login
- [ ] Change a device tree to enable a sensor
- [Embedded Linux training materials](https://bootlin.com/training/embedded-linux/) by Bootlin | course 480m | Slides and labs from a paid course, given away. The standard recommendation.
- [Bootlin's documents](https://bootlin.com/docs/) by Bootlin | ref 30m | The same generosity for drivers, Yocto and Buildroot.

Drill 90m: Build a Buildroot image for a Raspberry Pi or for QEMU. Time the boot, then make it a third faster.

Q: What is a device tree?
A: A description of the hardware that the kernel reads at boot, so one kernel can run on many boards.
Q: Buildroot or Yocto?
A: Buildroot is simpler and quick to learn. Yocto suits many products that share layers over years.
Q: When is Linux the wrong choice?
A: For hard deadlines, tiny batteries or a one-dollar part.

## connected-devices: Connected devices
Needs: rtos, networking, http
A device in the field is a distributed system with bad reception. Everything you know about pipelines applies from here.

- [ ] Send readings over MQTT and lose none when the network drops
- [ ] Give every device its own identity
- [ ] Design the topic names and the payload for ten thousand devices
- [MQTT essentials](https://www.hivemq.com/mqtt/) by HiveMQ | read 60m | Vendor-written and thorough. Quality of service is the part to understand.
- [ESP-IDF: get started](https://docs.espressif.com/projects/esp-idf/en/latest/esp32/get-started/index.html) by Espressif | do 90m | Wi-Fi and Bluetooth for a few dollars, with a serious toolchain.
- [nanopb](https://github.com/nanopb/nanopb) by Petteri Aimonen | ref 20m | Protocol Buffers small enough for a microcontroller.

Drill 90m: Send a reading every ten seconds from an ESP32 to a broker, and on into DuckDB. Unplug the router for five minutes and lose nothing.

Q: What do MQTT's three quality levels mean?
A: At most once, at least once, and exactly once.
Q: What is a last will message?
A: Something the broker sends for a device that disappears, so that others notice.
Q: Why not put one shared password in every device?
A: Opening a single device would unlock them all.
