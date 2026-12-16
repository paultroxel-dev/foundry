// The questions that decide a senior or staff offer. Each one has a defensible
// derivation, and each one is a place where a memorised answer falls apart.
export const HARD_QUESTIONS = [
  {
    id: "h-01",
    area: "timing",
    levels: ["senior", "staff"],
    q: "Derive the mean time between failures for a two-flop synchroniser, and tell me what actually moves the number.",
    why: "They want the exponential, the terms, and the practical consequence: which knob is worth turning.",
    answer: `The standard form:

MTBF = exp(t_r / tau) / (T_w x f_clk x f_data)

- **t_r** is the resolution time the second flop allows: essentially one clock period minus the setup time and the routing delay. This is the exponent, so it dominates everything.
- **tau** is the metastability time constant of the flop, a process parameter of order tens of picoseconds.
- **T_w** is the aperture window in which a transition can cause metastability, of order tens of picoseconds.
- **f_clk** and **f_data** are the destination clock and the data toggle rate.

What moves the number, in order of leverage:

1. **t_r.** Halving the clock frequency doubles the period, so it squares the exponent: an enormous gain. This is why a slow synchroniser is cheap and a fast one is not.
2. **The flop itself.** A dedicated synchroniser cell with a small tau is worth more than three generic flops. Using a flop from a slow library cell, or one with a high tau, can cost decades of MTBF.
3. **f_data.** A signal that toggles at kilohertz is far safer than a bus at megahertz. If the data rate is high, the answer is not a synchroniser at all.
4. **Number of stages.** Each extra flop adds another period of resolution, which is another factor in the exponent.

The answer they are listening for at the end: this number is a probability, so the correct engineering statement is "one failure in ten thousand years at this temperature and voltage", and it must be computed at the slow corner where tau is worst.`,
    follow: ["What does temperature do to tau?", "Why is a synchroniser useless for a fast bus?"],
    trap: "Quoting the formula with no statement about what dominates it.",
  },
  {
    id: "h-02",
    area: "timing",
    levels: ["staff"],
    q: "A design works at 25 C and fails at 85 C, and the failing path is a hold violation. Explain how that is possible and what you do.",
    why: "It sounds impossible, which is exactly why it is asked. It tests whether you understand corners rather than the equation.",
    answer: `A hold violation at high temperature is unusual but real, and the mechanism is not the one people expect.

- **Hold is checked at the fast corner**: minimum delay in the launch path, maximum clock skew in the direction that hurts. Fast corner means low temperature and high voltage, so a pure cell-delay story would fail cold, not hot.
- **So the cause is usually not the cell.** It is the clock network: a PLL or a clock buffer whose insertion delay drops at temperature, changing the skew between launch and capture. Or a clock tree whose balance was characterised at one corner.
- **Or it is not really hold.** A path that fails hot with a "hold-like" symptom is often a race through an asynchronous interface, a reset released without a synchroniser, or a gated clock that opens early. Static timing analysis will happily report a hold violation on a path that is not actually the failure.
- **Or the constraint is wrong.** A generated clock that was not declared, a multicycle path applied to the wrong pair, or a false path that hid a real race.

What to do:

1. Re-run static timing at all corners, including the fast-hot combination if the library supports it, and read the clock skew numbers rather than the slack.
2. Compare the reported failing path against the schematic. If the path is a CDC or a reset, the fix is structural, not a delay insertion.
3. Characterise: raise the temperature slowly with a loop running and find the exact threshold. A sharp threshold suggests a race; a gradual degradation suggests margin.
4. Fix the clock: balance the tree, or move the capture edge with a deliberate insertion delay only after you understand why.

The staff-level point: when the symptom and the theory disagree, the model is wrong, not the silicon.`,
    follow: ["How would you prove it is a race rather than hold?", "What does a multicycle path do if applied wrongly?"],
    trap: "Recomputing the equation and concluding it cannot happen.",
  },
  {
    id: "h-03",
    area: "digital",
    levels: ["senior", "staff"],
    q: "Your FPGA design has a clock domain crossing that passes CDC lint. Why might it still fail?",
    why: "Tool sign-off versus correctness. Lint proves structure, not intent.",
    answer: `CDC lint proves that a signal crosses through a recognised structure. It cannot prove the structure is the right one for the data.

- **Wrong structure for the width.** Two flops per bit on a multi-bit bus passes lint and still tears. The tool flags unsynchronised crossings; it does not always flag "synchronised but incoherent".
- **Wrong structure for the rate.** A single-cycle pulse into a slow domain passes lint and is simply lost. The tool does not know your pulse width.
- **A structure that looks right and is not.** A synchroniser whose output feeds combinational logic that then crosses back, or a handshake where the acknowledge is sampled before the data is stable.
- **Reset and enable.** A synchronised data path with an unsynchronised reset, or an enable that is itself asynchronous. The crossing is inside the structure.
- **Constraint lies.** A false path or a max-delay constraint applied to make a warning disappear also removes the analysis that would have caught the real problem. The constraint file becomes the bug.
- **Simulation cannot see it.** RTL simulation has no metastability, so the design passes a million vectors and fails on one board at one temperature.

What you do instead of trusting lint: a written CDC table (source domain, destination domain, structure, reason), a formal check on the crossing protocol where available, and a hardware test that runs the two domains at deliberately unrelated frequencies. If the design only works when the clocks are related, you have found the bug.`,
    follow: ["What would your CDC table contain?", "How do you test a crossing on hardware?"],
    trap: "Trusting the lint report as proof.",
  },
  {
    id: "h-04",
    area: "memory",
    levels: ["senior", "staff"],
    q: "Explain a use-after-free that survives for months in a shipping product, and how you would find it in the field.",
    why: "Because the interesting part is not the bug, it is the detection problem on a device you cannot attach to.",
    answer: `The mechanism: a pointer is freed, the memory is reissued to a different subsystem, and the stale pointer now writes into someone else's data. Nothing faults, because the address is valid. The corruption shows up as a wrong reading, a CRC failure, or a hang in an unrelated module, weeks later.

Why it survives:

- **No MMU.** On a Cortex-M there is no page fault to catch the write. The MPU can help only if the freed region is made no-access, which costs granularity and is rarely done for a general heap.
- **Low allocator churn.** A firmware with a fixed pool reuses the same block for the same purpose, so the corruption is often benign until the workload changes.
- **The symptom is far from the cause.** The failure is reported by the module that got corrupted, and the bug is in the module that wrote late.

Finding it in the field:

1. **Poison on free.** Fill the block with a pattern, and check the pattern on the next allocation. A block that changed while free was written after it was freed.
2. **Tag allocations.** A small header with an owner id, a sequence number and a return address. A corrupt header names the writer.
3. **MPU guard regions** around the pool, so the overflow or the stale write faults at the moment it happens rather than later.
4. **Reproduce on the host.** Extract the module, run it under AddressSanitizer with a fuzzer. Most of these are found in an hour once the code is off the target.
5. **Flight recorder.** A ring buffer in retained RAM with the last N allocation and free events, dumped after a reset. This is the only evidence you get from a customer's unit.

The answer they want ends with the structural fix: ownership by construction, one allocator per subsystem with a canary, and no long-lived pointers into memory that can be freed.`,
    follow: ["Why does the MPU not catch it by default?", "What is the cheapest change with the biggest effect?"],
    trap: "Describing the bug and stopping before the detection strategy.",
  },
  {
    id: "h-05",
    area: "firmware",
    levels: ["staff"],
    q: "A customer reports one reset per week across ten thousand units. How do you get from that to a cause?",
    why: "Statistics, telemetry and economics. There is no reproduction path, which is the point.",
    answer: `The rate is the clue: one per week across ten thousand units is about one in seventy thousand device-weeks. That is far too rare for a bench reproduction and far too common to ignore, so the work is telemetry design.

- **Make the device report.** A reset-cause register read at boot, a retained breadcrumb log, a boot counter, and a reason code written before any risky operation. Then get it off the device: a counter in the cloud, a field service tool, or a diagnostic page.
- **Ask what correlates.** Firmware version, hardware revision, temperature band, supply quality, radio traffic, the customer's usage pattern. A histogram by revision is often enough to name the culprit.
- **Reproduce statistically, not individually.** Run a few hundred units in a chamber with an accelerated workload and a programmable supply. One in seventy thousand becomes observable when you compress the week into an hour.
- **Suspect the boring causes first.** Brownout during transmit, a watchdog that is too tight at temperature, a stack overflow that only happens on the error path, a flash write that blocks too long, a crystal that starts slowly when cold.
- **Consider the environment.** A specific site with bad power, a long cable, a nearby welder. Field failures cluster, and the cluster is data.
- **Decide under uncertainty.** Ship a mitigation (wider watchdog, brownout hold-up, retry) while you investigate, and say so.

The staff-level part is the economics: what instrumentation can you afford on ten thousand units, and how do you get it without a recall.`,
    follow: ["What would you put in the breadcrumb log?", "How do you decide it is fixed with this rate?"],
    trap: "Asking for a unit to reproduce on the bench.",
  },
  {
    id: "h-06",
    area: "security",
    levels: ["staff"],
    q: "You have a fault injection setup and a target with a secure boot chain. Walk me through the campaign.",
    why: "This is the hardest practical question in the discipline, and it tests planning under a huge search space.",
    answer: `Frame the campaign as a search with a measurable signal, then reduce the search space before you touch the glitcher.

1. **Define success.** "The device accepts an unsigned image", "the debug port answers", "the boot log prints the key hash". A binary, externally observable signal. Without it you cannot score attempts.
2. **Find a trigger.** Something that marks the moment before the check: a GPIO toggled in early boot, a bus transaction, or the power signature. Characterise it on a scope. The trigger is what turns a two-dimensional sweep into a one-dimensional one.
3. **Characterise the glitch.** Sweep delay at fixed width and voltage until you see any anomaly at all, even a crash. That maps the sensitive window. Then sweep width, then voltage, one axis at a time, recording every outcome including the resets.
4. **Aim at the check.** Use the firmware image, if you have it, to locate the comparison or the branch. Cross-reference the boot ROM's behaviour. The target is one instruction, and the delay is a property of the boot timeline, not of the algorithm.
5. **Characterise across devices.** Run the winning parameters on ten units and record the success rate. A parameter set that works on one die and not the next is not a finding, it is a coincidence.
6. **Confirm the mechanism.** Prove the check was skipped rather than that the check passed. Compare the boot trace, the resulting image, or the register state. A device that boots a modified image is proof; a device that boots is not.
7. **Write the countermeasure.** Internal regulator, voltage monitor, redundant check in a different form, randomised timing, and a hardware reset on a fault. Then test the campaign again.

The staff-level judgement: most of the value is in steps 1, 2 and 5. The glitch itself is a knob.`,
    follow: ["What if you cannot find a trigger?", "How do you know you skipped the check rather than corrupted the result?"],
    trap: "Jumping straight to sweeping parameters.",
  },
  {
    id: "h-07",
    area: "security",
    levels: ["staff"],
    q: "How many faulty ciphertexts does a differential fault attack on AES-128 need, and why?",
    why: "Whether the candidate knows the actual mathematics of the attack or only its name.",
    answer: `Two, for the classic single-byte fault before the final MixColumns.

The mechanism: inject a fault into one byte of the state before round eight's MixColumns. That fault spreads through MixColumns into four bytes of the state, and the final round's SubBytes and AddRoundKey preserve the pattern. Comparing the faulty ciphertext with the correct one gives you four bytes that differ, all four belonging to one column.

For a candidate value of the last round key for that column, you invert the final round on both ciphertexts and check whether the two resulting states differ in exactly one byte. For the right key, the fault is a single-byte difference; for a wrong key, the difference looks random. With four bytes of difference, the correct key is typically the only one that passes.

So:

- **Two ciphertexts** — one correct, one faulty — narrow the column to one or a few key candidates. In practice a handful of candidates survive, so you use a second fault in a different column, or a second fault at a different time, to disambiguate. That is why people say "two to four" and mean "two pairs, one per column".
- **The fault model matters.** A single-bit fault gives the cleanest signature; a byte-wide fault works but produces more false candidates; a fault that lands two bytes apart breaks the assumption and produces nothing.
- **Round matters.** A fault after the last MixColumns is useless (it is just a corrupted ciphertext); a fault too early is diffused over the whole state and gives no structure. The window is narrow, which is why the practical attack is a timing problem, not a mathematics problem.

Say what defeats it: a redundant final round, an integrity check before releasing the plaintext, or a fault detector on the core.`,
    follow: ["What if the fault lands two bytes apart?", "How do you make the timing repeatable?"],
    trap: "Saying 'a few traces' with no mechanism.",
  },
  {
    id: "h-08",
    area: "sidechannel",
    levels: ["staff"],
    q: "Estimate how many traces a CPA attack needs, and say what makes the estimate wrong.",
    why: "Order-of-magnitude reasoning with the right variables, and honesty about the assumptions.",
    answer: `The standard estimate comes from the correlation you expect to see against the noise.

- **Signal.** The predicted Hamming weight correlates with the real leakage with a coefficient rho. For an unprotected AES on a microcontroller with a good probe, rho is often 0.05 to 0.2, because one byte's transitions are a small part of the whole device's current.
- **Noise.** Everything else on the die, the supply, the ADC.
- **Traces.** The number needed scales roughly as 1 / rho squared, times a constant for the confidence you want: about z squared for a z-score threshold. With rho of 0.1 you are looking at a few thousand traces; with 0.02, tens of thousands. This is why a good probe and a stable trigger matter more than a clever distinguisher.

What makes the estimate wrong in practice, in order:

1. **Misalignment.** One sample of jitter destroys correlation far faster than noise does. Without alignment, the estimate is meaningless.
2. **The leakage model.** If the implementation uses a different encoding or the transitions dominate rather than the Hamming weight, the model is wrong and no number of traces converges.
3. **Countermeasures.** Masking drops you to second order, which squares the trace count. Hiding (random delays, dummy operations) breaks alignment.
4. **The point of interest.** The attack only needs one time sample; picking the wrong one adds noise.
5. **The key schedule and the S-box implementation.** A table in flash leaks through the address bus; a bitsliced implementation may not leak the value at all at first order.

The good answer ends with the experimental discipline: measure the correlation of the correct key as a function of trace count, and look for the point where the wrong-key correlations flatten. That curve is the real answer for your setup, and it is a day of work.`,
    follow: ["What correlation would you expect from a masked implementation?", "How do you align traces without a trigger?"],
    trap: "Quoting a number with no dependence on rho.",
  },
  {
    id: "h-09",
    area: "re",
    levels: ["staff"],
    q: "The firmware is encrypted and the key is inside the boot ROM. What are your options?",
    why: "The hardest reversing scenario, and whether the candidate can reason about capability rather than tools.",
    answer: `You are attacking the key delivery, not the ciphertext. Enumerate the places the plaintext or the key must exist.

- **At rest.** The key is in ROM or OTP. ROM reading means decapsulation and optical or electrical probing, which is a lab capability, not a bench one. Say the cost honestly.
- **In use.** The boot ROM must decrypt into RAM or stream into the flash controller. That is the moment: an EM probe on the die, or a debug port that can read RAM before the protection engages, or a glitch that stops the zeroisation.
- **Side channel.** The AES or the key derivation runs in ROM, and it leaks. A CPA campaign on the boot sequence against a known plaintext (the header is often known) is the realistic non-invasive path.
- **The comparison.** Even if the ciphertext is opaque, the signature check or the version check may be skippable, which gets you code execution without the image.
- **The update path.** The device accepts an update over some interface. Whatever verifies it is in ROM, but the transport, the manifest and the rollback logic may not be. An update with a valid signature for a different device, or a downgrade, is often the cheapest route.
- **The rest of the system.** An external flash that is not encrypted, a debug header on a companion chip, a test point that exposes the bus, a production tool with a default key. The encrypted image is one artifact; the product is a system.

Then the honest conclusion: without a lab, your realistic options are the interface bugs and the side channel. Say which one you would try first and what it costs.`,
    follow: ["What does decapsulation cost?", "How do you attack the key derivation rather than the cipher?"],
    trap: "Claiming the encryption can be broken by analysis.",
  },
  {
    id: "h-10",
    area: "buses",
    levels: ["senior", "staff"],
    q: "A high-speed interface works on the bench and fails in the field at 1 in 1000 units. Where does the margin go?",
    why: "Signal integrity as a distribution rather than a yes or no.",
    answer: `The bench tested one unit; the field is a population. Every term in the timing and voltage budget has a distribution, and the failure is the tail.

- **Component tolerance.** Termination resistors, the driver's output impedance, the capacitor dielectric, the connector. Each is a few percent; together they move the eye.
- **Stackup and trace impedance.** The fab's actual impedance varies by plus or minus ten percent, and the board house you used for prototypes may not be the one used for production.
- **Temperature and voltage.** A driver slows at hot and low voltage; a receiver's threshold moves. Run the interface at the worst combination, not at room temperature.
- **Cable and connector.** A different cable, a longer one, a worn connector, a mating interface with contamination. Field units see cables the bench never did.
- **Common-mode and ground shift.** Two boards at different ground potentials, a long cable, a switching supply nearby. This is where differential interfaces earn their cost.
- **Assembly variation.** Solder voids under a connector, a part placed at the tolerance limit, a via with a stub.

What to do: measure the eye diagram at the receiver over temperature and supply, build a margin budget with the real tolerances, run a batch of at least thirty units, and test the worst cable. Then design the interface so that the tail is outside the specification, not just the typical unit.

The answer they are listening for: a specification is a distribution, and a bench test is a sample of one.`,
    follow: ["How would you measure the eye without a fast scope?", "What does a return path discontinuity do?"],
    trap: "Assuming the failing units are defective.",
  },
  {
    id: "h-11",
    area: "analog",
    levels: ["senior", "staff"],
    q: "The product passes EMC in the lab and fails at the customer site. What did the lab not test?",
    why: "Whether you understand that compliance is a test, not a property.",
    answer: `The lab tested one configuration against one standard.

- **The installation.** Cable routing, cable length, whether the enclosure is bonded, what the device is mounted on, what is nearby. A product on a metal panel with a short cable is a different antenna from the same product on a bench.
- **The load.** A motor, a relay, a switching supply on the same circuit. Conducted emissions depend on what else is on the mains.
- **The environment.** A nearby transmitter, a welder, a lift motor. Radiated immunity failures are almost always a specific source at a specific distance.
- **The units.** One golden sample was tested. Production variation in the ferrite, the enclosure seam, the cable shield termination, or the firmware's switching frequency can move the margin.
- **The mode.** The firmware's worst-case emission pattern may not be the mode the lab ran. A radio at maximum power with the display on and a specific update rate.
- **The standard's scope.** The test limits are at a distance, with a defined detector and bandwidth. A failure at the customer site may be outside the standard entirely, which means the fix is a product decision, not a compliance one.

What you do: get the actual failure description (what misbehaved, at what distance, with what attached), reproduce it with the customer's configuration, and fix the coupling path rather than adding a ferrite. Then extend the qualification to include a worst-case configuration matrix, and test more than one unit.

The staff point: compliance is a floor. The customer's environment is the specification.`,
    follow: ["How do you find a coupling path?", "What would you change in the qualification plan?"],
    trap: "Blaming the customer's installation and stopping there.",
  },
  {
    id: "h-12",
    area: "systems",
    levels: ["staff"],
    q: "Design the test strategy for a product you are about to build ten thousand of.",
    why: "Economics, coverage and failure modes at volume. This is a principal-level question.",
    answer: `Start from what a failure costs at each stage, because that sets the budget.

- **Cost of escape.** A unit that fails in the field costs a return, a diagnosis, a replacement and reputation. That number, times the expected escape rate, is what you can spend on test.
- **Coverage by stage.** Incoming inspection on the parts that vary (the crystal, the connector, the sensor). In-circuit test or a bed-of-nails for opens and shorts on a populated board. Functional test at the end with the real firmware. Calibration where a sensor needs it. A burn-in or a soak only for the failure modes that are time-dependent.
- **Test the interfaces, not the components.** The field failures come from the boundaries: the connector, the cable, the supply, the radio. A functional test that exercises the actual interface catches more than a parametric test that does not.
- **Make the test produce evidence.** Every unit leaves a record: serial number, firmware version, calibration constants, measured values, pass or fail with the failing step. Without that record, a field failure is unattributable.
- **Design for testability.** Test points on the board, a factory mode in the firmware, a way to read the calibration and the counters, and a fixture that cannot be connected backwards.
- **Guard against the fixture.** The fixture is a machine that drifts. Calibrate it on a schedule, and keep a golden unit to check it against.
- **Sampling and audit.** Not every test on every unit. A full test on the first N, a reduced test plus periodic audit after that, with the audit designed to catch a drifting process.

The staff answer ends with the feedback loop: the field failure rate must be measured, and a rising rate must change the test, not just the rework station.`,
    follow: ["What would you test on every unit versus a sample?", "How do you catch a fixture that has drifted?"],
    trap: "Listing tests with no cost model.",
  },
  {
    id: "h-13",
    area: "debug",
    levels: ["staff"],
    q: "You have one hour of access to a device that fails only in the customer's hands. What do you do with the hour?",
    why: "Prioritisation under a hard constraint, which is the whole job at staff level.",
    answer: `Do not debug. Extract state.

- **Before the hour:** prepare a script or a binary that dumps everything you could possibly want, and a way to run it. The hour is for collection, not for thinking.
- **What to collect.** Reset cause, boot counters, the retained log, the fault status registers, the stack high-water marks, the flash wear counters, the calibration constants, the firmware and hardware revisions, and the last N events with timestamps. If there is a debug port, a full memory dump of the retained region.
- **What to ask the customer,** in the same hour, in writing: what they were doing, what the device did, the environment, the supply, how many units, whether it recovers on power cycle. The human report is data you cannot reconstruct later.
- **What to change before you leave.** If you can flash, put in the instrumentation that will make the next failure self-reporting: a bigger breadcrumb log, a counter per error path, a watchdog that records why it fired. That converts one visit into a stream.
- **What not to do.** Do not start changing code to "see if it fixes it". You will lose the state you came for and learn nothing.

Then say the honest part: if the hour produces no cause, it should still produce a hypothesis ranked by evidence and a plan that does not need another visit.`,
    follow: ["What would you dump if there were no debug port?", "How do you get the customer to send the data next time?"],
    trap: "Spending the hour reproducing it.",
  },
  {
    id: "h-14",
    area: "ai",
    levels: ["senior", "staff"],
    q: "You are asked to put an AI assistant in front of a customer's maintenance team. What has to be true before it ships?",
    why: "Deployment judgement, not model knowledge. They want the failure modes and the review design.",
    answer: `Four things have to be true, and each one is a test rather than an opinion.

1. **A task set with known answers.** Fifty real questions from the maintenance logs with the correct answer and the correct source. Score pass, wrong and refused separately. Wrong is the number that matters, because a wrong torque value goes into a machine.
2. **Every answer traceable to a document.** Retrieval with citations, and a rule that if the document does not contain the answer, the assistant says so. The quote-or-null contract is worth more than a better model.
3. **A bounded tool surface.** Read-only lookups, no work-order creation without a human, no free-text commands to equipment. The tool permissions are the security control, not the prompt.
4. **A human in the loop for anything irreversible.** The interface must make the assistant's answer look like a draft, not an instruction.

Then the operational part:

- **Who owns it.** A named person who reads the failure reports and updates the documents. An assistant grounded in stale manuals is a liability with a friendly voice.
- **What is logged.** Every question, answer, citation and user action, so a bad outcome can be reconstructed.
- **What happens when it is wrong.** A feedback button that reaches the owner, and a way to mark a document as disputed.
- **What you tell the customer.** What it is good at, what it will get wrong, and what they must still check. A team that trusts it blindly is worse than a team with no assistant.

The senior answer states the deployment gate: pass rate above a threshold, wrong rate below a threshold, and every wrong answer explained before launch.`,
    follow: ["What wrong rate would you accept for torque values?", "How do you keep the manuals current?"],
    trap: "Answering with model capability rather than process.",
  },
  {
    id: "h-15",
    area: "firmware",
    levels: ["staff"],
    q: "Your real-time deadline is missed one time in ten thousand. How do you find the tail?",
    why: "Worst-case reasoning versus average-case testing. Almost nobody tests the tail.",
    answer: `The tail is where the interesting mechanisms live, and a loop test will not find them.

- **Enumerate the mechanisms, not the measurements.** Cache misses, flash wait states at the wrong access pattern, a DMA that steals bus cycles, an interrupt that nests at the worst moment, a mutex held by a lower-priority task, a memory allocation that triggered a defragment, a flash write that blocks, a temperature-dependent clock drift. Each is a specific mechanism with a worst case you can compute.
- **Compute the bound.** For each task, the worst-case execution time from the deepest path, plus the interference from higher-priority tasks, plus blocking time. If the sum exceeds the deadline, you have found it on paper.
- **Instrument the tail.** Record the maximum latency and the timestamp of the maximum, not the average. A histogram with a high-resolution tail. On a device, keep the worst N events.
- **Stress the mechanism.** Run at the temperature and voltage corner, with the bus saturated, with the flash writing, with the radio transmitting. The tail appears when the mechanisms coincide.
- **Use a trace.** An instruction trace or a cycle counter around the critical section tells you whether the miss is execution time or blocking time. Those have completely different fixes.
- **Then fix the structure.** Shorter critical sections, no dynamic allocation in the path, priority ceiling, a dedicated core or a DMA for the heavy work, or a deadline that matches the hardware.

The staff point: you cannot test your way to a worst case. You derive it and then you test the mechanism you derived.`,
    follow: ["How would you measure the worst case without a trace unit?", "What does a cache do to your WCET?"],
    trap: "Running the loop longer and hoping.",
  },
  {
    id: "h-16",
    area: "tooling",
    levels: ["staff"],
    q: "Your team ships a firmware a week and the field failure rate is climbing. What do you change?",
    why: "Process engineering, which is the actual staff job.",
    answer: `A climbing failure rate with a fast release cadence means the feedback loop is broken, not that the team is careless.

- **Measure first.** Failure rate per release, escapes per thousand units, and the time from release to detection. If you cannot produce those three numbers, that is the first deliverable.
- **Find where the escapes come from.** Classify the last twenty field failures by cause: a regression, an untested path, a hardware interaction, a configuration error, a documentation error. The distribution decides the fix. Usually two categories account for most of it.
- **Make the regression suite real.** Every field failure becomes a test, and the test runs on hardware, not only in simulation. A suite that needs a person to flash a board is a suite that does not run.
- **Stage the release.** Canary units, a small cohort, then a wider rollout, with a rollback that works. A weekly cadence with a staged rollout is safer than a monthly cadence without one.
- **Instrument the fleet.** A counter for each error path and a way to read it. Field failures that report themselves are worth ten that need a return.
- **Slow down what is irreversible.** The bootloader and the update path get a different process: design review, a hardware fallback, and a longer soak. Everything else can go fast.
- **Say what you would not do.** Adding a process gate to every change, which trades one failure mode for a slower loop and a team that routes around the gate.

The answer they want: change the detection loop, not the release date.`,
    follow: ["What would your canary rollout look like?", "How do you get the team to write the tests?"],
    trap: "Proposing more review and slower releases.",
  },
  {
    id: "h-17",
    area: "security",
    levels: ["senior", "staff"],
    q: "How do you test your own product for the vulnerabilities you just described?",
    why: "Whether the security work is a process or a story.",
    answer: `Make it a repeatable suite that runs against a build, with a pass or fail.

- **Static and build checks.** Release configuration assertions: debug disabled, readout protection on, no test keys, no console. A build that fails these does not ship. This catches the majority of real findings.
- **Interface enumeration.** Every physical and logical interface, exercised by a script: the debug port, the serial console, the update transport, the radio, the test points. For each, record what it answers when the device is locked.
- **Fault campaign.** A documented glitch setup with a fixed procedure and a success signal, run on a sample of units. If you cannot run one, say so and say what that means for your claims.
- **Side-channel campaign.** A fixed acquisition setup and a CPA run against a known key. The metric is traces to disclosure, tracked per release. A regression in that number is a real finding.
- **Firmware extraction attempt.** Can you read the image with the documented protection on? With a glitch? From the update package? From the external flash?
- **Update path tests.** Unsigned image, old signed image, truncated image, power cut mid-write, wrong device id. Each has an expected outcome.
- **Regression.** Every finding becomes a test, and the suite runs on every release like any other test.

The staff point: security claims without a campaign are marketing, and a campaign without a regression test decays in three releases.`,
    follow: ["What would you run on every release versus quarterly?", "How do you test without a lab?"],
    trap: "Describing a one-off penetration test.",
  },
  {
    id: "h-18",
    area: "digital",
    levels: ["staff"],
    q: "You must add a feature that will consume 40 percent of the remaining logic and 20 percent of the timing margin. What is your decision process?",
    why: "Engineering judgement with real constraints, and whether you can defend a no.",
    answer: `Quantify the risk before the aesthetics.

- **What the margin actually is.** 20 percent of the reported slack, at which corner, and with what uncertainty in the constraints. A number that came from an unverified constraint file is not margin.
- **What the feature costs over the product life.** Logic now, but also the verification effort, the test time, and the next feature that will not fit.
- **What the alternative is.** A second device, a firmware implementation, a reduced version of the feature, or a later revision. The honest comparison is against those, not against doing nothing.
- **Where the risk lands.** If the margin is consumed now, the next bug fix has nowhere to go. In a product with a multi-year life, that is the real cost.
- **The decision rule.** Consume margin only for a feature that is either a revenue requirement or a safety requirement, and only with a plan for the next change: a larger part, a faster speed grade, or a design that moves work off the critical path.

Then state what you would do: prototype the feature in a branch, run the full timing and utilisation report at all corners, and bring the number to the review rather than an opinion. If it does not fit, propose the alternative in the same meeting, because a no without an option is not a decision.

The staff answer is a decision with a number attached and a named owner for the risk.`,
    follow: ["What if the feature is a customer commitment?", "How would you recover the margin later?"],
    trap: "Saying yes because it fits today.",
  },
];