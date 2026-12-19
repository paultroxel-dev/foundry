export default {
  id: "circuits",
  track: "integrations",
  twin: { kind: "subject", id: "electrical", label: "Electrical engineering" },
  title: "Circuit Analysis for Attackers",
  short: "Circuit Analysis for Attackers",
  blurb:
    "Not a re-teach. The four results from circuit theory that decide whether your measurement is real: loading, time constants, transmission lines, and power integrity.",
  level: "Refresher",
  icon: "circuit",
  accent: "azure",
  prereq: "Circuit analysis, differential equations",
  lessons: [
    {
      id: "cir-01",
      title: "Thevenin, loading, and the probe that lies",
      minutes: 20,
      summary:
        "Why your measurement changes the circuit, how to compute the error before you trust the scope, and when to stop trusting the probe entirely.",
      sources: ["art-of-electronics", "sedra-smith", "hhh", "mangard-paa"],
      body: `Thevenin says any linear network of sources and resistors looks, from two terminals, like one voltage source in series with one resistance. Compute \`Vth\` as the open-circuit voltage, and \`Rth\` as the resistance seen from those terminals with every source replaced by its internal resistance: voltage sources shorted, current sources opened. [[1]]

That theorem is normally taught as a way to simplify a circuit. On a bench it is something more useful: it tells you how much your instrument is about to disturb the thing it measures.

## The probe is a component

A 10x passive probe is not an open circuit. It is roughly 10 MΩ in parallel with 10 to 20 pF at the tip, and that capacitance is the part that ruins measurements above a few megahertz.

\`\`\`
Xc = 1 / (2 * pi * f * C)
   at 100 MHz, 15 pF -> 106 ohm
\`\`\`

At DC the probe looks like 10 MΩ. At 100 MHz it looks like 106 Ω in parallel with that 10 MΩ, which is to say 106 Ω. If you are probing a 50 Ω node, you have just halved the signal and changed the circuit. This is not a corner case: it is why every fast measurement uses a low-capacitance active probe, a resistive divider built for the purpose, or a proper 50 Ω path. [[2]]

## The arithmetic you should do before every measurement

For a resistive divider, loading is a parallel-resistance problem:

\`\`\`
Vmeasured = Vth * Rprobe / (Rth + Rprobe)
error     = (Vmeasured - Vth) / Vth
\`\`\`

A 10 MΩ probe across a 1 MΩ node gives about 9 % error. Across a 10 kΩ node it gives 0.1 %, which is why the rule of thumb is "probe resistance at least 100x the node's Thevenin resistance" and why that rule fails the moment capacitance enters the picture.

::widget divider::

## What this does to an attack

Every side-channel measurement is a loading problem. A shunt resistor in the supply rail is a component inserted into the circuit you are attacking: it drops voltage, it adds inductance, and it changes the decoupling network's impedance. A 0.1 Ω shunt in a 3.3 V rail carrying 100 mA drops 10 mV, which is fine, but its parasitic inductance at 100 MHz is not. This is why serious setups use a low-inductance shunt, a differential amplifier with matched leads, and short twisted pairs to the scope. [[3]]

The same reasoning applies to fault injection. If you probe a glitch target with a 15 pF probe, you have added 15 pF to the node and changed the rise time of the very pulse you are trying to characterise. Measure on a sacrificial board, then trust the model rather than the live measurement.

## Differential and common-mode

A differential probe measures the difference and rejects what both inputs share. That rejection is the only reason you can measure a 10 mV shunt drop on a rail that is switching 1 V in 2 ns: the common-mode step is enormous and the differential signal is tiny. The figure of merit is CMRR, and it degrades with frequency, which is why the numbers in the datasheet are quoted at 1 MHz and not at 100 MHz. [[2]]

## Exercise

Set the divider widget to \`R1 = 1 MΩ\`, \`R2 = 1 MΩ\`, \`Vin = 3.3 V\`. Record the ideal and measured output with the probe attached, then compute the Thevenin resistance of the node and check the 100x rule by hand. Finally, note what a 15 pF probe would do to the same node at 10 MHz, using \`Xc = 1/(2πfC)\`.`,
    },
    {
      id: "cir-02",
      title: "Transients, rise time, and bandwidth",
      minutes: 20,
      summary:
        "The three numbers that let you judge any measurement chain in your head, and the ground lead that will lie to you about every fast edge.",
      sources: ["art-of-electronics", "johnson-hsd", "hhh", "weste-cmos"],
      body: `An RC circuit is the simplest differential equation you will ever solve, and it is the model behind almost every "why does this edge look like that" question.

\`\`\`
V(t) = Vin * (1 - e^(-t/tau)),   tau = R * C
\`\`\`

The useful numbers follow directly: 63 % at one time constant, 95 % at three, 99 % at five. The corner frequency of the same network is \`fc = 1/(2*pi*R*C)\`. That single product \`RC\` is the whole circuit. [[1]]

::widget rc::

## Rise time and bandwidth are the same fact

For a single-pole system, the 10-90 % rise time and the bandwidth are locked together:

\`\`\`
tr  ~= 2.2 * tau
BW  ~= 0.35 / tr
\`\`\`

So a 100 MHz scope has a 3.5 ns rise time. If the signal you are measuring has a 1 ns edge, the scope does not show you a 1 ns edge, it shows you a smoothed version with the scope's own 3.5 ns rise time. The standard composition rule is:

\`\`\`
tr_measured = sqrt(tr_signal^2 + tr_scope^2)
\`\`\`

which is why "five times the signal bandwidth" is the usual rule for a scope, and why a 500 MHz probe on a 100 MHz scope is wasted money. [[2]]

## The ground lead is an inductor

The clip on the end of a passive probe is about 10 nH per centimetre of lead. Ten centimetres of ground lead is roughly 100 nH. In series with the probe's 15 pF tip capacitance that forms a resonant circuit:

\`\`\`
f_ring = 1 / (2 * pi * sqrt(L * C))
       = 1 / (2 * pi * sqrt(100nH * 15pF))  ~= 130 MHz
\`\`\`

That resonance is not a property of your circuit. It is a property of your probe. It appears as overshoot and ringing on every fast edge, and the fix is the ground spring instead of the clip, which cuts the loop area by an order of magnitude. [[3]]

This is the single most common way a bench engineer concludes a power rail is "noisy" when it is not.

## What this means for a glitch

A voltage glitch is a pulse that is often 50 to 500 ns wide, and you need to know its shape. A measurement chain with a 3.5 ns rise time and a 130 MHz ground-lead resonance will show you a pulse that is not there and hide the one that is. Model the pulse, verify the model against a known-good source, and only then trust the instrument on the target. [[3]]

## Bandwidth of the thing you are attacking

Every real net has capacitance and every driver has resistance, so every edge is an exponential. A 4 mA driver into 50 pF on a 3.3 V rail has \`tau = 50 pF * (3.3/4mA) = 41 ns\`, which is why a "fast" GPIO on a microcontroller cannot toggle at 100 MHz into a real load. When a datasheet quotes a toggle rate, read the load conditions underneath it. [[4]]

## Exercise

Set the RC widget to \`R = 1 kΩ\`, \`C = 100 pF\` and record \`tau\`, the corner frequency and the 99 % settling time. Then compute the measured rise time you would see on a 100 MHz scope (3.5 ns) if the true edge were 1 ns, using the root-sum-square rule. Finally, work out the resonant frequency of a 5 cm ground lead (50 nH) with the same probe tip.`,
    },
    {
      id: "cir-03",
      title: "Impedance, reflections, and the 10 cm trace",
      minutes: 19,
      summary:
        "When a wire stops being a wire, why series termination exists on every fast bus, and the practical test that tells you whether to care.",
      sources: ["johnson-hsd", "bogatin-spi", "usb2", "art-of-electronics"],
      body: `A wire is a wire until the edge gets fast enough, and then it is a transmission line with a characteristic impedance and a propagation delay. The transition is not gradual, it is a threshold you can compute.

The practical test uses the edge against the delay:

\`\`\`
l_electrical = tr / 6        (rule of thumb, Johnson & Graham)
\`\`\`

If the trace is longer than that, treat it as a transmission line. With a 1 ns edge and a propagation velocity of about 15 cm/ns on FR-4, \`tr/6\` is roughly 2.5 cm. A 10 cm trace on a 1 ns edge is a transmission line. The same 10 cm trace on a 20 ns edge is a lumped wire with some capacitance. Same copper, different physics. [[1]]

## Characteristic impedance

For a microstrip over a ground plane, \`Z0\` is set by the trace width, the dielectric height and the dielectric constant. The industry default is 50 Ω because that is where the loss and power-handling curves for coax cross, not because physics demands it. What matters is that the driver, the trace and the receiver agree.

\`\`\`
Z0 ~= 87 / sqrt(Er + 1.41) * ln(5.98 * h / (0.8 * w + t))
\`\`\`

You will not design boards from that formula, but you should know which way it moves: wider trace, lower impedance; thicker dielectric, higher impedance. [[2]]

## Reflections in one line

At a discontinuity the reflection coefficient is \`(ZL - Z0) / (ZL + Z0)\`. An open circuit reflects everything back in phase; a short reflects everything inverted; a matched load reflects nothing. Series termination works by putting a resistor at the source so that the driver plus resistor equals \`Z0\`, which absorbs the reflection when it comes back.

That is why a 33 Ω resistor sits next to the clock driver on a board you are staring at: the driver is about 17 Ω, plus 33 Ω is 50 Ω, and the edge arrives once instead of three times.

## The bench version

A 30 cm ribbon cable carrying SPI at 50 MHz will ring. The device will usually still work, because the overshoot is inside the absolute maximum ratings and the receiver samples at the end of the settling. It will also fail intermittently in a way that no software change explains, and the fix is a shorter cable or a series resistor, not a slower clock. When you see an unexplained bit error, measure the edge at the receiver, not at the driver. [[3]]

USB 2.0 high speed is the textbook case: 480 Mbit/s, 90 Ω differential, and a specification that mandates eye-diagram compliance because at that rate the cable is unambiguously a transmission line. [[4]]

## Differential pairs

Two traces carrying opposite signals couple magnetically and electrically, which makes the pair immune to common-mode noise and halves the effective ground return current. The cost is skew: if one trace is 5 mm longer than the other, the crossing point of the pair moves and the receiver sees a common-mode pulse. On a hand-wired harness this is unavoidable, which is why long differential links are the first thing to fail when you add jumper wires to a board. [[2]]

## Exercise

Measure the propagation delay of a 20 cm jumper on your bench (or take 15 cm/ns), compute \`tr/6\` for a 2 ns edge, and decide whether the jumper is a transmission line for that edge. Then explain, in one sentence each, what a 33 Ω series resistor does and what a 5 mm length mismatch does to a differential pair.`,
    },
    {
      id: "cir-04",
      title: "Power integrity, ground bounce, and where leakage lives",
      minutes: 20,
      summary:
        "The last lesson of the track, and the one that connects circuit theory directly to side-channel work.",
      sources: ["bogatin-spi", "mangard-paa", "hhh", "weste-cmos"],
      body: `Every digital transition is a current step, and every current step has to come from somewhere. The path it takes, and the impedance it meets, decides whether your design works and whether an attacker can see what it is doing.

## The PDN is a filter, not a wire

The power distribution network is the regulator, the bulk capacitors, the ceramic capacitors, the planes and the package, all in parallel. Its job is to keep the impedance between the rail and ground low across the frequency range where the load draws transient current. The design target is a flat impedance below a computed value:

\`\`\`
Ztarget = (V_rail * ripple%) / I_transient
\`\`\`

For 3.3 V, 5 % ripple and a 1 A step, \`Ztarget\` is 165 mΩ. Above the point where the bulk capacitors stop working, the ceramics take over; above the point where the ceramics stop working, the package and on-die capacitance are all you have. This is why decoupling is a stack of parts with different self-resonant frequencies rather than a pile of identical 100 nF capacitors. [[1]]

## Ground bounce is inductance doing arithmetic

\`\`\`
V_bounce = L * di/dt
\`\`\`

A 1 nH via with a 100 mA step in 1 ns produces 100 mV of ground bounce. Ten outputs switching together in the same package produce ten times that, which is why simultaneous switching output limits are a datasheet parameter and why a wide parallel bus can glitch its own ground reference. [[1]]

On a bench this shows up as a "noise" problem that disappears when you probe differentially and reappears when you use the clip. The bounce is real; the question is whether it is your circuit's or your probe's.

## The measurement setup as a circuit

To measure current you insert impedance, and the impedance is now part of the circuit:

\`\`\`
V_shunt = I * R_shunt
I       = V_shunt / R_shunt
\`\`\`

A 0.1 Ω shunt with a 10 mV signal is 100 mA, and the same 0.1 Ω shunt with a 10 MHz bandwidth requirement means the shunt's parasitic inductance matters more than its resistance. This is why side-channel setups use a resistor with low ESL, a differential amplifier with matched leads, and a DC block so the amplifier can be biased in its linear region. [[2]]

## Where the leakage actually is

CMOS draws dynamic current only when it switches, and that current is roughly proportional to the capacitance being charged. A bus carrying a value with many 1s charges more capacitance than one carrying many 0s, which is the entire basis of the Hamming-weight leakage model used in correlation power analysis. The model is an approximation, and it is a good one: it is why a single trace per guess is enough to rank the correct key byte above the noise once you have a few thousand traces. [[2]]

The defensive side is constant-time and constant-power design: dual-rail logic, masked arithmetic, and randomised instruction scheduling. All of them cost area and performance, which is why they are rare outside smart cards and secure elements. [[4]]

## Exercise

Compute the target impedance for a 1.8 V rail with 3 % ripple and a 500 mA transient. Then compute the ground bounce from a 2 nH return path with a 50 mA step in 0.5 ns. Finally, explain why the same shunt resistor is a good current sensor and a bad idea for a 1 MHz measurement, using the impedance of its parasitic inductance.`,
    },
  ],
};