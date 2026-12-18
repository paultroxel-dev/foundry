// Physics: the part of the subject that hardware security actually leans on.
// Not a survey — measurement, mechanics, heat, electromagnetism, solid state
// and noise, each taught to the point where a trace or a failure makes sense.

export const PHYSICS = {
  id: "physics",
  title: "Physics",
  short: "Physics",
  accent: "azure",
  dek: "Units and uncertainty, forces and heat, fields and transmission lines, semiconductors, and the noise floor under every measurement.",
  why: "A power trace is a current through a transistor; a glitch is a timing margin; an EM probe is a loop in a changing field. Physics is not background here — it is the thing you are attacking.",
  modules: [
    {
      id: "measure",
      title: "Measurement and units",
      dek: "What a number means, how wrong it is, and how small a change you can see.",
      lessons: [
        {
          id: "units-dimensions",
          title: "Units, dimensions and prefixes",
          minutes: 11,
          summary:
            "SI base units, the derived ones that matter on a bench, and dimensional analysis as a free error check.",
          body: `## Seven base units, everything else derived

The SI system rests on seven base units — metre, kilogram, second, ampere, kelvin, mole, candela — and every other unit is a product of powers of those. A volt is kg·m²·s⁻³·A⁻¹, a watt is V·A, an ohm is V/A. You rarely write that out, but the structure is what lets you check an equation without trusting your memory.

Dimensional analysis is the cheapest debugging tool in engineering. If a formula claims to give power and the units work out to joules, the formula is wrong regardless of how plausible the number looks. Carry units through the arithmetic exactly as you carry numbers, and cancel them.

## Prefixes are where measurements go wrong

A bench runs on decades: pico, nano, micro, milli, kilo, mega, giga. The errors that hurt are the silent ones — a capture script that reads \`mV\` as \`V\`, a shunt specified in milliohms treated as ohms, a datasheet in microamps compared against a measurement in milliamps. Every one of those produces a number that is wrong by exactly 1000×, which often still looks like a plausible answer.

Two unit facts worth memorising because they appear constantly:

- **kΩ × µF = ms.** A 1 kΩ resistor with a 100 nF capacitor has a 100 µs time constant; 10 kΩ and 1 µF gives 10 ms. The prefixes cancel.
- **mW = V² / kΩ.** One volt across one kilo-ohm dissipates one milliwatt.

## Where this bites

You compute a shunt voltage of 0.05 V, divide by 0.01 for a 10 mΩ shunt, and report 5 A. If the shunt was 1 mΩ, the truth is 50 A and your supply is in current limit. Write the unit next to every number in a capture script; the script is the one place nobody checks by eye.`,
          essential: [
            "Every unit is a product of the seven SI base units — use that to check formulas.",
            "kΩ × µF = ms and mW = V²/kΩ cover most bench arithmetic.",
            "A factor-of-1000 slip still looks plausible; annotate units in code.",
            "Prefix errors are the most common wrong-but-reasonable measurement.",
          ],
          skip: "The historical definitions of the SI base units and the 2019 redefinition.",
          applies: [],
        },
        {
          id: "uncertainty",
          title: "Uncertainty, error and significant figures",
          minutes: 12,
          summary:
            "Accuracy against precision, how error propagates through a calculation, and why two 1% resistors do not make a 2% answer.",
          body: `## Accuracy is not precision

**Accuracy** is how close the average of your measurements is to the truth. **Precision** is how tightly repeated measurements cluster. A scope can be precise to a microsecond and still be 30 ns late because of probe skew; a multimeter can be accurate to 0.05% and give a different reading every time you touch the probe.

A systematic error (offset, gain, probe attenuation set wrong) shifts every reading the same way. A random error (noise, thermal drift, jitter) scatters them. Averaging kills random error and does nothing at all to systematic error — which is why calibrating against a known reference matters more than taking more samples.

## Propagation

- **Sums and differences:** absolute uncertainties add. (10 ± 1) + (20 ± 1) = 30 ± 2.
- **Products and quotients:** relative uncertainties add. Two 1% resistors in series still give 1%; in a ratio they can give up to 2% worst case.
- **Powers:** a quantity raised to n multiplies its relative uncertainty by n.
- **Independent sources:** add in quadrature (root-sum-square) rather than worst case, when the errors really are independent. Two 1% independent errors give about 1.4% at one sigma, not 2%.

## Significant figures

Report no more digits than the uncertainty justifies. If a 5 V supply is ±2%, the answer is 5.0 V, not 5.000 V. A capture that reports 0.001234567 A from a 1% shunt is claiming a precision the shunt cannot support — and that false precision is how a 0.3% leakage difference gets found in noise.

## Where this bites

Two traces differ by 2% and you call it leakage. The scope's gain is 1.5% per channel and the probes are not matched. The difference is your instrument. Swap channels and repeat: if the difference follows the channel, it was never in the device.`,
          essential: [
            "Accuracy is the offset; precision is the spread. Averaging only fixes the spread.",
            "Relative errors add for products; absolute errors add for sums.",
            "Independent errors combine in quadrature, correlated ones worst case.",
            "Never report more digits than the instrument's uncertainty supports.",
          ],
          skip: "Gaussian error propagation derivations and Student-t confidence intervals.",
          applies: [],
        },
        {
          id: "resolution-noise",
          title: "Resolution, noise floor and averaging",
          minutes: 12,
          summary:
            "ADC bits, LSB size, effective number of bits, and the square-root law that makes averaging work.",
          body: `## Resolution is not accuracy

An n-bit ADC over a reference Vref has a least significant bit of Vref/2ⁿ. A 12-bit converter on 3.3 V resolves 0.806 mV; a 16-bit one resolves 50 µV. That is resolution: the smallest step the output can change by. Accuracy is whether the step is in the right place, and noise is how much the output wanders while the input sits still.

Real converters are specified by **ENOB**, effective number of bits — the resolution actually usable after noise and distortion. A 12-bit converter with 10.2 ENOB has a noise floor about four LSBs high. Below that floor, extra bits are decoration.

## Averaging

Uncorrelated noise falls as 1/√N. Average 100 traces and the noise drops by 10× (20 dB); average 10 000 and it drops 100×. This is the entire economic argument for collecting many side-channel traces — and the reason a 1000-trace attack is not 1000× more work but roughly a 31× SNR improvement.

The catch is that averaging only helps when the signal is identical across captures and the noise is not. If the target's timing drifts, the signal smears instead of stacking; that is why alignment comes before averaging in every serious pipeline.

## Dynamic range

The ratio between the largest and smallest signal you can measure at once. If you set a scope to capture a 3 V rail at 1 V/div, a 1 mV leakage wiggle is below the noise. AC-couple, remove the DC term, and add gain: now the same converter spends its full range on the part you care about.

## Where this bites

An 8-bit scope mode shows a clean supply. The glitch you are hunting is 40 mV on a 5 V rail — under 2 LSB. Change vertical scale or AC-couple before concluding the rail is quiet.`,
          essential: [
            "LSB = Vref/2ⁿ: 12 bits on 3.3 V is about 0.8 mV.",
            "ENOB is the resolution you actually get after noise.",
            "Averaging N traces improves SNR by √N — 100 traces, 20 dB.",
            "Alignment must come before averaging or the signal smears away.",
          ],
          skip: "Quantisation noise spectra, dithering theory and sigma-delta modulator design.",
          applies: ["scope-playground"],
        },
      ],
    },
    {
      id: "mechanics",
      title: "Mechanics of a bench",
      dek: "Forces, energy and shock: what your hands, your connectors and a drop do to a board.",
      lessons: [
        {
          id: "forces-torque",
          title: "Forces, torque and contact",
          minutes: 11,
          summary:
            "Newton's laws applied to connectors, clamps and PCB flex — and why a torqued SMA matters.",
          body: `## Force and torque

Force is mass times acceleration: F = ma. One newton accelerates one kilogram at 1 m/s². Torque is force applied at a distance: τ = F·r, measured in newton-metres. A connector specified at 0.9 N·m is not being fussy — over-torque deforms the dielectric, changes the impedance at the interface, and can crack the solder joint under the shell.

Contact force is what makes an electrical connection. A pogo pin, a SOIC clip or an edge connector all work by pressing metal against metal hard enough to break the oxide layer. Too little force and the contact resistance is unstable — which shows up as noise in exactly the measurement you are making. Too much and you lift a pad.

## Where the force goes

Every force you apply to a connector is reacted somewhere. Pressing a probe onto a test point flexes the board; if the board is supported only at its corners, the flex lands in the middle, where the BGA is. Repeated flexing fatigue-cracks solder balls — a failure that appears weeks later and looks like a firmware bug.

Clamp the board near where you press, not at the edges, and support the underside of the pad you are probing.

## Stiction and insertion force

Connector insertion force is specified for a reason: 30 N of insertion force on a 0.5 mm pitch connector, applied at an angle, bends pins. Insert straight, support the housing, and never use the cable as a lever.

## Where this bites

A target that randomly resets during glitching is often a contact problem. The crowbar pulse pulls current, the supply sags, the pogo contact resistance adds to it, and the rail dips below brown-out. Measure at the pin, not at the supply.`,
          essential: [
            "τ = F·r: torque specs exist because over-torque changes impedance and cracks joints.",
            "Contact resistance is only stable with enough normal force.",
            "Every probing force flexes the board — clamp near the probe point.",
            "Random resets during glitching are often contact resistance, not firmware.",
          ],
          skip: "Statics of trusses, friction coefficients and material yield criteria.",
          applies: [],
        },
        {
          id: "energy-power",
          title: "Energy, power and where it goes",
          minutes: 12,
          summary:
            "Work, dissipation, capacitor energy and inrush — the accounting behind every rail on the board.",
          body: `## Work, energy, power

Work is force through a distance, W = F·d, in joules. Power is energy per second, P = W/t, in watts. Electrically, P = V·I, which with Ohm's law becomes P = I²R = V²/R. That single pair of substitutions answers most thermal questions: a 0.1 Ω shunt carrying 2 A dissipates 0.4 W, which in an 0603 package is a hot part.

## Stored energy

A capacitor holds E = ½CV². A 470 µF bulk capacitor at 12 V stores 34 mJ — trivial in absolute terms, but it can deliver a lot of current for a microsecond, which is exactly what a decoupling network is for. An inductor holds ½LI², and unlike a capacitor it resists changes in current: interrupt an inductor's current and the voltage spikes until something breaks down.

That is the mechanism behind a crowbar glitch: short the rail, current ramps in the inductance of the supply path, then release, and the collapsing field drives the rail below ground for a moment.

## Inrush

At power-on, discharged capacitors look like a short. A 100 µF bank charging through 0.5 Ω of trace resistance draws 24 A for the first instant. That is why supplies have soft-start and why hot-plugging a board can brown out everything else on the rail.

## Energy per operation

Modern MCUs do tens of nanojoules per instruction. That is the number that makes power analysis possible: the energy of a single AES round is small but finite, and it is correlated with the data being processed. Every meaningful side-channel attack is an energy accounting argument.

## Where this bites

A board that resets only when the motor starts is an inrush and ground-bounce problem, not a software one. Measure the rail at the MCU pin with a fast scope while the load switches.`,
          essential: [
            "P = I²R = V²/R answers most questions about what runs hot.",
            "Capacitors store ½CV²; inductors store ½LI² and spike when interrupted.",
            "Inrush is the discharged-capacitor short at power-on.",
            "Per-operation energy is why power analysis works at all.",
          ],
          skip: "Rotational mechanics and thermodynamic work cycles.",
          applies: [],
        },
        {
          id: "momentum-shock",
          title: "Momentum, impulse and shock",
          minutes: 10,
          summary:
            "What a drop actually does to a board: impulse, peak acceleration, resonance and solder fatigue.",
          body: `## Impulse

Momentum is p = mv. An impulse changes momentum: F·Δt = Δp. The same change in momentum delivered over a shorter time is a larger force — which is why a board landing on a hard floor sees hundreds of g while the same board landing on foam sees tens.

Drop a 100 g board from 1 m. It arrives at v = √(2gh) ≈ 4.4 m/s with p = 0.44 kg·m/s. If it stops in 1 ms, the average force is 440 N, about 450 g. If it stops in 5 ms on foam, 88 N. Same drop, five times less force.

## Resonance

Every PCB has mechanical resonances — typically a few hundred hertz to a few kilohertz for a bare board, lower for a large one. Shake it at its resonant frequency and the displacement at the centre is many times the displacement at the edge. That is where the biggest solder strains are, and why large BGAs near the middle of an unsupported board are the parts that crack.

## Fatigue

Solder does not fail on the first shock; it fails after many cycles of modest strain. A bench that repeatedly presses a probe into the same spot is running a low-cycle fatigue test on the joint underneath. Thermal cycling does the same thing: the board and the package expand by different amounts, and the joint absorbs the difference.

## Where this bites

A device that works on the bench and fails in the field is often a mechanical problem. Ask how it is mounted, what it is dropped onto, and how many times — then look at the joints of the heaviest components.`,
          essential: [
            "F·Δt = Δp: the same drop over a shorter stop is a bigger force.",
            "A 1 m drop is roughly 450 g at 1 ms stopping time.",
            "Resonance amplifies displacement at the board's centre, where BGAs fail.",
            "Solder fails by fatigue over cycles, not on the first hit.",
          ],
          skip: "Stress-strain tensors, beam deflection formulas and modal analysis.",
          applies: [],
        },
      ],
    },
    {
      id: "thermo",
      title: "Heat and temperature",
      dek: "Thermal mass, thermal resistance, and what temperature does to a target's behaviour.",
      lessons: [
        {
          id: "heat-temperature",
          title: "Heat, temperature and thermal mass",
          minutes: 10,
          summary:
            "Why a small part heats fast, what a copper pour really buys you, and how to think in transients.",
          body: `## They are not the same thing

Temperature is the average kinetic energy of the atoms; heat is energy in transit because of a temperature difference. A tiny resistor and a large heatsink can both be at 60 °C, but the resistor took milliseconds to get there and the heatsink took minutes.

The relation is Q = mcΔT: energy equals mass times specific heat times temperature change. Copper's specific heat is 385 J/(kg·K), so 10 g of copper takes 3.85 J to rise 10 K. At 1 W of dissipation, that is nearly four seconds — the pour under a regulator is a thermal buffer on that timescale, and nothing at all on a one-second timescale.

## Thermal mass in practice

A small SOT-23 package with a few square millimetres of copper has a thermal time constant of seconds. A TO-220 on a heatsink has tens of seconds. This matters when you measure: probing a part with a thermocouple takes longer than the part's own time constant, so you read the probe, not the part.

## Transient heating and glitching

A voltage glitch dumps energy into a rail for microseconds. The junction temperature barely moves — the thermal time constant is milliseconds at the very fastest. So glitch effects are electrical, not thermal. Conversely, holding a device at a temperature for minutes changes leakage, thresholds and timing: that is the thermal side channel.

## Where this bites

A thermal fault that appears instantly is electrical. A fault that appears after 40 seconds of load and vanishes when you blow on the board is thermal. The timescale tells you which one you are chasing.`,
          essential: [
            "Temperature is average atomic energy; heat is energy moving between bodies.",
            "Q = mcΔT: copper needs 385 J per kg per kelvin.",
            "Thermal time constants run from seconds in a small package to tens of seconds on a heatsink.",
            "Glitch effects are electrical; thermal effects need seconds to appear.",
          ],
          skip: "Heat capacity of gases, thermodynamic cycles and entropy derivations.",
          applies: [],
        },
        {
          id: "thermal-resistance",
          title: "Thermal resistance and junction temperature",
          minutes: 12,
          summary:
            "θJA, the Tj equation, sizing a heatsink, and why airflow changes the answer so much.",
          body: `## The thermal circuit

Heat flow is treated exactly like current: a temperature difference drives it through a thermal resistance. Tj = Ta + P·θJA, where θJA is junction-to-ambient thermal resistance in °C/W. A part dissipating 0.5 W with θJA = 120 °C/W in a 25 °C room sits at 85 °C junction temperature. Add a heatsink that drops the path to 40 °C/W and the same part runs at 45 °C.

θJA is not a property of the package alone. It is the whole path: die to case, case to board, board to air. That is why datasheet numbers assume a specific copper area and still warn that real boards differ.

## Sizing a heatsink

Work backwards from the limit. If the junction must stay under 125 °C, ambient is 40 °C and the part burns 2 W, the total allowed θ is (125 − 40)/2 = 42.5 °C/W. Subtract the junction-to-case resistance, then pick a heatsink below what remains.

Airflow changes everything. Natural convection gives maybe 10–20 °C/W for a small sink; forced air at 2 m/s can halve that. A fan that stalls is worse than no fan, because the thermal design assumed it.

## Measuring it

A thermocouple or IR camera reads the package surface, which is not the junction. Junction temperature is usually inferred from a calibrated parameter — a forward diode drop, or the leakage of a known structure — measured before and after the load. Thermocouples also load the thing they measure: a bead against a small package is a heatsink.

## Where this bites

A regulator that works on the bench and shuts down in an enclosure is a thermal-resistance problem. The enclosure did not change the power; it changed θ.`,
          essential: [
            "Tj = Ta + P·θJA: heat is current, temperature difference is voltage.",
            "Allowed θ = (Tj_max − Ta)/P; then subtract junction-to-case.",
            "Forced air can halve θ; a stalled fan is worse than none.",
            "Surface temperature is not junction temperature.",
          ],
          skip: "Thermal impedance curves over time, and CFD.",
          applies: [],
        },
        {
          id: "thermal-effects",
          title: "What temperature does to a target",
          minutes: 12,
          summary:
            "Leakage, thresholds and timing margins — temperature as both an attack and an obstacle.",
          body: `## Leakage doubles roughly every 10 K

Subthreshold leakage is exponentially sensitive to temperature: a rule of thumb for silicon is that it roughly doubles for every 10 °C rise. Static current at 85 °C can be an order of magnitude above the 25 °C figure. That is why battery life is specified at room temperature and why a hot phone drains faster doing nothing.

Threshold voltage falls as temperature rises, so transistors turn on more easily and switch a little faster — until mobility degradation takes over and they slow down. The crossover is why timing does not simply improve with heat.

## Timing margins move

A path that meets setup timing at 25 °C can miss it at 85 °C, and a path that fails at −20 °C can pass in a warm room. If a glitch works on a cold board and fails after ten minutes, you are fighting a temperature-dependent margin, not a bad cable.

## Temperature as a tool

- **Heat** raises leakage and shifts thresholds: useful for characterising a target, and for finding paths whose margin is thin.
- **Freeze spray** on a single package can restore a marginal path long enough to read a protected region.
- **Temperature as a side channel:** leakage depends on the data being processed, so a sensitive thermal sensor can, in principle, recover it. Slow, but real.

## Stability matters more than the value

For repeatable captures, the target should be thermally stable. A board that is still warming drifts its clock and its leakage, and averaging smears. Let the target sit at temperature for several minutes before a long capture run; note the temperature in the log, because a result that only reproduces cold is not a result.`,
          essential: [
            "Leakage roughly doubles every 10 K — static current is not a constant.",
            "Timing margins can fail hot or cold; a temperature-dependent result is a margin problem.",
            "Heat and freeze spray are diagnostic tools, not just hazards.",
            "Let the target reach thermal equilibrium before long capture runs.",
          ],
          skip: "Detailed temperature coefficients and electro-thermal simulation.",
          applies: [],
        },
      ],
    },
    {
      id: "em",
      title: "Electromagnetism",
      dek: "Fields, capacitance, inductance, induction and transmission lines: how signals actually travel.",
      lessons: [
        {
          id: "field-potential",
          title: "Electric fields, potential and shielding",
          minutes: 12,
          summary:
            "Field against potential, equipotentials, ground as a reference rather than a sink, and why a shield works.",
          body: `## Field and potential

An electric field is force per unit charge, measured in volts per metre. Potential is energy per unit charge, in volts. The two are the same information: E = −dV/dx. A 1 V difference across 1 mm is a field of 1000 V/m — small in absolute terms, but enough to couple into a nearby high-impedance node.

Equipotential surfaces are perpendicular to field lines. A ground plane is an attempt to make a whole surface one equipotential; every milliohm of impedance between two points on it means they are not, and the difference is what ground bounce means.

## Shielding

A conductive enclosure blocks electric fields almost completely: charges rearrange on its surface until the interior field is zero. That is why a metal can over an RF section works, and why a shield with a long pigtail ground connection does not — the pigtail's inductance is the path the shield current must take.

Magnetic fields are a different problem. A static magnetic field passes through copper as if it were not there. Only high-permeability material (mu-metal) or a changing field with a thick conductor (eddy currents) does anything. This is the single most common shielding mistake.

## Ground is a circuit

Current returns. The return path is part of the loop, and its impedance is part of the circuit. A single-point ground for a quiet analog section keeps noisy digital return currents out of it. A ground plane under a fast trace gives the return current a short, low-inductance path directly beneath the trace.

## Where this bites

A 16-bit ADC that reads noise only when a motor runs is a return-current problem. The motor's current is sharing your analog ground. Fix the path, not the filter.`,
          essential: [
            "E = −dV/dx: field and potential are the same information.",
            "Ground is a reference with impedance; ground bounce is a voltage across it.",
            "A shield blocks electric fields; it does nothing for a static magnetic field.",
            "Return current follows the path of least impedance, usually under the trace.",
          ],
          skip: "Maxwell's equations in differential form and boundary-value problems.",
          applies: [],
        },
        {
          id: "capacitance",
          title: "Capacitance, dielectrics and loading",
          minutes: 12,
          summary:
            "C = εA/d, why decoupling works, and how a probe's own capacitance changes the circuit it measures.",
          body: `## The formula and what it means

C = ε₀εᵣA/d. Area up, distance down, capacitance up. Two conductors near each other are a capacitor whether you wanted one or not: a trace over a ground plane, two adjacent pins, a probe tip next to a signal.

εᵣ for FR-4 is about 4.3, for air 1.0, for alumina 9. A dielectric that stores more energy per volt gives more capacitance for the same geometry — and a lower impedance at high frequency.

## Impedance falls with frequency

Z = 1/(2πfC). A 100 nF capacitor is 1.6 kΩ at 1 kHz and 1.6 Ω at 1 MHz. That is why decoupling is a high-frequency device: at the frequency where the supply impedance matters, the capacitor is nearly a short.

But a real capacitor has inductance: the package and the vias. Above its self-resonant frequency the capacitor becomes an inductor, and adding more of the same value does not help. That is why designs use several values and, more importantly, place them close to the pin with short via paths.

## Loading

A probe with 10 pF of tip capacitance on a 1 kΩ node forms a pole at 1/(2π·1000·10p) ≈ 16 MHz. Above that, the probe attenuates what it measures. On a 10 MΩ scope input the resistance is irrelevant and the capacitance is everything.

The same effect explains why a long unshielded wire changes a circuit's behaviour: you added tens of picofarads to a node that cares.

## Where this bites

A crystal oscillator that stops when you touch the probe is being loaded, not failing. A decoupling capacitor placed 5 mm away with a thin trace is a capacitor in series with an inductor — check the loop, not the value.`,
          essential: [
            "C = ε₀εᵣA/d: proximity and area, not intent, create capacitance.",
            "Z = 1/(2πfC): capacitance is a high-frequency short.",
            "Every capacitor has package inductance and a self-resonant frequency.",
            "Probe capacitance loads the node and rolls off high frequencies.",
          ],
          skip: "Boundary conditions, displacement current derivations, ferroelectric materials.",
          applies: [],
        },
        {
          id: "inductance",
          title: "Magnetic fields, inductance and ground loops",
          minutes: 12,
          summary:
            "V = L·di/dt, stored energy, loop inductance, and why the ground lead on a scope probe ruins fast edges.",
          body: `## Inductance is geometry

A current creates a magnetic field; a changing current creates a changing field, which induces a voltage opposing the change. That is inductance, V = L·di/dt. It depends on the area of the current loop, not on the component: the loop is the whole path out and back.

A 10 cm scope ground lead and its probe tip form a loop of perhaps 100 nH. Driving 1 A in 10 ns through it produces 10 V of drop — that is the ringing and the false glitch you see on fast edges. The short ground spring exists to shrink the loop.

## Energy and interruption

An inductor stores ½LI². A relay coil at 12 V, 100 mA has 50 mW of stored energy; interrupt it in a microsecond and the voltage across the switch is hundreds of volts. That is why coils need flyback diodes and why hot-unplugging a board with inductance in the supply path produces spikes.

## Loops and crosstalk

Two adjacent traces carrying changing currents share magnetic coupling proportional to their loop areas and their separation. Minimising loop area — a return plane directly beneath the trace — reduces both emissions and susceptibility. Splitting a ground plane under a trace forces the return current to detour, which enlarges the loop, which makes the problem worse. That is why you never route a fast signal across a plane split.

## Where this bites

A transient that appears on the scope but not in the device is usually the probe's ground lead. Confirm with a short ground spring, or by probing ground itself and seeing the same event.`,
          essential: [
            "V = L·di/dt; inductance is the area of the whole current loop.",
            "A long scope ground lead adds roughly 100 nH and fabricates fast transients.",
            "Interrupting an inductor's current produces a large voltage spike.",
            "Never route a fast signal across a split in its return plane.",
          ],
          skip: "Biot–Savart calculations and mutual inductance matrices.",
          applies: [],
        },
        {
          id: "faraday-loops",
          title: "Faraday's law, loop area and near-field probes",
          minutes: 11,
          summary:
            "EMF = −dΦ/dt: why twisting a pair works, and how a loop of wire becomes a measurement instrument.",
          body: `## The law

A changing magnetic flux through a loop induces an electromotive force: EMF = −dΦ/dt, where Φ is the field times the area it passes through. The minus sign is Lenz's law: the induced current opposes the change that made it.

Two consequences follow immediately. A larger loop picks up more; a faster change induces more. A 1 cm² loop in a field changing at 1 T/s sees 100 µV. In a switching supply's near field, that is an audible interference source in a high-gain amplifier.

## Twisting, shielding, routing

Twist a signal and its return together and the loop area collapses to nearly nothing — the field through one half-turn cancels the field through the next. That is why twisted pair works, and why ribbon cable with a ground between every signal is so much quieter than a ribbon with one ground at the end.

A shield around a signal works the same way: the induced current flows in the shield, not the signal conductor. Ground the shield at one end to avoid a ground loop; ground it at both ends only when the shield must also carry RF return current.

## The probe

A near-field probe is a deliberate, small loop. Its output is proportional to the rate of change of the flux through it, so it responds to di/dt and to switching currents. Position it over a package and you are reading the current in the wires underneath — including the current that depends on the data being processed. That is the whole basis of electromagnetic side-channel analysis.

Bandwidth matters: the loop's own inductance and the cable's capacitance set a resonance. A probe that rings at 300 MHz is reporting its own resonance, not the target's emission.

## Predict, then compare

Before reading on, commit to an answer for each of these. Both are one-loop circuits with a bar magnet; the only difference is what is moving.

Case A: hold a magnet still beside a stationary loop. What current flows?

Case B: move the same magnet away from the loop at constant speed. What current flows, and in which direction?

Now contrast them. Case A: nothing is changing, dΦ/dt is zero, no current. Case B: flux is decreasing through the loop, so the induced current flows to oppose the loss — it flows in the direction that makes its own field point the same way as the departing magnet's field, holding the flux up. Getting the direction right means identifying the change first and only then opposing it. Learners in a controlled study who worked pairs of cases like these before formal instruction made measurably better qualitative predictions and fewer direction errors than learners who started from the formal law. The contrast is the teaching.

## Where this bites

Two boards, same firmware, one fails EMC. The difference is often one cable's loop area. Look at the harness before redesigning the board.`,
          essential: [
            "EMF = −dΦ/dt: more area or faster change, more induced voltage.",
            "Twisting signal and return collapses the loop area and cancels pickup.",
            "A near-field probe is a small loop measuring di/dt — the basis of EM attacks.",
            "Probe resonance limits usable bandwidth; above it you measure the probe.",
          ],
          skip: "Vector calculus forms of Faraday's law and retarded potentials.",
          applies: [],
        },
        {
          id: "transmission-lines",
          title: "Transmission lines, impedance and reflections",
          minutes: 13,
          summary:
            "Why a trace is a transmission line, what 50 Ω means, and when termination is mandatory.",
          body: `## When a wire becomes a line

A trace is a transmission line when its length is a significant fraction of the rise time's electrical length. The usual rule: if the round-trip delay exceeds the rise time — roughly, trace longer than about one-sixth of the rise-time distance — reflections matter. At 150 mm/ns in FR-4, a 1 ns edge makes anything past 25 mm a transmission line.

A line has a characteristic impedance Z₀ set by its geometry: trace width, dielectric thickness, dielectric constant. It is not resistance; a 50 Ω line has essentially zero DC resistance and still presents 50 Ω to a fast edge.

## Reflections

At the far end, Γ = (Z_L − Z₀)/(Z_L + Z₀). A 100 Ω load on a 50 Ω line reflects +1/3 of the incident wave. An open end reflects +1, a short reflects −1. The reflected wave adds to or subtracts from the incident one, producing overshoot, undershoot and ringing — and, if it crosses a threshold twice, a double clock edge.

Termination absorbs the wave: a series resistor at the driver matching Z₀, a parallel resistor to a rail at the receiver, or a differential pair's internal termination. Series termination is cheap and common on point-to-point clocks.

## Why 50 Ω

It is a compromise between loss (lower impedance is better for a given dielectric) and power handling (higher is better), landing near 50 Ω for coax, and the PCB world followed because the connectors and cables already existed. 75 Ω survives in video and telecom for historical reasons.

## Where this bites

A 100 MHz clock with a 1 ns edge routed 10 cm without termination will ring. The ring is not a bad chip; it is a mismatched line. Fix the geometry or terminate it — do not add a capacitor and hope.`,
          essential: [
            "A trace is a line once its length is comparable to the edge's electrical length.",
            "Γ = (Z_L − Z₀)/(Z_L + Z₀): mismatch reflects, match absorbs.",
            "Terminate with series at the driver or parallel at the receiver.",
            "50 Ω is an industry compromise, not a law of physics.",
          ],
          skip: "Telegrapher's equation solutions, Smith charts, s-parameters beyond reflection.",
          applies: [],
        },
      ],
    },
    {
      id: "waves",
      title: "Waves, optics and RF",
      dek: "Wavelength, reflection, resonance and the probes that turn fields into traces.",
      lessons: [
        {
          id: "waves-basics",
          title: "Waves, phase and resonance",
          minutes: 10,
          summary:
            "v = fλ, superposition, standing waves, and why a long cable rings at particular frequencies.",
          body: `## The relation

v = fλ. In a vacuum, 300 MHz has a 1 m wavelength; at 1 GHz it is 30 cm. In FR-4 the velocity is roughly half that, so a 1 GHz signal has a 15 cm wavelength on a board. Wavelength is the ruler for deciding whether something is electrically small.

Phase is the position within the cycle, in degrees or radians. Two signals of the same frequency can be summed; the result depends entirely on their phase difference. In phase, they add; 180° out, they cancel. Every interference problem is a phase problem in disguise.

## Superposition and standing waves

Linearity means waves add. Send a wave down a cable, reflect it at the far end, and the forward and backward waves interfere. At frequencies where the round trip is a whole number of half-wavelengths, they form a standing wave: fixed nodes of zero amplitude and antinodes of double amplitude.

That is why a long cable rings at particular frequencies, why a stub of the wrong length ruins a match, and why a probe cable can resonate and show you a peak that the target never produced.

## Damping

Real systems lose energy: resistance, dielectric loss, radiation. A high-Q resonator rings for many cycles; a low-Q one dies quickly. A crystal is deliberately high-Q, which is why it keeps time and why it is also easy to pull off frequency with a little capacitance.

## Where this bites

A capture with a periodic artefact that changes when you move the probe cable is a cable resonance, not a target behaviour. Shorten the lead or terminate it.`,
          essential: [
            "v = fλ: at 1 GHz in FR-4, a wavelength is roughly 15 cm.",
            "Phase decides whether two signals add or cancel.",
            "Reflections form standing waves; resonance is geometry, not magic.",
            "A cable that rings is part of your measurement, not your target.",
          ],
          skip: "Wave equations in three dimensions, dispersion relations, Fourier optics.",
          applies: [],
        },
        {
          id: "reflection-refraction",
          title: "Reflection, refraction and looking inside a chip",
          minutes: 11,
          summary:
            "Impedance mismatch in wires and refractive index in optics — the same idea in two media.",
          body: `## One idea, two contexts

Whenever a wave meets a change in the medium, part of it reflects and part continues. In a transmission line the mismatch is impedance; in optics it is refractive index. The reflection coefficient has the same shape: (Z₂ − Z₁)/(Z₂ + Z₁) for lines, (n₁ − n₂)/(n₁ + n₂) for light at normal incidence.

Refraction is the change in direction when the speed changes: Snell's law, n₁sinθ₁ = n₂sinθ₂. A lens works by shaping the wavefront through a curved interface.

## Why optics matters to a hardware attacker

Silicon is transparent in the near infrared — beyond about 1.1 µm, photons have less energy than the band gap and pass through instead of being absorbed. That single fact is the foundation of backside imaging: thin the package, polish the die, and look through the substrate at the transistors.

Resolution is limited by diffraction: roughly λ/(2·NA). At 1.3 µm with a 0.7 NA lens, that is about 0.9 µm — enough to see individual transistors on older processes, not on modern ones. Immersion and solid immersion lenses push the number down.

Reflections at every interface cost light. Anti-reflection coatings, index-matching oil and polished surfaces are not cosmetic; each uncoated interface throws away a few percent of the signal you are already starved of.

## Where this bites

A decapsulation that appeared to work but images nothing usually has a rough or contaminated surface. Polish, index-match, and check the illumination before blaming the camera.`,
          essential: [
            "Reflection is a mismatch in impedance or refractive index — same equation, different medium.",
            "Silicon is transparent past about 1.1 µm, which enables backside imaging.",
            "Resolution ≈ λ/(2·NA): wavelength sets the floor.",
            "Every uncoated interface loses light; surface quality dominates the image.",
          ],
          skip: "Fresnel equations at arbitrary angles, thin-film interference.",
          applies: [],
        },
        {
          id: "antennas-probes",
          title: "Near field, far field and probes",
          minutes: 12,
          summary:
            "How a loop or a stub turns a field into a voltage, and why probe position decides what you measure.",
          body: `## Two regions

The boundary is around λ/2π. At 1 GHz that is about 5 cm. Inside it you are in the near field, where the electric and magnetic parts can be considered separately and the field strength falls steeply with distance. Outside it you are in the far field, where the wave is electromagnetic and falls as 1/r.

Side-channel work happens in the near field, almost always within a centimetre of the package. That is good news: the signal is strong, and a small probe is enough.

## Two probe types

- **H-field (loop) probe:** a coil that responds to changing magnetic flux, so it measures current — di/dt. Directional, and best for finding the current paths inside a package.
- **E-field (stub) probe:** a short conductor that responds to voltage. Sensitive to the node it is near, and harder to interpret because it picks up everything nearby.

Both are resonant structures. Their usable bandwidth ends where they ring, so a probe specified to 1 GHz is not useful at 2 GHz no matter what the amplifier does.

## Position is the measurement

The field above a package is not uniform: it is strongest directly over the wire or via carrying the current you care about. Move the probe a millimetre and the amplitude can halve. That is why EM attacks use a fixed, repeatable positioner, and why a hand-held probe gives inconsistent results even when the attack is sound.

## Where this bites

Two people run the same EM attack and get different trace counts. One clamped the probe; the other held it. Position repeatability is worth more than a better amplifier.`,
          essential: [
            "Near field is inside λ/2π — at 1 GHz, about 5 cm.",
            "A loop probe reads di/dt; a stub probe reads voltage.",
            "Every probe is resonant; usable bandwidth ends at its resonance.",
            "Sub-millimetre position changes dominate trace amplitude — clamp the probe.",
          ],
          skip: "Antenna gain patterns, Friis transmission, array theory.",
          applies: [],
        },
      ],
    },
    {
      id: "solid",
      title: "Solid state and devices",
      dek: "Bands, carriers, junctions and transistors — the physics behind every trace you capture.",
      lessons: [
        {
          id: "lattice-bands",
          title: "Crystals, bands and band gaps",
          minutes: 12,
          summary:
            "Why silicon conducts a little, why it conducts more when hot, and what the band gap buys you.",
          body: `## From atoms to bands

In a crystal, the periodic lattice forces electron energies into allowed bands separated by forbidden gaps. The highest filled band at zero kelvin is the valence band; the next is the conduction band. The gap between them is the band gap: 1.12 eV for silicon, 1.42 for GaAs, 3.26 for GaN.

A 1.12 eV gap means a photon below about 1.1 µm wavelength has enough energy to lift an electron across it — which is why silicon photodiodes work there, and why silicon is transparent to longer wavelengths. The same number explains why silicon solar cells respond where they do.

## Thermal generation

At any temperature above zero, thermal energy knocks a few electrons across the gap, leaving holes behind. The number is exponentially sensitive to temperature: roughly doubling every 10 K for leakage-relevant mechanisms. This is why a diode's reverse leakage rises so steeply with heat, and why a chip's static current does too.

## Mobility

Carrier mobility falls with temperature, because lattice vibrations scatter carriers more as the lattice gets hotter. Doping also scatters: heavy doping lowers mobility. The two effects pull in opposite directions, which is why a transistor's on-current is only weakly temperature-dependent while its off-current is strongly so.

## Why silicon

Silicon's oxide (SiO₂) is a superb insulator that grows natively and passivates the surface, which is what made the MOSFET manufacturable. Germanium has higher mobility but a poor native oxide and much higher leakage. Wide-bandgap materials such as SiC and GaN trade mobility for breakdown field, which is why they win in power electronics.

## Where this bites

A device that works cold and leaks hot is behaving exactly as the physics says. If a fault only appears warm, suspect leakage, not a logic bug.`,
          essential: [
            "Band gap sets the physics: 1.12 eV for Si, so transparency beyond about 1.1 µm.",
            "Thermal generation doubles leakage roughly every 10 K.",
            "Mobility falls with temperature while leakage rises — on-current is flatter than off-current.",
            "SiO₂ is the reason silicon won, not raw carrier speed.",
          ],
          skip: "Bloch's theorem, band structure calculations, effective mass tensors.",
          applies: [],
        },
        {
          id: "doping-carriers",
          title: "Doping, carriers and resistivity",
          minutes: 12,
          summary:
            "Donors, acceptors, majority carriers, and the sheet resistance that ends up in your layout.",
          body: `## Doping

Pure silicon is a poor conductor. Adding a pentavalent impurity (phosphorus, arsenic) leaves a loosely bound electron that joins the conduction band: n-type, electrons are majority carriers. Adding a trivalent impurity (boron) creates a hole: p-type, holes are majority.

Doping levels run from about 10¹⁵ cm⁻³ (lightly doped, high resistance) to 10²⁰ cm⁻³ (heavily doped, low resistance, called n+ or p+). The doping profile, not the geometry alone, is what a chip designer actually designs.

## Conductivity

σ = q(μₙn + μₚp), where q is the electron charge, μ the mobilities and n, p the carrier concentrations. Resistivity is its reciprocal. A lightly doped region is a resistor; a heavily doped one is a wire. That is why the same material can be both.

For a thin layer, the useful quantity is sheet resistance R_s = ρ/t, quoted in ohms per square. A trace of 10 squares of 0.05 Ω/sq material is 0.5 Ω, regardless of the actual dimensions — the square count is what matters.

## Drift and diffusion

Carriers move under a field (drift, velocity proportional to field at low fields, saturating at high fields) and under a concentration gradient (diffusion). Every device — diode, BJT, MOSFET — is a story about which of these dominates where.

## Where this bites

Measuring 3 Ω on a line that should be 0.3 Ω: the probe contact resistance is in series with the measurement. A Kelvin (four-wire) measurement removes it, because the sense leads carry no current.`,
          essential: [
            "n-type: donors add electrons; p-type: acceptors add holes.",
            "σ = q(μₙn + μₚp); doping sets resistance more than geometry does.",
            "Sheet resistance in ohms per square makes layout arithmetic trivial.",
            "Use a four-wire measurement when contact resistance is comparable to the value.",
          ],
          skip: "Fermi-Dirac statistics and carrier lifetime recombination models.",
          applies: [],
        },
        {
          id: "pn-junction",
          title: "The PN junction and IO leakage",
          minutes: 12,
          summary:
            "Depletion, the 0.7 V drop, reverse leakage — and why an ESD diode can leak your data.",
          body: `## The junction

Join p and n material and electrons diffuse across, leaving behind fixed ionised dopants: a depletion region with a built-in potential. For silicon that potential is about 0.7 V, which is why a forward-biased diode drops roughly that before conducting meaningfully.

Forward bias narrows the depletion region and current rises exponentially: I = Iₛ(e^(V/V_T) − 1), with V_T ≈ 26 mV at room temperature. A 60 mV change in V changes the current by a factor of ten — the same exponential that makes a diode a thermometer.

Reverse bias widens the depletion region and only leakage flows: thermally generated carriers, plus avalanche or Zener breakdown if you push the voltage far enough. Reverse leakage is tiny and strongly temperature-dependent.

## Why this matters at an IO pin

Every pin has ESD protection: usually a diode to the supply rail and one to ground. Those diodes are reverse-biased in normal operation, so they leak — and the leakage depends on the voltage across them, on temperature, and on the state of the internal circuitry they sit next to.

If a pin's protection diode shares a rail with an active block, the current drawn by that block can modulate the pin's leakage. Sensitive external measurement can then read something about internal activity. This is one route by which a protected pin still leaks information.

## Where this bites

A pin that reads 0.4 V instead of 0 V when the device is off is being held by a leakage path, not a pull-down. Find the path before adding a stronger pull-down, which only hides it.`,
          essential: [
            "Forward drop is about 0.7 V in silicon; current is exponential in voltage.",
            "60 mV changes forward current by 10× — a diode is a thermometer.",
            "Reverse leakage is thermally generated and temperature-sensitive.",
            "ESD diodes leak, and their leakage can be modulated by internal activity.",
          ],
          skip: "Shockley equation derivations, junction capacitance models, breakdown physics.",
          applies: [],
        },
        {
          id: "mosfet",
          title: "The MOSFET and why power traces leak",
          minutes: 13,
          summary:
            "Threshold, channel, gate charge, dynamic power and subthreshold leakage — the mechanism behind a CPA trace.",
          body: `## How it switches

A MOSFET is a capacitor with a controllable channel. Raise the gate above the threshold voltage and an inversion layer of carriers connects source and drain; lower it and the channel disappears. The gate itself draws almost no steady current — it is a capacitance, charged and discharged every transition.

Switching energy is CV² per transition (½CV² for a full charge from zero, and again to discharge, so CV²f for a clock running at f). A 10 pF node at 1.8 V switching at 100 MHz burns 3.2 mW — which is why clock frequency and voltage dominate a power budget.

## Where the current actually flows

During a transition, both the pull-up and pull-down networks conduct briefly: short-circuit current. The capacitance charges from the rail through the pull-up, then discharges to ground. The current drawn from the rail therefore depends on how many nodes switch, how large their capacitance is, and — crucially — what value was on those nodes before the transition.

That last point is the whole basis of power analysis. If a bus flips from 0x00 to 0xFF, more nodes change than if it flips from 0xFF to 0xFF. The instantaneous current is data-dependent, and a shunt resistor or an EM probe can see it.

## Leakage

Below threshold the channel does not fully disappear; subthreshold conduction falls exponentially with gate voltage but never reaches zero. It rises steeply with temperature and is a large fraction of static current in modern processes. Static leakage also depends on the state the circuit is holding, which is a second, slower data-dependent channel.

## Where this bites

A trace that looks like noise often has the clock in it. Trigger on the clock, average, and the data dependence appears at the harmonic where the switching current is largest.`,
          essential: [
            "The gate is a capacitor; switching energy is CV² per transition.",
            "Rail current depends on how many nodes flip — that is the leak.",
            "Subthreshold leakage never reaches zero and rises steeply with temperature.",
            "Trigger on the clock and average at the harmonic with most switching current.",
          ],
          skip: "Device equations in the linear and saturation regions, short-channel effects.",
          applies: [],
        },
      ],
    },
    {
      id: "noise",
      title: "Noise and quantum limits",
      dek: "Photons, thermal noise, shot noise: the floor under every capture, and why averaging wins.",
      lessons: [
        {
          id: "photons",
          title: "Photons and light-based attacks",
          minutes: 11,
          summary:
            "E = hc/λ, the photoelectric effect, and why a camera can see a chip switching.",
          body: `## Photon energy

E = hc/λ. At 1.0 µm that is about 1.24 eV; at 1.55 µm about 0.8 eV. Compare with silicon's 1.12 eV gap: photons shorter than about 1.1 µm are absorbed (they can create electron-hole pairs), longer ones pass through.

This single comparison explains three things at once. Silicon photodetectors work below 1.1 µm. Backside imaging works above it, because you are looking through the substrate. And a photon with 1.24 eV carries enough energy to disturb a circuit, which is what a light-based fault injection does.

## Emission

When carriers recombine or are accelerated in a high-field region, they can emit photons. A switching CMOS circuit emits faintly in the near infrared. With a cooled InGaAs camera and long integration, the emission pattern follows the activity — which is how optical fault localisation and some side-channel work begin.

The signal is extraordinarily weak: a handful of photons per switching event. That is why these setups need dark boxes, cooled sensors and long exposures.

## Injection

Shine light on a junction and you generate carriers where you did not want them. A focused laser pulse can flip a single transistor's state at a chosen moment — a precise, repeatable fault injection that needs no electrical contact. Spatial resolution is diffraction-limited, so the same λ/(2·NA) rule applies.

## Where this bites

If your EM measurement changes when the room lights change, you have a photoelectric path you did not intend. Check with the lights off.`,
          essential: [
            "E = hc/λ: 1.0 µm is about 1.24 eV, above silicon's 1.12 eV gap.",
            "Silicon is transparent beyond about 1.1 µm — hence backside imaging.",
            "Switching circuits emit faint NIR photons; cooled cameras can localise them.",
            "A focused laser can inject faults at a chosen transistor.",
          ],
          skip: "Quantum efficiency curves and photon statistics beyond shot noise.",
          applies: [],
        },
        {
          id: "thermal-noise",
          title: "Thermal noise and the measurement floor",
          minutes: 12,
          summary:
            "Johnson noise, kTB, noise figure — and why the resistor in your probe sets the limit.",
          body: `## Johnson noise

Every resistor generates a noise voltage from the thermal motion of carriers: v_n = √(4kTRB), where k is Boltzmann's constant, T the absolute temperature, R the resistance and B the bandwidth.

Numbers worth knowing: a 1 kΩ resistor at room temperature over 1 MHz produces about 4 µV RMS. A 1 MΩ resistor in the same bandwidth produces 127 µV. The noise is white up to very high frequencies and depends on temperature as √T — cooling to 77 K halves the voltage, which is why cryogenic front ends exist.

## kTB

The available noise power from a matched source is kTB: at room temperature, about −174 dBm/Hz. That number is the reference point for every receiver specification. Add bandwidth and you have the floor: 1 MHz of bandwidth is +60 dB, so −114 dBm.

## Noise figure

A real amplifier adds its own noise. Noise figure is the ratio of input SNR to output SNR, in dB. The first stage dominates: a 3 dB NF amplifier in front of a long cable is worth more than a better amplifier at the far end.

## What this means for a capture

Your shunt resistor, your probe's source impedance and your front-end bandwidth together set the noise floor. Averaging reduces the random part by √N, but the resistor's own noise is part of the signal you are averaging, so the improvement is bounded by the source. Lower the bandwidth to what the signal actually occupies, and the floor drops with it.

## Where this bites

An attack that needs 10 million traces is usually a front-end problem: too much bandwidth, too much resistance, too little gain before the digitiser.`,
          essential: [
            "v_n = √(4kTRB): resistance and bandwidth set the floor.",
            "1 kΩ over 1 MHz is about 4 µV RMS at room temperature.",
            "kTB is −174 dBm/Hz; 1 MHz of bandwidth raises it to −114 dBm.",
            "Reduce bandwidth and source impedance before adding averages.",
          ],
          skip: "Noise temperature, Friis formula derivations, quantum noise squeezing.",
          applies: [],
        },
        {
          id: "shot-noise",
          title: "Shot noise, 1/f and the cost of certainty",
          minutes: 11,
          summary:
            "Discrete carriers, flicker noise, and the information-theoretic reason an attack needs many traces.",
          body: `## Shot noise

Current is discrete charge crossing a barrier. The randomness of arrival gives shot noise: i_n = √(2qIB), proportional to the square root of current and bandwidth. At 1 mA over 1 MHz, that is about 18 nA — small, but it sets a floor that no amount of amplification removes.

Shot noise is fundamental: it is the statistics of counting, not a defect in the amplifier. Optical detectors see it as photon-counting noise; junctions see it as carrier-arrival noise.

## 1/f noise

Below a corner frequency, most devices show noise rising as 1/f — flicker noise. It comes from trapping and release of carriers at defects, so it depends on process and area: bigger devices are quieter. A DC-coupled measurement of a small signal is fighting 1/f; chopping or AC-coupling moves the signal away from the corner.

## Why attacks need many traces

The signal from one AES operation is buried under noise from everything else on the chip. Averaging N traces improves SNR as √N, so recovering a key bit with a given confidence needs a number of traces set by the per-trace SNR. Each trace contributes a little information, and the number of traces is the price of certainty.

This is also why masking and hiding countermeasures work: they either randomise the data dependence, so the correlation never appears, or spread it in time, so alignment fails. Neither makes the physics disappear; both raise the trace count past what an attacker can afford.

## Where this bites

If doubling your trace count does not improve the result, your problem is not noise — it is misalignment, a wrong leakage model, or the wrong clock harmonic.`,
          essential: [
            "Shot noise i_n = √(2qIB) is the statistics of discrete charge.",
            "1/f noise sets the DC floor; AC-couple or chop to escape it.",
            "Averaging improves SNR as √N, so trace count is set by per-trace SNR.",
            "Masking and hiding raise the trace count; they do not remove the physics.",
          ],
          skip: "Noise in quantum-limited amplifiers, squeezed states, detailed detector models.",
          applies: [],
        },
      ],
    },
  ],
};