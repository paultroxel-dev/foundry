// Electrical engineering, cut down to what a hardware security person needs and
// no further. Each lesson names the full theory, then the working subset.

export const ELECTRICAL = {
  id: "electrical",
  title: "Electrical engineering",
  short: "EE",
  accent: "amber",
  dek: "From charge to op-amps, with the bench version of every concept and a clear line around what you can skip.",
  why: "You cannot glitch a rail you do not understand, and you cannot trust a measurement you do not know the loading of. This subject is where 'it reads 3.3 V' stops being an answer.",
  modules: [
    {
      id: "basics",
      title: "The basics that never stop mattering",
      dek: "Charge, voltage, current, resistance and the networks they form.",
      lessons: [
        {
          id: "charge-voltage-current",
          title: "Charge, voltage, current and ground",
          minutes: 13,
          summary:
            "What voltage physically is, why ground is a choice, and why every measurement is a difference.",
          body: `## The definitions, precisely

- **Charge** (coulombs) is the quantity of electrons. It is conserved.
- **Current** (amperes) is charge flowing per second: 1 A = 1 C/s.
- **Voltage** (volts) is energy per unit charge — a difference in potential between two points. It does not exist at a point, only between points.
- **Power** (watts) is energy per second: P = VI.

That last sentence about voltage is the one people skip, and it is the source of most measurement confusion. A "3.3 V rail" means 3.3 V between that node and whatever the circuit calls ground.

## Ground is a convention, and a wire

Ground is the reference node you measure everything against. In a battery circuit it is the negative terminal. On a board it is the copper plane. On a scope it is the clip on the probe.

Critically: ground is also a conductor with resistance and inductance. Two "ground" points a few centimetres apart can differ by hundreds of millivolts during a switching transient, and that difference is a real signal your probe will pick up. This is ground bounce, and it is why a scope probe with a long clip lead shows spikes that are not in the circuit.

## Current flows in loops

Every current has a return path. If the return path is long or narrow, it has inductance, and \`V = L·dI/dt\` turns a fast edge into a voltage spike on the ground network. Good layout is mostly about giving return currents a short, wide path home.

## Where this bites

Measuring voltage with the meter's black lead somewhere arbitrary. If the black lead is not on the same reference as the circuit, the reading is the difference between two unrelated nodes.`,
          essential: [
            "Voltage is always a difference between two points; ground is the reference you chose.",
            "Current is charge per second and always returns through a path.",
            "Ground is a real conductor: two ground points can differ during fast switching.",
            "Every measurement needs a shared reference or it is meaningless.",
          ],
          skip: "Electrostatics, field energy derivations, and the physics of drift velocity.",
          applies: ["scope-playground"],
        },
        {
          id: "resistance-power",
          title: "Resistance, Ohm's law and power",
          minutes: 13,
          summary:
            "V = IR, the three power formulas, and picking a resistor that will not burn.",
          body: `## Ohm's law

\`V = I·R\`. One equation, three rearrangements, and it covers most of what you will ever calculate.

## Power, three ways

\`\`\`
P = V·I        P = I²R        P = V²/R
\`\`\`

All three are the same fact. Which you use depends on what you know. Sizing a series resistor for an LED: you know the voltage across it, so use \`P = V²/R\`. Checking a shunt: you know the current, so \`P = I²R\`.

## A worked example

An LED with a 2.0 V forward drop, running from 3.3 V, wanting 5 mA:

\`\`\`
R = (3.3 - 2.0) / 0.005 = 260 Ω  → use 270 Ω
P = (1.3)² / 270 = 6.3 mW        → any 0603 resistor is fine
\`\`\`

Now a shunt for measuring current: 0.1 Ω carrying 500 mA.

\`\`\`
V = 0.1 × 0.5 = 50 mV
P = 0.5² × 0.1 = 25 mW
\`\`\`

50 mV is small enough not to disturb a 3.3 V rail and large enough to measure. That trade — drop versus resolution — is the whole art of current sensing.

## Tolerances and temperature

A 5% resistor at 3.3 V can be 5% off, which matters when you are computing whether a rail is in spec. Carbon film drifts with temperature; metal film is better. For anything measuring, use 1% or better and check the tempco in the datasheet.

## Where this bites

Forgetting the resistor's own dissipation when it is doing real work. A 1/4 W resistor at 300 mW runs hot, drifts, and eventually fails open — which in a security device may be a denial of service, and in a glitch rig is a fire.`,
          essential: [
            "V = IR covers series resistors, dividers, shunts and LED sizing.",
            "P = VI = I²R = V²/R; use the form whose two quantities you know.",
            "A shunt trades voltage drop for measurement resolution.",
            "Check dissipation, not just resistance: a quarter-watt part at 300 mW fails.",
          ],
          skip: "Superposition by hand for more than three sources, and resistor network theorems beyond dividers.",
          applies: ["wiring-canvas", "scope-playground"],
        },
        {
          id: "networks-kirchhoff",
          title: "Series, parallel, KVL and KCL",
          minutes: 14,
          summary:
            "Combining resistors, and the two laws that let you solve any network without intuition.",
          body: `## Series and parallel

\`\`\`
series:    R = R1 + R2          same current through both
parallel:  1/R = 1/R1 + 1/R2    same voltage across both
           R = (R1·R2)/(R1+R2)  the two-resistor shortcut
\`\`\`

Two equal resistors in parallel give half. Ten in parallel give a tenth. A capacitor is the opposite way round: parallel adds, series divides.

## Kirchhoff's voltage law

Around any closed loop, the voltages sum to zero. In practice: the sum of drops equals the supply. This is conservation of energy, and it is how you find an unknown node voltage.

## Kirchhoff's current law

At any node, currents in equal currents out. This is conservation of charge, and it is how you find an unknown branch current.

## Solving without cleverness

Label every node with an unknown voltage, write KCL at each, solve the linear system. Two nodes is mental arithmetic; four is linear algebra. You almost never need to do this by hand in the field, but you do need to recognise when a reading implies the network is not what the schematic says.

## Where this bites

Assuming a load is not there. A divider designed for 1.65 V from 3.3 V with two 10 kΩ resistors is 1.65 V only into an open circuit. Put a 10 kΩ load across the bottom resistor and you get 1.1 V. That is loading, and it is the next lesson.

Also: the "ground" symbol on a schematic is one node. If a board has two grounds joined by a thin trace, they are two nodes with a resistance between them, and KCL will tell you so.`,
          essential: [
            "Series adds resistance, parallel divides it; capacitors are the reverse.",
            "KVL: drops around a loop sum to the supply. KCL: currents at a node sum to zero.",
            "Two unknown nodes is arithmetic; more is linear algebra, and tools do it.",
            "Never assume a node is unloaded — check what hangs off it.",
          ],
          skip: "Mesh and nodal analysis as formal techniques, and delta-wye transforms.",
          applies: ["wiring-canvas"],
        },
        {
          id: "thevenin-loading",
          title: "Thévenin, loading and why your divider sagged",
          minutes: 15,
          summary:
            "Every network is a source plus a resistance. That single idea explains loading, probes and impedance matching.",
          body: `## The theorem

Any network of sources and resistors, seen from two terminals, behaves like one voltage source in series with one resistance. \`Vth\` is the open-circuit voltage; \`Rth\` is the resistance seen with sources shorted.

For a divider of R1 (top) and R2 (bottom) from Vin:

\`\`\`
Vth = Vin · R2/(R1+R2)
Rth = R1 || R2 = (R1·R2)/(R1+R2)
\`\`\`

## Loading, in numbers

Two 10 kΩ resistors from 3.3 V: Vth = 1.65 V, Rth = 5 kΩ. Attach a 10 kΩ load to ground and the output becomes:

\`\`\`
Vout = 1.65 · 10k/(5k + 10k) = 1.1 V
\`\`\`

A 33% error, from a circuit that was "correct". This is why ADC inputs and reference pins specify an input impedance, and why a divider feeding an ADC must be much lower impedance than the ADC's input.

## Probes are loads

A 10× scope probe is about 10 MΩ in parallel with a few picofarads. At DC that is negligible; at 100 MHz, 10 pF is 160 Ω, and your probe is now a significant load that changes the circuit it measures. That is why probing a fast signal can make it stop working.

A multimeter is 10 MΩ at DC and useless above a few kHz. It also has a burden voltage on current ranges: a 10 mA measurement through a 100 Ω shunt drops a volt, which may brown out the circuit.

## Impedance matching, briefly

Maximum power transfer happens when load equals source resistance. For signals you usually want the opposite — a high-impedance load so you measure the source, not a loaded version of it. Know which game you are playing: power (match) or measurement (bridge).

## On the bench with the kit you own

A divider is two resistors and the KD3005D. Dial 3.3 V with the output off, set the current limit to about 100 mA (expected draw plus 50%), power up, and measure the unloaded Vth at the divider output with the bench multimeter. Then attach a 10 kΩ load and watch the same node sag to the number the section above predicts. Both readings take five minutes and turn the 33% error from a paragraph into something you have personally watched happen. The supply's own readout is your second opinion: if its displayed voltage disagrees with the meter by more than about 0.2 V, suspect the leads, not the theorem.

## Where this bites

Designing a divider with 1 MΩ resistors "to save current" and then wondering why the ADC reads low. The ADC input and any leakage dominate at that impedance.`,
          essential: [
            "Any network is Vth in series with Rth; a divider gives Vth = Vin·R2/(R1+R2), Rth = R1||R2.",
            "A load comparable to Rth drags the output down — 10k on a 5k source loses a third.",
            "Probes load the circuit: 10 pF is 160 Ω at 100 MHz.",
            "Match for power, bridge for measurement — know which you are doing.",
          ],
          skip: "Norton equivalents as a separate technique, and two-port parameter matrices.",
          applies: ["wiring-canvas", "scope-playground"],
        },
        {
          id: "capacitance",
          title: "Capacitors, RC time constants and decoupling",
          minutes: 15,
          summary:
            "Energy storage, the RC curve, and why every chip needs a capacitor within a few millimetres.",
          body: `## What a capacitor is

Two conductors with an insulator between. It stores charge proportional to voltage: \`Q = CV\`, energy \`½CV²\`, and current \`I = C·dV/dt\`.

That derivative is the whole behaviour. A capacitor opposes changes in voltage: it takes current to move its voltage, and it gives current back when the voltage tries to fall.

## The RC curve

\`\`\`
V(t) = Vin · (1 - e^(-t/RC))        charging
V(t) = V0 · e^(-t/RC)               discharging
τ = RC                              one time constant
\`\`\`

After one τ you are 63% of the way, two τ 86%, five τ 99.3%. So "a 10 kΩ and a 100 nF" gives τ = 1 ms, and a rail settles in about 5 ms. That is a slow power-up, and if a reset circuit depends on it, it is a design decision you can attack.

## Decoupling

A logic gate switching in 2 ns draws a current spike that the power supply cannot deliver through the inductance of the PCB trace. The local capacitor supplies it. Without one, the rail dips, and the dip is coupled into every other chip on the board.

Rules that actually matter:

- Place the capacitor close — the loop area is the inductance, not the capacitance.
- 100 nF ceramic per power pin is the default; bulk 10 µF per rail.
- Two capacitors of different values in parallel can resonate; a small series resistance (or a single well-chosen part) avoids it.

## On the bench with the kit you own

Charge timing is watchable with the Analog Discovery Studio: set the KD3005D to 3.3 V through a 10 kΩ series resistor into a 100 µF electrolytic, scope the capacitor with a short ground lead, and enable the output. You are watching τ = 1 s in the flesh: 63% at one second, 86% at two, 99.3% at five. Then swap the 10 kΩ for 1 kΩ and see the same curve in fast-forward. When you later do inrush and rail-rise measurements, this is the mental model the numbers land on.

For the decoupling half of the lesson, the Studio's Wavegen can inject a square wave into an RC network and the scope channels can watch both sides of it — a real -3 dB/-45° at the cutoff, on real parts, instead of a textbook Bode sketch.

## Where this bites

Reading a rail with a slow meter and concluding it is stable. The dip lasts nanoseconds; only a scope with a short ground lead sees it. This is exactly the signal a glitcher exploits.`,
          essential: [
            "I = C·dV/dt: a capacitor opposes voltage change and supplies current spikes.",
            "τ = RC; five time constants to settle.",
            "Decoupling works because it is close, not because it is large.",
            "Rail dips are nanosecond events — a meter cannot see them, a scope with a short ground can.",
          ],
          skip: "Dielectric absorption, capacitor ESR modelling beyond 'electrolytics age', and charge-pump analysis.",
          applies: ["scope-playground", "glitch-window"],
        },
        {
          id: "inductance",
          title: "Inductors, di/dt and ground bounce",
          minutes: 14,
          summary:
            "Why interrupting current creates a spike, and why a wire is not a wire at high frequency.",
          body: `## The defining equation

\`V = L·dI/dt\`. An inductor opposes changes in current, and the voltage it produces is proportional to how fast the current tries to change.

Interrupt the current through a relay coil with no path and \`dI/dt\` is enormous, so the voltage is enormous — hundreds of volts from a 5 V circuit. That is why every coil has a flyback diode: give the current a path and \`dI/dt\` is bounded by \`V/R\`.

## Every wire is an inductor

Rule of thumb: about 1 nH per millimetre of wire. A 10 mm ground clip is 10 nH. With a 1 A current switching in 10 ns:

\`\`\`
V = L·dI/dt = 10nH × 100 A/µs = 1 V
\`\`\`

One volt of ground bounce from a clip lead. That is not a measurement artefact you can average away — it is a real voltage between two points your probe calls ground.

## Why this matters for attacks

- **Glitching** works by holding the rail low briefly; the inductance of the supply path is what lets you do it at all, and what limits how fast it recovers.
- **Ground bounce** is a signal you can measure to learn when a chip is doing something. It is a side channel made of copper.
- **Ringing** after a fast edge is the LC of the trace and the capacitance of the pin. It is also a fingerprint.

## Reducing it

Short return paths, ground planes, wide traces, and decoupling. Ferrite beads add loss at high frequency without adding DC resistance — a bead plus a capacitor is a low-pass filter for a power rail.

## Where this bites

Assuming a breadboard is a circuit. Every jumper is 10-20 nH and every rail has a long loop; a design that works on a breadboard can fail on a PCB and vice versa, for reasons that are entirely parasitic.`,
          essential: [
            "V = L·dI/dt: interrupting current makes a large voltage, hence flyback diodes.",
            "Every millimetre of wire is about 1 nH; a long ground clip shows volts of bounce.",
            "Glitching, ground bounce and ringing are all inductance doing something measurable.",
            "Short returns and planes are the fix; ferrite beads filter a rail.",
          ],
          skip: "Magnetic circuit design, transformer modelling and coupled-inductor maths.",
          applies: ["glitch-window", "scope-playground"],
        },
        {
          id: "ac-impedance",
          title: "AC, impedance and resonance",
          minutes: 15,
          summary:
            "Reactance, phasors, and why a filter is a divider that depends on frequency.",
          body: `## Reactance

\`\`\`
X_C = 1/(2πfC)        X_L = 2πfL
\`\`\`

A capacitor's opposition falls with frequency; an inductor's rises. At DC a capacitor is an open circuit and an inductor is a wire. At high frequency they swap.

## Impedance

Combine resistance with reactance using complex numbers: \`Z = R + jX\`. Magnitude tells you the ratio of voltage to current, phase tells you the time shift. Then series and parallel rules work exactly as for resistors.

\`\`\`python
import numpy as np
f = 1e6; C = 100e-9
Zc = 1 / (2j * np.pi * f * C)     # magnitude ~1.6 Ω at 1 MHz
\`\`\`

## Filters are dividers

A low-pass RC filter is a divider where the bottom element's impedance changes with frequency:

\`\`\`
Vout/Vin = Zc/(R + Zc) = 1/(1 + j2πfRC)
cutoff fc = 1/(2πRC)
\`\`\`

At fc the output is -3 dB (0.707) and 45° shifted. Above it, it falls 20 dB per decade — that is "first order", and every extra pole adds another 20 dB.

## Resonance

An LC pair rings at \`f = 1/(2π√(LC))\`. Near that frequency the impedance of a parallel LC peaks and of a series LC dips. This is how a crystal sets a clock frequency, how a decoupling network can misbehave, and how a probe's own inductance rings against a pin's capacitance.

::widget phasor::

## On the bench with the kit you own

Lead-lag is a live measurement, not a phasor diagram. Feed a 1 kHz sine from the Studio's Wavegen through an RC low-pass (say 1 kΩ and 100 nF, cutoff ≈ 1.6 kHz), scope the input and output on two channels, and read the phase shift directly off the screen: at the cutoff it is 45° and the amplitude is 0.707 — the same -3 dB point, measured. Sweep the frequency up tenfold and watch the output fall by about 20 dB while the phase marches toward 90°. One knob turn per decade: first-order behaviour as a moving picture.

The same rig inverted (output taken across R instead of C) flips the sign of the phase relationship — the output now leads the input — which is the fastest way to make "capacitor current leads voltage" stop being a slogan.

## Where this bites

Forgetting that "DC" analysis and "AC" analysis answer different questions. A bypass capacitor looks like an open circuit in a DC calculation and like a short in an AC one, and both are correct for their question.`,
          essential: [
            "X_C = 1/(2πfC), X_L = 2πfL; impedance combines them with R as a complex number.",
            "A filter is a frequency-dependent divider; first order falls 20 dB/decade.",
            "Resonance at 1/(2π√(LC)) sets crystals and explains ringing.",
            "DC and AC analyses are different questions; a capacitor is open in one and a short in the other.",
          ],
          skip: "Bode plot construction by hand, Laplace-domain algebra, and stability criteria.",
          applies: ["scope-playground"],
        },
      ],
    },
    {
      id: "devices",
      title: "Devices on the board",
      dek: "Diodes, transistors, op-amps: the three parts that do the actual work.",
      lessons: [
        {
          id: "diodes-esd",
          title: "Diodes, clamps and ESD",
          minutes: 13,
          summary:
            "One-way valves, the 0.7 V drop, and the protection structures that fail in interesting ways.",
          body: `## The diode

Conducts one way above a threshold (about 0.7 V for silicon, 0.3 V for Schottky). Below it, it leaks — nanoamps to microamps, and that leakage doubles roughly every 10 °C.

Uses you will meet:

- **Flyback**: across a coil, giving \`dI/dt\` a path.
- **Reverse polarity**: in series with a supply, costing 0.7 V.
- **Clamp**: to a rail, so a pin cannot exceed it.
- **Rectifier**: turning AC into DC.

## Clamp diodes and why pins survive

Every input pin has protection diodes to its supply and ground. Feed 5 V into a 3.3 V input and the top diode conducts, pushing current into the 3.3 V rail. A small overvoltage is survivable; a large one destroys the diode and then the pin.

This is also an attack surface. A pin clamped to a rail means you can inject current into the rail through the pin, which is how some fault injection and voltage-glitching setups work, and why "5 V tolerant" is a claim to verify rather than trust.

## ESD

A human body is a capacitor at a few kilovolts. The discharge is a nanosecond-scale current pulse that destroys junctions. TVS diodes are designed to clamp it; series resistors limit the current. Handling rules — wrist strap, no carpet, touch the frame first — are not ceremony, they are protecting 2 nm gate oxides.

## Where this bites

Assuming a diode drop is constant. At 1 mA it may be 0.55 V; at 1 A it may be 1.1 V. If your calculation depends on 0.7 V, state the current.

Also: a diode in a signal path is a nonlinearity, and nonlinearity is a mixing element. It can turn a nearby RF field into a DC offset on your measurement.`,
          essential: [
            "A diode drops ~0.7 V (0.3 V Schottky) and leaks microamps in reverse.",
            "Every pin has clamp diodes to its rails; that is both protection and an injection path.",
            "ESD destroys junctions — the handling rules protect gate oxide, not feelings.",
            "The drop is current-dependent; never assume 0.7 V in a precision calculation.",
          ],
          skip: "Zener regulator design, diode capacitance models and rectifier ripple maths.",
          applies: ["wiring-canvas"],
        },
        {
          id: "transistors",
          title: "MOSFETs and BJTs as switches",
          minutes: 16,
          summary:
            "The two transistor types, how each turns on, and why a MOSFET's gate is the interesting node.",
          body: `## The MOSFET

Four terminals: gate, drain, source, body. The gate is isolated by an oxide, so it draws no DC current — it is a capacitor. Apply more than the threshold voltage between gate and source and a channel forms; the drain-source path becomes a low resistance (\`Rds(on)\`, often milliohms).

\`\`\`
N-channel:  Vgs > Vth to conduct; source to ground, load to drain (low-side switch)
P-channel:  Vgs < -Vth to conduct; source to the rail, load to drain (high-side switch)
\`\`\`

## The gate is a capacitor, and that is a vulnerability

Switching a MOSFET means charging its gate. That current flows in a loop through the driver and back, and the gate's capacitance is a few nanofarads. Fast switching means amps of gate current for nanoseconds — a measurable signal, and a coupling path.

More importantly for security: the gate node is high impedance and directly controls conduction. A glitch on a gate is a fault injection primitive, and a probe on a gate is a way to see when a power stage switches.

## The BJT

Current-controlled: base current of a few milliamps allows a collector current a hundred times larger (\`hFE\`). Simpler to reason about at DC, slower to switch, and it wastes base current. Used for cheap switching and for sensing.

## Level shifting and level problems

A 3.3 V GPIO driving a 5 V gate may not reach threshold; a 5 V output into a 3.3 V pin overstresses the clamp. Both are common bugs on real hardware, and both are also how people accidentally create a fault-injection path.

## Where this bites

Forgetting the body diode. Every MOSFET has one from source to drain, so a low-side N-channel switch will conduct in reverse through the body diode even when off. That is why reverse polarity protection needs a different topology.`,
          essential: [
            "A MOSFET is voltage-controlled and its gate is a capacitor: no DC current, big transient current.",
            "N-channel low-side, P-channel high-side; Rds(on) sets the loss.",
            "The gate node is high impedance — a glitch target and a useful probe point.",
            "The body diode conducts in reverse even when the device is off.",
          ],
          skip: "Small-signal models, biasing calculations, and amplifier design.",
          applies: ["glitch-window"],
        },
        {
          id: "opamps",
          title: "Op-amps, comparators and feedback",
          minutes: 14,
          summary:
            "The ideal op-amp, two golden rules, and the handful of circuits worth knowing.",
          body: `## The ideal device

Infinite input impedance, zero output impedance, infinite gain. With negative feedback, two rules follow:

1. The inputs draw no current.
2. The feedback drives the inverting input to the same voltage as the non-inverting one (virtual short).

Everything else is arithmetic.

## The circuits

\`\`\`
buffer:      Vout = Vin                    (no loading — the classic probe fix)
non-inverting: Vout = Vin · (1 + R2/R1)
inverting:   Vout = -Vin · (R2/R1)
differential: Vout = (V+ - V-) · (R2/R1)   (with matched ratios)
\`\`\`

A differential amplifier is how a current shunt is measured: 50 mV across a 0.1 Ω resistor, amplified 20×, becomes 1 V for an ADC. The common-mode rejection is what makes it work on a rail that is itself moving.

## Comparators

An op-amp run open-loop is a comparator: output slams to a rail depending on which input is higher. Add hysteresis (positive feedback) and you get a clean edge from a noisy signal — which is what a glitch detector or a reset supervisor is.

## Bandwidth and slew

A real op-amp has a gain-bandwidth product: at gain 20, its bandwidth is 1/20 of the datasheet number. Its output also slews at a finite rate, so a fast edge comes out as a ramp. Both matter when you are amplifying a nanosecond transient — a 1 MHz part will not show you a glitch, it will show you a smoothed version of it.

## Where this bites

Using an op-amp as a comparator without hysteresis, then wondering why the output chatters. And forgetting that a "rail-to-rail" part is only rail-to-rail into a light load.`,
          essential: [
            "With feedback: no input current, and the inputs sit at the same voltage.",
            "Buffer, non-inverting, inverting, differential — four circuits cover the bench.",
            "A differential amp with matched ratios measures a shunt while rejecting a moving rail.",
            "Gain costs bandwidth, and slew rate smooths fast transients.",
          ],
          skip: "Compensation, noise analysis, and stability with capacitive loads.",
          applies: ["scope-playground"],
        },
      ],
    },
    {
      id: "bench",
      title: "The bench and the board",
      dek: "Measuring without lying to yourself, and laying out a board that behaves.",
      lessons: [
        {
          id: "measurement-probing",
          title: "Probes, grounds and honest measurement",
          minutes: 16,
          summary:
            "Probe loading, ground lead inductance, differential probing, and the four mistakes that fake a result.",
          body: `## The probe is part of the circuit

A 10× passive probe is 10 MΩ in parallel with 10-15 pF. At 1 MHz, 10 pF is 16 kΩ — often comparable to the node you are measuring. At 100 MHz it is 160 Ω, which will stop an oscillator dead.

The compensation capacitor in the probe body must be trimmed against the scope's calibrator, or the probe adds a low-pass response and rounds every edge you look at. A square wave that looks like a shark fin is an uncompensated probe, not a slow circuit.

## The ground lead is the enemy

The standard clip lead is 10 cm of wire, about 100 nH. Combined with a 1 A switching edge in 10 ns, that is volts of bogus signal. Every "spike" you see on a power rail with a long ground lead is suspect.

Fixes, in order of effectiveness:

1. Ground spring (the little coil) instead of the clip lead: millimetres, not centimetres.
2. Solder a coax pigtail to a ground plane near the measurement point.
3. Differential probe — measures the difference and rejects the ground loop entirely.

## Four ways to fake a result

- **Wrong reference**: ground lead on a different node.
- **Loaded circuit**: probe capacitance stops the oscillator, or the meter's burden voltage browns out the rail.
- **Aliasing**: sample rate too low, so a fast edge appears as a slow wobble.
- **Averaging an unaligned signal**: everything averages to mush.

## Reading a scope honestly

Check the vertical scale and the probe attenuation before believing a number. Check the timebase before believing a frequency. Check the trigger before believing a "random" glitch. Three numbers, thirty seconds, and half of all bench mistakes disappear.

## Where this bites

Trusting a single capture. A glitch that appears once in a thousand boots is the interesting one; a glitch that appears on every capture may be your probe.`,
          essential: [
            "A probe loads the circuit: 10 pF is 160 Ω at 100 MHz.",
            "Long ground leads manufacture spikes; use a ground spring or differential probe.",
            "Aliasing, loading, wrong reference and unaligned averaging are the four fake results.",
            "Read scale, timebase and trigger before believing any capture.",
          ],
          skip: "Active probe design, current probe theory, and scope calibration procedures.",
          applies: ["scope-playground", "glitch-window"],
        },
        {
          id: "pcb-emc",
          title: "Layout, coupling and EMC",
          minutes: 15,
          summary:
            "Return currents, planes, crosstalk and why a board can leak a key through its copper.",
          body: `## Return current follows the path of least impedance

At DC, return current takes the lowest-resistance path. At high frequency it takes the path of least inductance, which means it flows directly underneath the signal trace on the adjacent plane. Cut that plane (a slot, a via field, a connector) and the return current detours, creating a loop that radiates and picks up.

Rule: never route a fast signal across a gap in its reference plane.

## Planes and stacks

A four-layer board with signal–ground–power–signal is the default because the ground plane is a continuous reference for every signal. Two-layer boards work but the return paths are a guess, and the difference shows up as noise.

## Coupling

- **Capacitive**: two adjacent traces, \`C = εA/d\`. Long parallel runs couple.
- **Inductive**: two loops close together share flux; a switching current induces a voltage in its neighbour.
- **Conductive**: shared impedance — the classic ground bounce.

Crosstalk falls with distance and rises with frequency and parallel length. The practical rule: 3× the trace width of spacing, more for fast edges.

## Emission and reception

A board that switches current is an antenna. A glitch rig is a deliberate radiator. Both matter:

- For **defence**, minimise loop area and use ferrites and shielding.
- For **attack**, a near-field probe over a chip reads the EM leakage without touching it, which is why EM side-channel attacks exist and why some parts are certified for EM resistance.

## Where this bites

"it works on the bench". A breadboard has huge loops and no planes, so it radiates and picks up. A board with a continuous plane is quieter and can make a marginal design work — or hide a coupling problem that returns in a metal enclosure.`,
          essential: [
            "High-frequency return current flows under the signal trace; never cross a plane gap.",
            "Four layers with a solid ground plane is the default for a reason.",
            "Crosstalk rises with parallel length and frequency; space traces or add ground between.",
            "EM leakage is a real side channel, and a near-field probe reads it without contact.",
          ],
          skip: "Impedance-controlled stackup design, EMI test standards, and shielding effectiveness maths.",
          applies: ["glitch-window", "power-trace-cpa"],
        },
      ],
    },
  ],
};