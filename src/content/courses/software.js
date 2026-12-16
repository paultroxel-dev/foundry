import { SOFTWARE_LESSONS_B } from "./software-b";

// The tool course. Every lesson is about the instrument, not the theory: what
// the tool is for, the five things that matter, the failure modes that waste a
// week, and an exercise that leaves evidence on disk.
const A = [
  {
    id: "sw-01",
    sources: ["knr-c", "armv7-m"],
    title: "The toolchain you are actually using",
    minutes: 16,
    summary:
      "Preprocess, compile, assemble, link. What the linker script decides, how to read a map file, and why warnings are a design document.",
    body: `Every compiled project passes through four stages, and almost every mystery build bug is one of them doing something you did not know it did.

## The four stages

- **Preprocess.** Text substitution: includes, macros, conditionals. This is why a stale header gives a type error in a file you did not edit. The output is one enormous translation unit, and printing it (-E) settles arguments about what a macro actually expanded to.
- **Compile.** C becomes assembly, then object code. This is where the optimiser lives, and where undefined behaviour turns into deleted code.
- **Assemble.** Assembly becomes an object file with sections: .text, .data, .bss, and whatever the vendor adds.
- **Link.** Objects are combined, symbols resolved, and sections placed at addresses. This is the stage that decides whether your firmware runs, and the stage people understand least.

## The linker script is the design

A linker script says where flash and RAM are, which sections go where, where the stack pointer starts, and what the vector table is. On a microcontroller it is also the thing that makes a build fail loudly when the image outgrows the part.

Two flags worth knowing:

- **--gc-sections** with -ffunction-sections -fdata-sections drops unreachable code. It is how a 400 kB library becomes a 30 kB binary. It also deletes your only reference to a constructor if you were careless with the section attributes.
- **--print-memory-usage** or the map file shows exactly what is consuming the region. Read the map when the image is bigger than expected; the answer is almost always a library or a large table, not your code.

## Read the artefacts

- **nm** lists symbols: T for text, D for initialised data, B for bss, U for undefined. A symbol in the wrong place is a linker script bug.
- **objdump -d** disassembles. Compare the disassembly of a function with the source when the optimiser does something surprising; it is faster than arguing.
- **size** gives you text, data and bss. Track it per release, because a slow leak of a few hundred bytes per commit is how products run out of flash.
- **readelf** or the vendor's tool shows the section table and the load addresses.

## Make and CMake

Make is a dependency graph with a shell attached: targets, prerequisites, recipes. The three mistakes that cost the most time are a missing dependency (a header changed and nothing rebuilt), a phony target that collides with a file name, and recursive make hiding an error.

CMake generates the build system instead of being it. Use it when the project is more than a handful of files, when you need cross-compilation with a toolchain file, or when the build must run on three operating systems. Target-based commands (target_sources, target_include_directories, target_compile_options) keep a large project honest; global include paths are how a build becomes non-reproducible.

## Treat warnings as a specification

-Wall -Wextra -Werror on a new project, and a ratchet on an old one: fix the count you have, then never let it rise. A warning you have decided to ignore should be silenced with a comment saying why, in the line above, not globally.

The specific warnings that find real bugs: -Wshadow, -Wconversion, -Wcast-align, -Wstrict-aliasing, -Wuninitialized, -Wswitch-enum. The specific flags that find bugs at runtime: -fsanitize=address,undefined on a host build, which catches in minutes what a device hides for months.

## Exercise

Take any embedded project. Build it at -O0 and -O2, then compare size and the disassembly of one function. Open the map file and find the five largest objects. Add -Wconversion and count the warnings without fixing them. Then decide, from that number, what the team's ratchet should be.`,
  },
  {
    id: "sw-02",
    sources: ["github-docs", "knr-c"],
    title: "Git as an engineering record",
    minutes: 14,
    summary:
      "Commits as reviewable units, tags that map to firmware versions, bisect as a debugging tool, and hooks that stop the mistake before it lands.",
    body: `Git is a content-addressed record of decisions. Most teams use it as a backup system, which is why their history cannot answer the only question that matters at 2 a.m.: when did this change and why.

## A commit is a reviewable unit

One idea per commit, with a message that says what changed and why it changed. The convention that survives contact with real teams is a short subject line in the imperative, a blank line, then a body explaining the reasoning and the alternative rejected. "Fix bug" is a message that guarantees someone will read the diff again later.

If a commit needs the word "and" in its subject, it is two commits.

## Tags are how firmware is identified

A release is not a branch head; it is an annotated tag, signed if you can, with the version, the hardware revision it supports and the build date. Then put the identity in the image: a generated header with the tag and a dirty flag, printed on the first boot line and readable from the field. A device that cannot tell you what it is running is a support ticket with no evidence.

## Bisect is a debugging instrument

git bisect run with a script that returns pass or fail halves the search space on every build. Two hundred commits is about eight builds. The discipline it demands is the valuable part: a test that is mechanical, and a build that does not need a human.

Use it on hardware too. Bisect the board revision, the supply voltage, the compiler flag. The logic is halving, not Git.

## Find the change, not the line

- **git log -S** (pickaxe) finds commits that added or removed a string. It answers "when did this constant appear" in one command.
- **git blame -w -C** ignores whitespace and follows moves, so it names the commit that wrote the logic rather than the one that reindented it.
- **git log -L** shows the history of a function or a line range, which is the right question for a regression in one routine.
- **git diff --stat** between two tags tells you the shape of a release before you read a single line.

## Hooks and hygiene

A pre-commit hook that formats and runs the fast tests, a commit-msg hook that enforces the message shape, a pre-push hook that runs the full suite. Keep hooks fast or people will bypass them with --no-verify, and that habit never goes away.

Ignore build outputs. Vendor third-party code in a directory you never edit, so a diff of your own code stays readable. Keep large binaries out of the history or in LFS, and remember that a firmware blob committed once lives in every clone forever.

## Branches

Trunk-based with short-lived branches is the default that works: a branch lives hours to days, is reviewed, and merges. Long-lived branches accumulate a merge you cannot review. Release branches only where you must support an older product, and then with a policy for which fixes are backported.

## Exercise

In a project you know, find a change you made six months ago and answer three questions from the history alone: what the change was, why, and what it replaced. If you cannot, fix the practice rather than the commit. Then write a pre-commit hook that fails on a debug print and confirm it stops you.`,
  },
  {
    id: "sw-03",
    sources: ["strang-linalg", "knr-c"],
    title: "MATLAB: thinking in arrays",
    minutes: 18,
    summary:
      "Column-major storage, preallocation, logical indexing, function handles, floating-point traps, and how to profile before you optimise.",
    body: `MATLAB is a language built around one data type: the array. Everything that feels slow or awkward in it comes from writing as if it were C.

## The mental model

An array is stored column-major, contiguous down each column. A loop that walks rows first touches memory with a stride and pays for it. A loop that can be replaced by an operation on a whole array disappears entirely, because the operation runs in compiled code.

Three habits that cover most of the performance gap:

- **Preallocate.** x = zeros(n,1) then fill it. Growing an array inside a loop reallocates and copies on every iteration, which turns an O(n) loop into O(n squared).
- **Vectorise the arithmetic.** Instead of looping over i and computing a(i)*b(i), write a.*b. Element-wise operators (.*, ./, .^) are the ones you want; the matrix operators mean something else.
- **Use logical indexing.** a(a > 0) = 0 replaces a loop and a branch with one operation.

## Functions, not scripts

A script shares the workspace and can be broken by a variable that already existed. A function has its own scope, a declared interface, and can be tested. Put the entry point in a function file with the same name, use local functions for helpers, and pass options as a struct or name-value pairs rather than with global variables.

Function handles (f = @(x) x.^2 + 1) are how you pass behaviour: to fzero, fminsearch, integral, ode45, or your own solver. Anonymous functions capture their workspace at creation, which is convenient and occasionally surprising.

## Floating point, the part that bites

- Never compare with ==. Use abs(a - b) < tol, with a tolerance chosen from the problem's scale, not from eps.
- eps is the gap at 1.0, not a universal tolerance. A sum of a million small numbers accumulates error proportional to the count.
- Single precision is enough for a plot and not enough for a control loop; decide per use.
- A matrix inverse is almost never the answer. Use the backslash operator for a linear solve, and understand that it chooses an algorithm based on the matrix structure.
- Condition number tells you how much of your answer is noise. cond(A) above about 1e8 in double precision means the last digits are decoration.

## Profiling before optimising

profile on, run the slow thing, profile viewer. The report tells you the line, not the function, which is where the time actually is. tic and toc around blocks give you a number in a script. Optimise the top line, then re-measure; the second-largest cost is often a surprise.

The usual wins, in order: remove the allocation inside the loop, replace the loop with a vectorised call, move repeated computation out of the loop, and only then consider a compiled language for the hot part.

## Plots that survive a report

Axis labels with units, a legend that names the configuration, a grid, and a saved figure at a resolution someone can print. set(gca, 'FontSize', 11) once at the top of the script. A plot without units is a drawing.

## Exercise

Write a function that takes a signal and a threshold and returns the indices above it, with input validation and a documented interface. Then write the same thing as a loop and as a vectorised expression, time both on a million samples, and explain the difference from the memory layout.`,
  },
  {
    id: "sw-04",
    sources: ["strang-linalg", "harris-ddc"],
    title: "Simulink: the model is the specification",
    minutes: 17,
    summary:
      "Sample time as a contract, discrete versus continuous solvers, fixed-point scaling, rate transitions, and getting from a model to C you can flash.",
    body: `Simulink is a block diagram that executes. Used well, the model is the specification the firmware is checked against. Used badly, it is a drawing that happens to simulate.

## Sample time is the contract

Every block has a sample time, and the model's behaviour depends on the relationship between them. A discrete model with a fixed step is a difference equation; a continuous model needs a solver and a step size chosen from the fastest dynamics, not from the plot looking smooth.

- **Fixed-step discrete** is what you generate code from. Choose the step from the control bandwidth and the CPU budget, and state it in the model's description.
- **Variable-step continuous** is for understanding the plant. It is a different model, and treating it as the deliverable is how simulation and hardware diverge.
- **Rate Transition** blocks are not decoration: they are where you declare that a signal crosses between sample rates, and where you choose whether it is safe to do so.

## The blocks that do the work

Unit Delay for state, Discrete Filter or Transfer Fcn for dynamics, Sum and Gain for arithmetic, Saturation for the real actuator limit, Data Store Memory for state shared between subsystems, and a MATLAB Function block when the logic is genuinely algorithmic. Use the Function block sparingly: it is opaque to the block-level tooling and it is where fixed-point mistakes hide.

## Fixed point is where simulation lies

Floating-point simulation will pass and the fixed-point build will not, for three reasons:

- **Scaling.** Each signal has a fraction length. Choose it from the range you actually expect plus margin, then check the quantisation against your accuracy requirement.
- **Overflow.** Saturate or wrap, and decide per signal. A wrap on a control output is a real actuator command.
- **Precision loss in the feedback path.** An integrator in fixed point accumulates quantisation error; that error is your steady-state offset.

Simulink's fixed-point tools report the ranges and the overflow count. Read the report rather than discovering it on the bench.

## From model to C

Embedded Coder with the ert target, a fixed-step discrete solver, and a model configured for the target's word size. Two things to verify before you trust the output: the generated code's numerical behaviour matches the model (run the same inputs through both), and the generated interface matches what your scheduler expects (one step function, one initialise, one terminate).

Keep the model and the generated code in the same repository, and regenerate in the build so they cannot drift. A hand-edited generated file is a future incident.

## Testing the model

Test Manager or a scripted harness with signal builders, plus coverage. Model-in-the-loop for the algorithm, software-in-the-loop for the generated code, hardware-in-the-loop for the timing. The three catch different bugs, and skipping the middle one is how a model that passes becomes firmware that does not.

## Exercise

Build a discrete PI controller around a first-order plant at a 1 kHz sample time, with a saturation and an anti-windup path. Log to the workspace, plot the step response, then set one signal to a fixed-point type and compare the response. Note the offset and explain it.`,
  },
  {
    id: "sw-05",
    sources: ["sedra-smith", "art-of-electronics"],
    title: "SPICE and LTspice: measuring, not drawing",
    minutes: 18,
    summary:
      "Netlist anatomy, the analyses that answer real questions, convergence failures, model honesty, and Monte Carlo instead of a single nominal run.",
    body: `A simulator answers the question you asked, exactly. Most bad simulation results are bad questions.

## The netlist is the circuit

A SPICE file is a list of devices connected to numbered nodes, plus the analyses to run. Ground is node zero, and every node needs a DC path to ground or the matrix is singular. That single rule explains a large fraction of "singular matrix" errors.

A subcircuit is a reusable block with named pins; a .model is a device's parameters. Vendor models are subcircuits with pins in a datasheet order that is not the symbol order, which is why the first thing you do with a new model is check the pin map against the datasheet.

## The analyses, and the question each answers

- **.op** — the DC operating point. Transistor bias, regulator output, quiescent current. If this is wrong, nothing else is worth running.
- **.dc** — a sweep of one source: a transfer characteristic, a threshold, a load regulation curve.
- **.tran** — behaviour in time. Step response, startup, ripple, inrush. Set the maximum timestep explicitly, or the simulator will take large steps through the thing you wanted to see.
- **.ac** — small-signal frequency response around the operating point. Stability, bandwidth, filter shape. It is a linearisation, so it tells you nothing about slew or clipping.
- **.noise** — input-referred noise, which is the analysis that finds the op-amp you chose is the wrong one.
- **.four** — harmonic content of a waveform, for distortion.
- **.step** and **.meas** — the two that turn a picture into a number. .step sweeps a parameter across runs; .meas extracts a value (rise time, peak, average) so you can tabulate and compare.

## Convergence

The solver iterates to a solution; when it fails it is usually a model or a topology problem, not a simulator bug.

- **Check the operating point first.** Most transient failures are a bad .op: a floating node, a device in an impossible state, a current source into a capacitor with no DC path.
- **Add realistic parasitics.** A wire has inductance and resistance. A capacitor has ESR. Removing them makes the circuit ideal and the solver unhappy in a different way.
- **Use initial conditions deliberately.** .ic or uic to start a switching converter at its steady state, rather than simulating ten milliseconds of startup every time.
- **Loosen tolerances for a first look**, then tighten for the real run. reltol and abstol are knobs, and using them to hide a real problem is how a simulation becomes a decoration.
- **GMIN stepping and source stepping** are the standard fallbacks. If they fix it, the circuit has a genuine DC problem.

## Model honesty

A transistor model without package parasitics will show you a clean switching edge that the board does not have. A capacitor model without ESR will show no ripple. An ideal op-amp has no slew rate, no input bias current, no output impedance. Every one of those omissions is an answer you will get wrong on the bench.

State the model's assumptions in the report, and simulate the three cases that matter: nominal, worst-case tolerance, and the corner where the design is most marginal.

## Monte Carlo instead of a nominal run

Randomise the components that vary (resistor tolerance, capacitor tolerance, transistor gain) over a few hundred runs, and measure the quantity you care about with .meas. The output is a distribution, and the design question is whether the tail is inside the specification. A single nominal run cannot answer that, and neither can three.

## Exercise

Simulate a buck converter with ESR on the output capacitor and 20 nH of package inductance in the switch path. Measure efficiency and output ripple with .meas. Then run 200 Monte Carlo trials on the feedback divider and report the 1st and 99th percentile of the output voltage.`,
  },
  {
    id: "sw-06",
    sources: ["ipc-jstd", "johnson-hsd"],
    title: "Schematic capture and PCB layout",
    minutes: 20,
    summary:
      "The netlist as the contract, symbols versus footprints, stackup and return paths, the DRC rules that matter, and a Gerber set you can actually inspect.",
    body: `Capture and layout are two tools joined by one artefact: the netlist. Everything that goes wrong between a working schematic and a working board is either the netlist being wrong or the physical layer being ignored.

## Capture

- **A symbol is not a footprint.** The symbol is the logical pin map; the footprint is the copper. A part can have three footprints depending on the package variant, and the mapping is where a wrong pin gets in.
- **ERC is a design review.** Unconnected pins, output-to-output conflicts, power pins with no driver. Every warning is either a fix or a documented exception, never a click-through.
- **Hierarchy keeps a large design readable.** Sheets with ports, one sheet per function. A flat schematic of 400 parts is a schematic nobody reviews.
- **Name nets for meaning.** SENSOR_CS, not N$142. The name is what you will read on the layout and in the firmware.
- **Design for test and debug at capture time.** Test points on every rail and on the buses you will scope, a current-sense resistor you can populate, a header for the debug port. Adding them after layout is a revision.

## Layout: the physical facts

- **The return path is the signal.** Current flows in a loop. A signal crossing a split in the reference plane has no return path under it, so it radiates and picks up. Check every high-speed trace against the plane underneath before you route anything else.
- **Stackup decides impedance.** Four layers gives you two planes and two routing layers. Six gives you more. Get the fab's actual stackup (dielectric thickness and Dk) and compute the trace width from it; a number copied from a calculator with the wrong Dk is a guess.
- **Decoupling placement beats value.** Short loop from pin to capacitor to plane. A capacitor on the other side of a plane split is not decoupling that pin.
- **Keep the noisy and the sensitive apart.** Switching supplies, crystals and radio away from the ADC and the reference. A ground plane is not a shield between two circuits on the same plane.
- **Differential pairs:** matched length, constant spacing, no split under them, and a reference plane that is continuous for the whole run.

## DRC rules that catch real faults

Clearance is the obvious one. The ones that matter more:

- **Annular ring and drill size** against the fab's capability. A via that is technically legal and at the edge of the process is a yield problem.
- **Solder mask slivers and webs** between fine-pitch pins.
- **Silkscreen over pads**, which is a cosmetic DRC in the tool and a real problem for the assembler.
- **Courtyard overlap**, which is how two parts end up physically clashing.
- **Copper to board edge**, which the router will violate.

## Footprints, and the one hour that saves a revision

Verify every new footprint against the datasheet land pattern (or IPC-7351) before layout: pin 1 orientation, pitch, pad size, courtyard, and the paste layer. Print the footprint at 1:1 and place the physical part on it. This is the single highest-return hour in the whole flow.

## Outputs

Gerbers (one file per layer, with the drill file), a drill map, an assembly drawing with reference designators, a pick-and-place file, and fab notes stating the stackup, the finish, the impedance targets and the tolerance. Then open the Gerbers in an independent viewer and look at every layer; exporting is not the same as being correct.

## Exercise

Take a small open reference design. Run ERC and DRC, list every warning and classify it as fix or exception. Check three footprints against their datasheets. Then export the Gerbers and inspect the top copper and the drill file in a viewer, looking for a missing via or a plane split under a signal.`,
  },
  {
    id: "sw-07",
    sources: ["harris-ddc", "ipc-jstd"],
    title: "Mechanical CAD for electronics people",
    minutes: 16,
    summary:
      "Fully constrained sketches, feature order, tolerances and fits, DFM for the process you are actually using, and the export formats that do not lose the design.",
    body: `You do not need to be a mechanical engineer to design an enclosure. You do need to know which decisions the part cannot recover from.

## Parametric modelling

A model is a sketch with constraints, turned into a solid by a feature, then another feature. The sketch is where the intelligence lives:

- **Fully constrain every sketch.** A sketch with a free degree of freedom will move when you change a dimension, and the failure appears three features later.
- **Dimension from a datum**, not from whatever edge was nearest. The datum is the thing that also exists on the drawing and on the mating part.
- **Name the parameters.** BOARD_W, WALL, CLEARANCE. A model with 40 unnamed dimensions is a model nobody can edit, including you in six months.
- **Order features so the model can be changed.** Fillets last, holes before the fillet that would otherwise swallow them, and the master sketch (the PCB outline) driving the rest.

Top-down modelling is the right default for an enclosure: import the board outline as a sketch, derive the cavity from it, then the walls from the cavity. When the board changes by a millimetre, the enclosure follows.

## Tolerances and fits

A nominal dimension is a wish. What matters is the pair:

- **Clearance fit** for anything that must slide or be assembled by hand.
- **Interference fit** only where you intend to press, and only with the material and process that can hold it.
- **GD&T** exists because a drawing with plus-or-minus on every dimension cannot express "these two holes must be coaxial". Datum, position, flatness. Learn the three symbols you will actually use rather than all fourteen.

For an enclosure, the tolerances that bite are the PCB thickness (plus or minus ten percent on some laminates), the connector height, and the print or machining tolerance of the case itself. Design the clearance from the sum, not from a single datasheet typical.

## DFM: the process decides the rules

- **FDM printing:** minimum wall 1.2 mm for strength, no unsupported overhangs beyond 45 degrees, holes print undersize (drill or design a pilot), and layer lines are a sealing problem.
- **SLA:** finer detail, more brittle, and it creeps under load.
- **CNC:** internal corners have a tool radius, so a square pocket needs a relief. Deep pockets need tool access.
- **Sheet metal:** bend radius, bend relief, hole distance from a bend, and a flat pattern the shop can actually make.
- **Injection moulding:** draft on every vertical face, uniform wall thickness, no thick sections that sink, and the tool cost means you get one revision to be right.

## Export and interchange

- **STEP** for mechanical interchange: solids, exact geometry, what the other CAD package will read.
- **STL or 3MF** for printing: a tessellation, so the file is only as accurate as the chord tolerance you chose.
- **DXF** for a 2D outline going into a laser or a sheet metal shop.
- **A drawing** with the dimensions that matter, the material, the finish and the tolerances. A model without a drawing is an invitation for someone to guess.

## Exercise

Import a board outline (DXF or a measured sketch), model a two-part enclosure with a snap fit, a light pipe pocket and a connector cut-out. Fully constrain every sketch, then change the board width by 3 mm and confirm the whole model updates. Export STEP and STL, and check the STL in a slicer before anyone prints it.`,
  },
  {
    id: "sw-08",
    sources: ["harris-ddc", "wakerly"],
    title: "HDL and FPGA tools",
    minutes: 20,
    summary:
      "Blocking versus non-blocking, the latches synthesis infers, constraints that lie, and a simulation flow fast enough to run on every commit.",
    body: `An FPGA flow is four tools pretending to be one: synthesis, place and route, static timing, and simulation. Each has its own failure mode, and the first two are where designs die quietly.

## Verilog, the two rules that matter

- **Non-blocking assignments in sequential logic.** always @(posedge clk) q <= d. Blocking assignments in a clocked block create a simulation that does not match the hardware, because the simulator executes in order and the flops do not.
- **Combinational logic with a complete assignment.** always @* with a default, or an assign. An incomplete case or if creates a latch, which synthesis will happily infer and which will then fail timing in a way that is hard to read.

Two more, learned the hard way:

- **One clock per always block.** Two clocks in one block is not a dual-clock design, it is a simulation artefact.
- **Never initialise a signal and expect it in hardware.** Initial values work in simulation and in some FPGAs at configuration; they are not a reset.

## Simulation before synthesis, always

A self-checking testbench: drive the inputs, assert the outputs, print a pass or fail, and end the simulation on failure. A testbench that prints a waveform for a human to inspect is not a test.

- **Verilator** compiles Verilog to C++ and runs thousands of times faster than an event simulator. It is the right tool for a regression suite in CI.
- **cocotb** lets you write the testbench in Python against the same design, which is faster to write and easier to maintain than a Verilog testbench.
- **Formal** (SymbiYosys and similar) proves properties over all inputs rather than the ones you thought of. Even a handful of assertions on a state machine catch the case you never simulated.

## Synthesis and constraints

- **Constraints are the specification of the board.** A clock that is not declared is not timed. An input delay that was guessed is a timing claim with no evidence. Every constraint should trace to a datasheet number or a measurement.
- **False paths and multicycle paths are assertions.** Each one says "this path cannot fail". Write down why, next to it, or the next person will add another to silence a warning.
- **Read the timing report, not the green tick.** Slack on the worst path, the clock that path belongs to, and the uncertainty the tool assumed. A comfortable slack with a wrong constraint is worse than a tight one with a correct constraint.
- **Utilisation is a risk metric.** A design at 85 percent logic utilisation will place differently on every build and occasionally fail timing for no visible reason.

## The flow, end to end

1. Simulate with a self-checking testbench.
2. Synthesise and read the resource report; unexpected memory or DSP inference usually means a coding pattern, not a tool bug.
3. Implement, then read the timing summary at the corners you care about.
4. Run a post-route simulation of the critical paths if the design is fast enough for it to matter.
5. Program the device and test the interface with real signals, because static timing does not model the board.

## Exercise

Write a UART transmitter with a parameterised baud divisor. Write a self-checking testbench that transmits three bytes and checks the serial line's timing, run it under Verilator, then synthesise it for any FPGA and read the timing report. Add one assertion on the state machine and run it through a formal tool.`,
  },
];

export default {
  id: "software",
  track: "craft",
  title: "Engineering Software",
  short: "Engineering Software",
  blurb:
    "The instruments the work actually happens in: the toolchain and the linker script, Git as a record, MATLAB and Simulink, SPICE, schematic and PCB capture, mechanical CAD, the FPGA flow, Ghidra and the reversing tools, debug probes, logic analysers, Python, packet capture, FEA, and the documents that carry all of it. Each lesson is the tool, its five decisions, its failure modes, and an exercise that leaves evidence on disk.",
  level: "All levels",
  icon: "terminal",
  accent: "azure",
  prereq:
    "A computer, a project you can break, and the willingness to read a manual instead of a tutorial",
  lessons: [...A, ...SOFTWARE_LESSONS_B],
};