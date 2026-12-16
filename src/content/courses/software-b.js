// The second half of the tool course: the reversing bench, the measurement
// bench, and the software that turns a week of work into a document.
export const SOFTWARE_LESSONS_B = [
  {
    id: "sw-09",
    sources: ["practical-re", "armv7-m"],
    title: "Ghidra: from a blob to readable C",
    minutes: 20,
    summary:
      "Import at the right base address, let analysis do the boring half, then use types and names until the decompiler stops guessing.",
    body: `Ghidra is free, scriptable and has the best decompiler you can get without paying. It is also easy to use badly, which is why people conclude it is worse than it is.

## Import is the whole game

Two inputs decide whether the rest of the session is productive:

- **Processor and language.** For a Cortex-M image it is ARM Cortex, little endian, Thumb. Getting the language wrong produces plausible nonsense.
- **Base address.** Firmware linked for 0x08000000 must be loaded at 0x08000000, or every pointer and every literal pool is wrong. You can get the base from the vector table (the reset vector points into the image), from the update package header, or from the memory map in the reference manual.

Then look at the memory map view: the vector table at the start, code after it, a data region, and a high-entropy region that is compressed or encrypted. That map is your plan for the next hour.

## Analysis, then types

Auto-analysis finds functions, resolves references and recovers some strings. What it cannot do is tell you what anything means. That is your work, and it is mostly typing:

- **Rename functions** as soon as you know what they do. A list of FUN_08001a2c is a list you will re-read five times.
- **Apply types.** Define the register block as a struct with the offsets from the reference manual, apply it to the pointer, and the decompiler turns a wall of casts into readable field accesses. This single step is the difference between usable and unreadable output.
- **Fix signatures.** Set the calling convention and the parameter types on the functions you have identified; the decompiler propagates them outward.
- **Use the cross-references.** Xrefs to a string give you the error path; xrefs to a peripheral base give you the driver; xrefs from the vector table give you the interrupt handlers, which name their peripherals by behaviour.
- **Apply the vendor headers.** An SVD file or a linker map can populate the peripheral names and addresses in one import instead of an afternoon of renaming.

## The decompiler is a model, not the truth

It reconstructs C from data flow. It gets the semantics right and the types wrong. Three habits keep you honest:

- **Check the assembly** for anything security relevant: the comparison, the loop bound, the branch you care about. The decompiler can render a conditional move as an if, which changes what a fault can skip.
- **Watch for undefined behaviour in the original.** Optimised code often has no clean C equivalent, and the decompiler's version will look stranger than the source did.
- **Never trust an inferred struct layout** without checking the offsets in the disassembly.

## Scripting and headless work

Ghidra's scripting is Java or Jython, and the API is the same one the UI uses. Three scripts worth writing early: list all functions with their call counts, find all references to a given address, and export a call graph. The headless analyser (analyzeHeadless) runs a project and a script from the command line, which is how you batch-process forty firmware images instead of forty.

## Version tracking

Ghidra's version tracking matches functions between two binaries so a diff is about meaning, not addresses. For firmware work this is the highest-value feature in the tool: two releases, matched functions, and the changed ones are your reading list.

## Exercise

Import a Cortex-M firmware image at its real base address. Find main from the vector table, identify the UART transmit routine by its string cross-references, define the peripheral struct from the reference manual, and export the decompiled main to a text file with a script. Then import the next version and list the functions that changed.`,
  },
  {
    id: "sw-10",
    sources: ["practical-re", "cwe-top25"],
    title: "IDA, radare2 and Binary Ninja: picking the right one",
    minutes: 16,
    summary:
      "Signatures, scripting APIs, debugger integration, and a workflow that uses each tool for what it is genuinely best at.",
    body: `These are three different products with three different centres of gravity. Choosing badly costs days; combining them properly costs an hour of setup.

## IDA

The reference implementation, and still the strongest at:

- **Library signatures (FLIRT).** It recognises statically linked standard libraries and names thousands of functions instantly. On a firmware with mbedTLS or a vendor SDK, this changes the job from archaeology to reading.
- **Debugger integration.** Local and remote debugging, including GDB stubs, with the decompiler live over the target. Watching a function execute with names applied is the fastest way to understand it.
- **Type libraries and structures** across a large database, which scale better than any other tool for a months-long project.

The cost is licence and price. If you have it, it is usually the right tool for a long engagement.

## radare2 and rizin

Free, scriptable, and built to be driven from a shell or a script. Its strengths are batch work and automation: r2pipe gives you a pipe to the analysis engine from Python, so a script can enumerate functions, disassemble, and write a report without a GUI. It reads almost any format, runs on anything, and its visual mode is fast for a quick look. The decompiler plugins are usable and not as good as Ghidra's.

Use it for: bulk triage, CI checks on a firmware image, quick inspection on a machine where you cannot install anything, and scripted extraction.

## Binary Ninja

A modern API and an intermediate language (BNIL) designed for analysis rather than display. If your work involves writing a custom analysis (data-flow, taint, a pattern matcher over lifted code), the API is the reason to choose it. The decompiler is good, the UI is fast, and the headless mode is clean.

## A workflow that uses all three

1. **Triage in Ghidra** (free, good decompiler): identify the architecture, the base address, the functions, and the interesting strings.
2. **Move to IDA** when you need library signatures, or a debugger attached with names, or a database you will live in for weeks.
3. **Automate in r2pipe or Binary Ninja** when the task is "for each of these two hundred images, extract this function".
4. **Diff with version tracking** rather than by eye, whichever tool you have.

## Scripting that pays for itself

- Rename every function that calls a logging routine, and tag it.
- Extract all string references with their address, into a spreadsheet you can sort.
- Find every call to the flash write routine; that is the update path.
- Patch a conditional branch in memory to test a hypothesis, and record the offset so the patch is reproducible.

Patching in memory to test a hypothesis is legitimate analysis, and it is much faster than re-flashing. Keep a table of patches so the result is reproducible.

## Exercise

In one binary, do the same task in two tools: list every function that references a specific error string, with its address. Time both. Then write a script in the faster one that does it across ten images and writes a CSV.`,
  },
  {
    id: "sw-11",
    sources: ["armv7-m", "intel-sdm"],
    title: "Debug probes, OpenOCD and GDB",
    minutes: 18,
    summary:
      "SWD versus JTAG, what a breakpoint actually costs, watchpoints on a no-MMU part, and decoding a fault that already happened.",
    body: `A debug probe is the difference between a device that reports its state and a device you guess about. The tooling is fiddly once and then it is the fastest instrument on the bench.

## The physical layer

- **SWD** is two wires (clock and data) plus ground and often reset. It is the default: fewer pins, and it is what the vendor's header is wired for.
- **JTAG** is four or five wires, supports multi-drop through a scan chain, and is still what some older parts and some boundary-scan tests require.
- **Speed is a negotiation.** Start slow (100 to 500 kHz) and raise it once the connection is stable. A long ribbon cable at high speed is an intermittent connection, and intermittent connections during flashing are how parts get bricked.

## The software stack

A probe talks to a server, and GDB talks to the server:

- **OpenOCD** is the general one: a config file per board, a target config, and a GDB server on a port. Read the config rather than copying it blindly; the adapter speed and the reset configuration are where most failures are.
- **pyOCD** is a Python-native alternative with a good command line and a usable API.
- **probe-rs** is the modern Rust toolchain with a clean CLI and a GDB server.
- **Vendor IDE debuggers** wrap one of the above and hide the configuration, which is convenient until it fails.

## Breakpoints, watchpoints and their cost

- **Hardware breakpoints** are limited (often four to six on a Cortex-M) and use a comparator. Use them for code that lives in flash.
- **Software breakpoints** replace an instruction with a trap. They do not work in flash without the debugger doing a patch dance, and they change timing, which matters when the bug is timing.
- **Watchpoints** fire on a memory access, not an address execution. On a no-MMU part this is the only way to find who wrote a variable, and it is the single most useful feature in this lesson.
- **Conditional breakpoints** are evaluated by the debugger, so the target runs at full speed until the condition holds. On a slow link, prefer a condition over a manual filter.

## Output without a UART

- **Semihosting** lets the target's printf reach the debugger. It is slow and it blocks, so it is for bring-up, not for a running system.
- **ITM and SWO** stream trace and printf over the debug pins at speed. Cheap on Cortex-M, and worth the setup.
- **RTT** (in J-Link and clones) uses a ring buffer in RAM that the debugger polls. No extra pins, minimal intrusion, works at speed.
- **A ring buffer in retained RAM** dumped on demand is the technique that survives a crash and a power cycle.

## Decoding a fault that already happened

When a Cortex-M takes a HardFault, the core has stacked the registers. Read them:

1. **The stacked frame** at the fault's stack pointer: R0, R1, R2, R3, R12, LR, PC, xPSR. The PC is the instruction that faulted, and the LR tells you whether it was in an interrupt.
2. **The fault status registers**: CFSR for the cause (bus fault, memory management, usage fault), HFSR for the escalation, MMFAR for the address that faulted, BFAR for a bus fault address. Read them before doing anything else; they name the mechanism.
3. **The stack pointer used.** MSP or PSP tells you whether the fault was in a task or in an interrupt.
4. **Then the symbol.** Look up the PC in the map file. A fault inside memcpy with a misaligned pointer looks very different from one inside an ISR with a null base address.

## RTOS awareness

With an RTOS-aware GDB script you can list threads, switch to a task's stack, and print per-task state. Without it, you are looking at one stack pointer and guessing. Get this working early; it is the difference between debugging a task and debugging a scheduler.

## Exercise

Attach to a target, set a watchpoint on a global that changes unexpectedly, and capture the backtrace when it fires. Then deliberately trigger a HardFault (dereference a null function pointer) and decode CFSR, HFSR, MMFAR and the stacked PC without using the IDE's decode.`,
  },
  {
    id: "sw-12",
    sources: ["tektronix-scope", "nxp-i2c"],
    title: "Logic analysers and protocol decoders",
    minutes: 14,
    summary:
      "Sample rate versus bandwidth, triggering on the failure, decoding a bus, and writing a decoder for the protocol nobody wrote one for.",
    body: `A logic analyser records digital states. It is the instrument that turns "the bus is broken" into a byte sequence with a timestamp.

## Sample rate is not bandwidth

The rule that keeps you honest: sample at least four times the fastest edge you need to see, and preferably ten. A 24 MS/s analyser cannot resolve a 12 MHz clock with any confidence, and a capture that shows a clean square wave at that rate is aliasing, not evidence.

Two more properties matter as much:

- **Threshold.** The analyser decides high or low against a voltage. A 1.8 V signal into a 3.3 V threshold reads as constant low, and the capture looks like a dead bus.
- **Memory depth versus duration.** 8 channels at 100 MS/s for 1 second is 100 million samples per channel. The tool will reduce the rate for you, silently. Know which number you traded.

## Grounding and probing

Clip the ground lead to a ground point near the signal, not to the bench. A long ground return adds inductance and rings on every edge, which the analyser then reports as a signal problem. For anything fast, a flying lead is not good enough; use a proper probe or a header with a short ground.

## Triggering is the whole skill

An untriggered capture of a failure that happens once a second is a capture of nothing. Set the trigger on the condition, not on the symptom:

- **Edge or level** for a single event.
- **Pattern** for a combination of lines: chip select low while the clock is idle.
- **Protocol** for a value on the bus: address 0x50 with a read bit.
- **Sequence** for A followed by B within a time window: the reset released before the supply was stable.
- **External trigger** from a firmware GPIO. Adding one line of instrumentation to the firmware is often faster than finding the pattern.

## Decoders

Built-in decoders for I2C, SPI, UART, CAN and USB turn edges into transactions. Use them, then check the settings: bit order, clock polarity, and the address width. A decoder configured with the wrong SPI mode produces confident garbage.

When the protocol has no decoder, write one. sigrok decoders are short Python classes with a decode generator; you annotate ranges and emit protocol rows. A 40-line decoder for a proprietary sensor protocol pays for itself the first time the sensor misbehaves, and it becomes part of the team's tooling.

## What a capture does not tell you

- **Timing at the edge.** A logic analyser has no rise time. If the question is signal integrity, you need a scope with an analogue channel.
- **Anything about the supply.** A droop that resets the part appears as a gap in the capture, and the cause is invisible without an analogue trace.
- **Whether the device agreed.** An acknowledge bit is a fact; a register value that "should have" been written is an inference. Read back and confirm.

## Exercise

Capture an I2C transaction between an MCU and a sensor, decode it, and identify the register write and the read that follows. Then capture the same bus while the device is failing to respond, and use the decoder to prove whether the address was acknowledged. Finally, write a minimal decoder for a two-wire protocol you use, and run it on a real capture.`,
  },
  {
    id: "sw-13",
    sources: ["knr-c", "dowd-art"],
    title: "Python on the bench",
    minutes: 16,
    summary:
      "NumPy for arrays, pandas for logs, matplotlib for figures, and the small amount of serial and SCPI plumbing that automates a measurement.",
    body: `Python is the glue between the instruments and the report. The value is not the language; it is that a measurement becomes a script you can run again.

## Arrays, not loops

NumPy arrays are typed and contiguous, so an operation on the whole array runs in compiled code. The habits that matter:

- **dtype is a decision.** int32 overflow in a computation that should be float is a real bug, and NumPy will warn or silently wrap depending on the version and the setting.
- **Vectorise.** An index expression (a[a > 0]) or a whole-array operation replaces the loop. If a loop is unavoidable, keep the work inside it minimal.
- **SciPy is where the engineering lives.** signal.butter and lfilter for filters, signal.find_peaks for edges, optimize.curve_fit for a model, interpolate for resampling, stats for the distributions you will actually use.

## Logs and CSVs

pandas earns its place the moment you have a capture with a timestamp column:

- read_csv with parse_dates, then groupby to summarise by device or by run.
- pivot_table to turn a long log into a table you can read.
- A merge between a test log and a serial-number list is how you find that the failures cluster on one assembly batch.

For firmware work, the pattern that pays: every unit writes a CSV with a header, and the analysis script takes a directory of them and produces one figure and one table. That script is the deliverable.

## Plots that survive review

- **Subplots with shared axes** for a multi-channel measurement.
- **Units in the axis label**, not in the caption.
- **Log scale** where the quantity spans decades; a linear axis hides the noise floor.
- **savefig with dpi=200 and a tight bounding box**, so the figure in the report is not a screenshot.
- **The same script that produces the figure produces the numbers** in the table. If you type a number from a plot into a report, you have created a transcription error waiting to be found.

## Instruments

- **pyserial** for the UART: read with a timeout, never read() without one, and buffer until a delimiter rather than assuming a packet arrives whole.
- **pyvisa** for SCPI instruments: a resource string, a write of the command, a query of the value. Set the timeout explicitly; a scope that does not answer will hang the script otherwise.
- **subprocess** for the toolchain: flashing, running the analyser, checking the exit code. Always check the exit code.

## Scripts versus notebooks

A notebook is for exploration: load, look, plot, change your mind. A script is for anything that must run again, in CI, or on someone else's machine. The transition is the moment you know what the analysis is; write the script then, and keep the notebook as the record of how you got there.

## Exercise

Write a script that reads a directory of CSV captures, computes rise time and overshoot per file, writes a summary CSV, and saves one figure with all the traces. Then add a serial-port mode that runs the same measurement live and appends to the CSV.`,
  },
  {
    id: "sw-14",
    sources: ["privacy-guides", "tor-design"],
    title: "Wireshark and packet capture",
    minutes: 14,
    summary:
      "Capture filters versus display filters, tshark for automation, why TLS is not a wall but a lock with the key next to it, and the USB captures nobody thinks to take.",
    body: `Wireshark is the instrument for anything that goes over a network, including the ones inside your own product.

## Capture first, filter second

- **Capture filters** (BPF syntax) are applied by the kernel and decide what is recorded. host 192.168.1.10 and port 502. Use them to reduce volume, not to express your question.
- **Display filters** are applied to what you captured. ip.addr == 10.0.0.5 && tcp.port == 443. They are what you iterate on.
- **Ring buffers** for a long-running capture: N files of M megabytes. A failure that happens once an hour needs a capture that was already running.

Confusing the two syntaxes is the most common Wireshark mistake: a display filter typed into the capture box silently captures nothing.

## Reading a conversation

Right-click a packet, Follow TCP or UDP stream, and read the exchange as text. This answers "what did the device actually send" in a way that a log cannot, because the log is the device's opinion.

Then use the statistics views: Conversations for who is talking to whom, IO Graph for the shape over time, Expert Information for retransmissions, resets and malformed packets. A device that works but retransmits constantly is a device with a bug you have not noticed yet.

## TLS

You cannot decrypt TLS without the keys. The legitimate options are:

- **A key log file** from the client or the server, which Wireshark reads to decrypt the session. This is how you debug your own product's TLS.
- **A proxy** with a trusted certificate on the client, for a device you control.
- **The server's private key**, only for RSA key exchange, which modern stacks do not use.

The practical consequence: capture metadata (timing, sizes, endpoints, handshake) and instrument the endpoints for the content. A capture that shows a TLS handshake failure is often enough on its own: look at the alert, the cipher list, the certificate dates.

## The captures nobody thinks of

- **USB** via usbmon on Linux or USBPcap on Windows, which is how you reverse a vendor protocol from its own driver.
- **Bluetooth and 802.15.4** with the right hardware, decoded by Wireshark's dissectors.
- **Loopback and internal interfaces** on the device itself, if it runs an OS.
- **A tap on a serial line** captured by a logic analyser and imported, when the protocol is framed on a UART.

## Automation with tshark

tshark -r capture.pcap -Y "dns" -T fields -e dns.qry.name writes the extracted fields to a file. That is how a capture becomes a test: run the capture, extract the fields, assert on them, in CI, with no human reading a GUI.

## Exercise

Capture a DHCP exchange from a device on your network. Extract the requested and assigned addresses with tshark into a CSV. Then set a display filter that shows only the retransmissions, and explain what would cause them.`,
  },
  {
    id: "sw-15",
    sources: ["griffiths-em", "taylor-mechanics"],
    title: "FEA and CFD: simulation with a grain of salt",
    minutes: 16,
    summary:
      "Meshing, boundary conditions, singularities that never converge, and the hand calculation you do first so you know what the answer should be.",
    body: `A finite element solver discretises a partial differential equation on a mesh. It will give you a number for any input, including the wrong one. The skill is knowing which numbers to believe.

## Before you touch the tool

Do the hand calculation. A beam's deflection, a plate's stress concentration, a resistor's power dissipation, a thermal resistance. Order of magnitude is enough. Without it you cannot tell a converged wrong answer from a right one, and the tool is very good at producing plausible wrong answers.

## The mesh

- **Refine where the gradient is.** A uniform mesh wastes elements in the quiet regions and misses the interesting ones.
- **Boundary layers for fluids.** The first cell height is set by the wall treatment; getting it wrong makes every downstream number wrong.
- **Mesh independence.** Refine until the quantity of interest stops changing by more than your tolerance (a few percent), and report the study. A single mesh is not a result.
- **Element type and order.** Linear tetrahedra are stiff; quadratic are better for stress. A coarse linear mesh under-predicts deflection and over-predicts stiffness, which is a systematic error, not noise.

## Boundary conditions are where models fail

The most common errors, in order:

1. **Wrong constraint.** A fixed face where the real part is bolted and can slip. A pin where it is welded. Constraints add stiffness; an over-constrained model is always stiffer than reality.
2. **Missing symmetry.** Half a model with a symmetry plane is fine, and half a model without one is a different problem.
3. **Load applied to a point.** A point load on a solid creates an infinite stress. Distribute it over the real contact area.
4. **Ignoring contact.** Two parts touching is not two parts merged. Contact is nonlinear and it is where the interesting failure usually is.
5. **Wrong material.** Temperature-dependent modulus, anisotropy in a laminate or a printed part, and a plastic that yields at the stress you are applying.

## Singularities

Stress at a sharp internal corner is infinite in the mathematical model. Refining the mesh there makes the number grow without bound, and no mesh is converged. The answers:

- **Round the corner** in the model, as the real part is, and read the stress at a defined distance.
- **Use a nominal-stress approach**: extract the force, apply a handbook stress concentration factor.
- **Report the trend**, not the peak: the difference between two designs at the same mesh is meaningful even when the absolute value is not.

## Thermal and multiphysics

A thermal model needs the right boundary conditions more than the right mesh: convection coefficients from a correlation, radiation with an emissivity you can defend, and contact resistance between surfaces. A thermal simulation with an optimistic convection coefficient is a marketing document.

## Tools

ANSYS and COMSOL for the full-featured work; Elmer and CalculiX for open source; FreeCAD's FEM workbench for a quick look at a part you already modelled; OpenFOAM for fluids when you can write a case directory. The tool matters less than the mesh study and the boundary conditions.

## Exercise

Model a plate with a central hole under tension. Run three mesh densities and record the peak stress. Compare to the analytical stress concentration factor for the geometry. Then round the corner and repeat, and explain why the peak is now bounded.`,
  },
  {
    id: "sw-16",
    sources: ["nist-ssdf", "github-docs"],
    title: "Documents that carry the work",
    minutes: 15,
    summary:
      "LaTeX for the report, Markdown for the note, notebooks for the analysis, and the rule that every number in a document comes from a script.",
    body: `Engineering output is a document. The test report, the design review, the failure analysis, the disclosure. If the document cannot be checked, the work cannot be trusted.

## Match the tool to the lifetime

- **Markdown** for notes, READMEs, runbooks and anything that lives next to the code. It diffs well and it renders everywhere.
- **LaTeX** for anything with equations, numbered figures, cross-references and a bibliography: reports, papers, datasheets, disclosure write-ups. It is not about beauty, it is about structure that survives revision.
- **A notebook** for the analysis itself, where the plot and the code that made it belong together.
- **A spreadsheet** for a quick table you will throw away. Not for anything that must be reproduced.

## The rule that makes a report trustworthy

Every number in the document comes from a script, and the script is in the repository.

- Plots are generated by the analysis script into a figures directory, and the document includes the file. No screenshots of a scope.
- Tables are generated from the same CSV. If you type a value, you have created a transcription risk with no benefit.
- The build is one command: run the analysis, then build the document. That is the definition of reproducible.

When someone asks where a number came from, the answer is a command, not a memory.

## The structure of a test report

1. **What was tested**, with the exact firmware tag, hardware revision and instrument calibration dates.
2. **The method**, including the setup, the measurement uncertainty and the conditions.
3. **The results**, as figures and tables, with the acceptance criteria stated before the numbers.
4. **The deviations.** What did not go to plan, what was substituted, what remains unverified.
5. **The conclusion**, in one paragraph, that a manager can act on.

The deviations section is what separates an engineer's report from a marketing page. A report with no deviations is a report where nobody looked.

## Figures

- Vector output (PDF) for anything with lines; raster only for a photograph.
- Font size large enough to survive being printed at half size.
- Every axis labelled with a unit; every legend naming the configuration.
- A caption that says what the reader should notice, not just what the figure is.

## Diagrams

Schematics from the CAD tool, exported as PDF. Block diagrams from draw.io or TikZ, kept as source next to the document. A block diagram that exists only as a PNG in a slide is a diagram you will redraw badly in six months.

## Version control for documents

A LaTeX project in Git, with the figures generated and ignored, and the source committed. Tag the version you sent to a customer. A document that exists only as a final PDF cannot be corrected when a reviewer finds an error, and there is always an error.

## Exercise

Write a one-page test report for a measurement you have actually taken. Generate the figure and the table from a script, reference both from the document, build it with one command, and tag the commit. Then find one number you typed by hand and replace it with a generated value.`,
  },
];