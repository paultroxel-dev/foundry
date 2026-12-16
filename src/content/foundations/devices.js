// Silicon and physics: why a transistor leaks, why a chip gets hot, and why a
// memory cell keeps its bits after power-off.

export const DEVICES = {
  id: "devices",
  title: "Silicon & physics",
  short: "Silicon",
  accent: "ember",
  dek: "Bands, junctions, MOSFETs and memory cells: the physics that makes leakage and fault injection possible.",
  why: "Fault injection is applied physics. So is data remanence, EM leakage and thermal throttling. You need the mechanism, not the equations, to know which attacks are plausible on a given part.",
  modules: [
    {
      id: "semiconductor",
      title: "From sand to switch",
      dek: "Carriers, junctions and the transistor as a physical object.",
      lessons: [
        {
          id: "bands-doping",
          title: "Bands, doping and carriers",
          minutes: 13,
          summary:
            "Why silicon is a switch at all, what doping does, and why temperature changes everything.",
          body: `## Bands

In a solid, electron energies fall into bands. The valence band is filled; the conduction band is empty at absolute zero. The gap between them decides everything:

\`\`\`
silicon      ~1.12 eV   semiconductor
germanium    ~0.67 eV   semiconductor (leakier, faster)
gallium nitride ~3.4 eV wide bandgap (power devices)
silicon dioxide ~9 eV   insulator
\`\`\`

A smaller gap means easier excitation, so more carriers, so more leakage. That single number explains why germanium parts are leakier and why wide-bandgap parts survive high voltage.

## Doping

Adding a group-V atom (phosphorus) leaves a free electron: n-type. Adding group-III (boron) leaves a hole: p-type. Doping turns an insulator into a conductor with a controlled carrier concentration, and it is what makes a junction possible.

## Carriers and temperature

Carrier concentration rises steeply with temperature. Consequences you will meet:

- **Leakage doubles roughly every 10 °C.** A chip that leaks 10 mA at 25 °C leaks ~40 mA at 45 °C.
- **Threshold voltage falls with heat**, so a hot transistor turns on more easily — which is why a glitch sweep at room temperature may behave differently on a warm part.
- **Thermal runaway** in extreme cases: hotter → more leakage → more power → hotter.

## Why this matters to security

Temperature is a lever. Cooling a target reduces noise and leakage, and can make a marginal glitch reliable. Heating one can induce faults by itself. A responsible test plan states the temperature, because the result depends on it.

## Where this bites

Treating a datasheet maximum as a working value. Leakage, timing and threshold all move with temperature and voltage; a design at the corner of two specs is a design that fails in the field.`,
          essential: [
            "Bandgap sets leakage: silicon 1.12 eV, and lower means leakier.",
            "Doping creates n- and p-type material; a junction is the boundary.",
            "Leakage roughly doubles every 10 °C, and Vth falls as it heats.",
            "Temperature changes attack reliability — record it with every result.",
          ],
          skip: "Fermi levels, effective mass, and band structure diagrams.",
          applies: ["power-trace-cpa"],
        },
        {
          id: "pn-junction",
          title: "The PN junction",
          minutes: 13,
          summary:
            "The depletion region, the 0.7 V knee, reverse leakage and the temperature coefficient that reveals it.",
          body: `## What happens at the boundary

Electrons diffuse from n to p and holes the other way, leaving behind fixed ions: a depletion region with a built-in field. Applying forward bias shrinks it and current flows; reverse bias widens it and only leakage flows.

\`\`\`
forward:  I ≈ Is·(e^(V/nVt) - 1)      Vt ≈ 26 mV at room temperature
reverse:  I ≈ -Is (plus breakdown above Vbr)
\`\`\`

The exponential is why the forward drop is "about 0.7 V" and why it changes by -2 mV/°C: at a fixed current, a hotter junction needs less voltage.

## Reading the temperature coefficient

That -2 mV/°C is a usable sensor. It is also a clue: if a diode drop you measure is drifting, the part is heating, and your measurement is changing under you.

## Breakdown

Above the reverse breakdown voltage, current flows freely. Zener diodes exploit this deliberately as references. Unintentionally, it destroys the part. Avalanche breakdown is also the mechanism behind some fault-injection techniques, where an overvoltage is used to disturb a node.

## Where this bites

Assuming a diode is a perfect one-way valve. Reverse leakage is nanoamps at room temperature and microamps when hot; in a high-impedance node, that is a measurable error, and in a security circuit it can be enough to bias a comparison.`,
          essential: [
            "Depletion region plus built-in field; forward bias shrinks it, reverse widens it.",
            "Forward drop is exponential in current, about 0.7 V, with -2 mV/°C.",
            "Reverse leakage rises with temperature and matters in high-impedance nodes.",
            "Breakdown is deliberate in Zeners and destructive everywhere else.",
          ],
          skip: "Depletion capacitance formulas, breakdown physics, and SPICE device models.",
          applies: ["wiring-canvas"],
        },
        {
          id: "mosfet-physics",
          title: "The MOSFET, physically",
          minutes: 15,
          summary:
            "Threshold, channel formation, subthreshold conduction and why the gate is a capacitor with a leak.",
          body: `## The structure

Source and drain are doped regions in a substrate, separated by a channel region under a thin oxide. The gate sits above the oxide. It is a capacitor: metal, oxide, semiconductor.

Apply \`Vgs\` above threshold and carriers are attracted to the surface, forming a conducting channel. Below threshold, the channel is "off" — but not perfectly.

## Subthreshold conduction

Below threshold, current does not stop; it falls exponentially:

\`\`\`
I ∝ e^((Vgs - Vth)/nVt)      roughly a decade per 80-100 mV
\`\`\`

So a 100 mV dip in gate voltage reduces subthreshold current tenfold, and a 100 mV rise increases it tenfold. That exponential sensitivity is exactly why voltage glitches work: a brief dip on a supply rail shifts every transistor's effective threshold, and the slowest, most marginal path fails first.

## The gate is a capacitor with a leak

Gate oxide is a few nanometres thick. It has capacitance (that is the point) and it leaks (tunnelling, plus hot carriers). A floating gate with no drive will drift, which matters for anything relying on a charge held on a node.

## Rds(on) and the body diode

A conducting MOSFET is a resistor of milliohms. Its body diode conducts from source to drain when reverse-biased, which is why a "switch" is not a perfect one.

## Where this bites

Assuming "off" means no current. Subthreshold leakage across millions of transistors is why modern chips idle at watts, and why the power supply can tell you what the chip is doing even when nothing is clocked.`,
          essential: [
            "Gate is a capacitor; above threshold a channel forms.",
            "Below threshold, current falls exponentially — ~100 mV per decade.",
            "That exponential is why a voltage glitch can push a marginal path into failure.",
            "Subthreshold leakage is why 'idle' chips still draw current and still leak information.",
          ],
          skip: "Channel-length modulation, short-channel effects and device fabrication steps.",
          applies: ["glitch-window", "power-trace-cpa"],
        },
        {
          id: "cmos-power-leakage",
          title: "CMOS power and why power leaks data",
          minutes: 15,
          summary:
            "Dynamic and static power, the switching-current model, and the physical reason a trace contains a Hamming weight.",
          body: `## Two kinds of power

**Dynamic**: charging and discharging capacitances. Every switching node of capacitance C at voltage V and frequency f draws \`P = C·V²·f\`. This dominates when the chip is working.

**Static**: leakage, roughly \`P = V·I_leak\`, dominated by subthreshold and gate tunnelling. This dominates when idle.

## The switching-current model

When a CMOS gate switches, it charges a load capacitance through the supply. The energy per transition is \`½CV²\`, taken from the rail. Crucially, the current drawn depends on *how many* nodes switch in a given cycle, because they are all charging in parallel.

That is the physical origin of the Hamming-weight leakage model: the power consumed in a clock cycle tracks the number of bits that changed. Hamming distance (bits that changed relative to the previous value) is often the better model, which is why both appear in the literature.

\`\`\`
P_cycle ∝ (number of switching nodes) × ½CV²
\`\`\`

## Why this is exploitable

The measurement is a voltage across a shunt in the supply path, or an EM field above the die. Both are proportional to the current, which is proportional to the switching activity, which is a function of the data being processed. A single instruction's power trace therefore contains a data-dependent signature.

## Where this bites

Assuming leakage is uniform. It is not: it depends on the data being computed, on which functional units are active, and on temperature. That non-uniformity is the attack surface, and it is also why countermeasures (masking, hiding, dual-rail logic) exist.`,
          essential: [
            "Dynamic power C·V²·f dominates while working; leakage dominates at idle.",
            "Current per cycle tracks how many nodes switch → Hamming weight/distance leakage.",
            "A shunt or EM probe converts that current into the trace you analyse.",
            "Leakage is data-dependent, which is why masking and hiding are countermeasures.",
          ],
          skip: "Power gating design, clock-tree power analysis and dual-rail logic implementation.",
          applies: ["power-trace-cpa"],
        },
        {
          id: "thermal",
          title: "Heat, thermal resistance and derating",
          minutes: 12,
          summary:
            "Where the watts go, how hot a part really gets, and why a glitch rig needs a thermal plan.",
          body: `## The thermal circuit

Heat flows like current: \`ΔT = P · Rθ\`. Thermal resistance is in °C per watt, from junction to case to ambient. A part with \`Rθja = 50 °C/W\` dissipating 2 W sits 100 °C above ambient, which is usually too hot.

## What generates heat

- Switching power in the core.
- Leakage, which rises with temperature — positive feedback.
- Series elements: linear regulators, shunt resistors, MOSFETs in linear mode.

## Why a security person cares

- **Reliability**: a part at 100 °C junction temperature has a shorter life and unpredictable timing.
- **Measurement drift**: every parameter moves with temperature, so a long sweep drifts unless you control it.
- **Attack surface**: heat changes threshold voltages, so a glitch campaign that works cold may fail warm. Conversely, overheating is itself a fault-injection vector (thermal faults).
- **Physical handling**: a chip at 80 °C is a burn, and a probe that shifts as things expand is a lost capture.

## Practical derating

Run parts at half their rated power, keep junction temperature below 85 °C in a lab rig, and put a fan on anything dissipating more than a couple of watts. If a shunt resistor is doing measurement work, use a low-tempco part (50 ppm/°C or better) or your calibration will not hold.

## Where this bites

Measuring a supply voltage while the part heats up and calling the drift a firmware bug. Log the temperature with the capture and half of those mysteries disappear.`,
          essential: [
            "ΔT = P·Rθ: thermal resistance converts watts into degrees.",
            "Leakage rises with heat, so power and temperature can run away.",
            "Timing and threshold shift with temperature — record it during sweeps.",
            "Derate: half-rated power, under 85 °C junction, fan above a couple of watts.",
          ],
          skip: "Thermal transient modelling, heat sink selection maths and CFD.",
          applies: ["glitch-window"],
        },
        {
          id: "memory-cells",
          title: "Memory cells and data remanence",
          minutes: 14,
          summary:
            "SRAM, DRAM and flash physically, and why a bit can survive a power cycle.",
          body: `## Three cells

- **SRAM**: six transistors, two cross-coupled inverters holding a state. Fast, volatile, and it holds its value as long as power is present. Cooling it slows leakage, which is why cold-boot attacks work.
- **DRAM**: one transistor and one capacitor. Charge is the bit, and it leaks away, so it must be refreshed every few milliseconds. Without refresh, data fades over seconds — but not instantly, and not uniformly.
- **Flash**: a floating gate holding charge, isolated by oxide. No power needed. Written by tunnelling charge on, erased by tunnelling it off.

## Data remanence

The fact that "powered off" is not "empty":

- **SRAM remanence**: at room temperature, SRAM loses state in seconds; chilled, it can hold for minutes. This is the cold-boot attack, and it is why keys should not sit in SRAM across a reset.
- **DRAM remanence**: without refresh, charge leaks over seconds to minutes. A quick power cycle may leave most bits intact.
- **Flash remanence**: erased flash can retain traces of previous contents; wear-levelling spreads old data across blocks, and a factory reset rarely wipes every copy.

## Why this matters for assessment

- A device that "wipes keys on tamper" may only clear a register, leaving the SRAM copy.
- A firmware update may leave the old image in a second slot, readable.
- A debug port disabled in production may still be enabled in the bootloader for a few milliseconds.

## Where this bites

Assuming an erase is a wipe. Unless the tool reports verification of every block, treat "erased" as "probably still there".`,
          essential: [
            "SRAM is cross-coupled inverters (volatile), DRAM is charge (leaky), flash is a floating gate.",
            "Cooling SRAM extends how long its contents survive — the cold-boot attack.",
            "DRAM holds bits for seconds after power-off; a fast cycle may preserve them.",
            "Erased or factory-reset flash can still contain old data; verify, do not assume.",
          ],
          skip: "Sense amplifier design, wear-levelling algorithms and ECC internals.",
          applies: ["jtag-discovery", "spi-decode"],
        },
      ],
    },
  ],
};