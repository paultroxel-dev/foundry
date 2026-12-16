// Physics labs: one per idea that a hardware security engineer actually meets
// on a bench. Each has five steps, five virtual exercises, a prelab, a
// measurement table and a hardware path that works with the kit.
export const PHYSICS_LABS = [
  {
    id: "optics-refraction",
    title: "Refraction, Snell's Law and the Critical Angle",
    category: "circuits",
    subject: "physics",
    simulator: "scope",
    difficulty: "Intro",
    minutes: 35,
    blurb: "A laser, a glass block and a protractor: measure n, find the critical angle, and see why light in a fibre stays in.",
    brief: `Every optical probe, every microscope objective and every LED lens is a refraction problem. Measure the angle in and the angle out of a glass block and you have measured the refractive index of the material, which is the only number that decides how light behaves at that boundary.

The lab ends at the critical angle, where light stops leaving the glass. That single threshold is total internal reflection, and it is why an optical fibre works, why a light pipe in a front panel works, and why a microscope can resolve a die at all.`,
    objectives: [
      "Measure the refractive index of a block from two angles",
      "Predict the critical angle from that index",
      "Explain total internal reflection without drawing a ray that bends the wrong way",
    ],
    steps: [
      "With the room dark, set the laser to a shallow angle on the block's face and mark the incoming and outgoing rays on paper.",
      "Measure the angle of incidence from the normal, not from the surface, and record it.",
      "Measure the angle of refraction inside the block, then compute n = sin θ1 / sin θ2 for three pairs of angles.",
      "Sweep the incidence angle up until the exit ray vanishes into the face: that is the critical angle.",
      "Compare the measured critical angle with asin(1/n) and explain the difference as alignment error.",
    ],
    config: {},
  },
  {
    id: "electrostatics-field",
    title: "Field, Potential and Shielding",
    category: "circuits",
    subject: "physics",
    simulator: "scope",
    difficulty: "Core",
    minutes: 30,
    blurb: "Two plates, a field probe and a grounded can: map a field, measure a potential, and watch a shield remove it.",
    brief: `A field is what a charge would feel. A potential is what a voltmeter reads. The two are different measurements of the same arrangement, and confusing them is the root of most bad EMC reasoning.

The second half of the lab is shielding. You put a grounded conductor between the probe and the field and the reading collapses, not because the field stopped existing, but because the charges in the conductor rearranged until the inside of it had none. That is the whole idea behind a shielded enclosure, a coax cable and an ESD bag.`,
    objectives: [
      "Measure field strength at several distances and check the inverse-square trend",
      "Relate a potential difference to a field over a distance",
      "Show that a grounded shield drops the field inside it to near zero",
    ],
    steps: [
      "Charge the plates and record the field probe reading at three distances, keeping the probe axis perpendicular to the plates.",
      "Measure the potential difference between the plates and divide by the spacing to get an average field.",
      "Compare the two numbers and explain the difference in terms of edge effects.",
      "Slide a grounded metal can over the probe without touching it and record the new reading.",
      "Remove the ground from the can and record again: explain why an ungrounded shield is worse than none.",
    ],
    config: {},
  },
  {
    id: "induction-faraday",
    title: "Faraday, Lenz and the Coil Pulse",
    category: "circuits",
    subject: "physics",
    simulator: "scope",
    difficulty: "Core",
    minutes: 30,
    blurb: "Drop a magnet through a coil and watch the induced pulse invert as it leaves: the sign is Lenz's law doing its job.",
    brief: `A changing flux induces a voltage, and the sign of that voltage always opposes the change that made it. Dropping a magnet through a coil produces two pulses of opposite polarity, one entering and one leaving, and the gap between them is the magnet's flight time through the coil.

This is the physics behind every transformer, every wireless charger, every current probe and every electromagnetic fault injection pulse. It is also the physics that makes a long signal lead act as an antenna, which is why a scope probe's ground lead length changes what you measure.`,
    objectives: [
      "Predict the polarity of the induced pulse from Lenz's law",
      "Show that doubling the turns doubles the amplitude",
      "Relate the pulse width to the magnet's speed through the coil",
    ],
    steps: [
      "Connect the coil across the scope input with a 10x probe and set the timebase to 5 ms/div.",
      "Drop the magnet through the coil from a fixed height and capture the two pulses.",
      "Note the polarity of each pulse and mark which one is the magnet entering and which is leaving.",
      "Double the turns by using the second coil in series and repeat from the same height.",
      "Compare the amplitudes and the widths, then explain both changes with N and dΦ/dt.",
    ],
    config: {},
  },
  {
    id: "capacitance-energy",
    title: "Charge, Time Constant and Stored Energy",
    category: "circuits",
    subject: "physics",
    simulator: "filter",
    difficulty: "Intro",
    minutes: 30,
    blurb: "Charge a capacitor through a resistor and measure τ three ways: the curve, the 63% point, and the energy it holds.",
    brief: `A capacitor is a bucket with a fixed capacity. The time it takes to fill through a resistor is set by τ = RC, and after one τ it is 63% full, after five it is close enough to full that nobody argues.

The number that matters for hardware work is the energy: ½CV². A 470 µF capacitor charged to 12 V holds 34 mJ, which is enough to arc a screwdriver and enough to hold a rail up long enough for a glitch to miss its target. Understanding that number is how you decide whether a rail needs a bulk cap or a bleed resistor.`,
    objectives: [
      "Measure τ from a charge curve and from the 63% point",
      "Compute stored energy and predict discharge time",
      "Explain why a rail with a large capacitor survives a short glitch",
    ],
    steps: [
      "Wire the resistor and capacitor in series across the supply and put the scope across the capacitor.",
      "Close the switch and capture the charge curve, then find the time to reach 63% of the final value.",
      "Compare the measured τ with the calculated RC and record the ratio.",
      "Discharge through the same resistor and check that the fall takes the same time.",
      "Compute ½CV² and explain why a 470 µF cap holds a rail through a 1 µs glitch but not a 10 ms one.",
    ],
    config: {},
  },
  {
    id: "diode-iv-curve",
    title: "The Diode, Forward Drop and Bandgap",
    category: "circuits",
    subject: "physics",
    simulator: "scope",
    difficulty: "Core",
    minutes: 40,
    blurb: "Sweep a diode and draw its I-V curve, then read the bandgap off the colour of the LED built from the same junction.",
    brief: `A diode is a junction, not a switch. It conducts exponentially once the forward voltage is reached, and the number where that happens is set by the material's bandgap: about 0.7 V for silicon, 0.3 V for germanium, and 1.8 to 3.4 V for an LED depending on colour.

The lab draws the curve with a current-limited supply and a meter, then connects the electrical measurement to the optical one. An LED's colour is the bandgap in electron volts expressed as a photon wavelength, which is why blue LEDs were hard to make for thirty years.`,
    objectives: [
      "Measure forward voltage at two currents and check the exponential shape",
      "Read reverse leakage and explain the reverse breakdown knee",
      "Relate an LED's colour to its forward voltage",
    ],
    steps: [
      "Set the supply to 0 V with a 470 Ω series resistor and confirm the diode is the right way round.",
      "Raise the supply in 100 mV steps and record the current at each, stopping at 20 mA.",
      "Plot the curve and find the voltage where the current reaches 1 mA.",
      "Reverse the diode and record the leakage at 5 V, then find where reverse breakdown begins.",
      "Measure the forward voltage of three LEDs of different colours and rank them by bandgap.",
    ],
    config: {},
  },
];

export const PHYSICS_LAB_STEPS = {
  "optics-refraction": [
    {
      kind: "choice",
      q: "You measure an incidence of 40° and a refraction of 25°. What is n for the block?",
      options: ["1.52", "1.00", "0.64", "2.10"],
      answer: 0,
      why: "sin 40 / sin 25 = 0.643 / 0.423 = 1.52. That is ordinary crown glass, and the ratio is the only number the block has.",
    },
    {
      kind: "dial",
      q: "Set the index of the block to the value you would expect for water.",
      target: 1.33,
      tol: 0.02,
      unit: "n",
      min: 1,
      max: 2.5,
      step: 0.01,
      why: "Water is 1.33. Crown glass is 1.52, sapphire is 1.77, and diamond is 2.42, which is why it sparkles.",
    },
    {
      kind: "dial",
      q: "With n = 1.52, set the critical angle in degrees.",
      target: 41,
      tol: 2,
      unit: "deg",
      min: 0,
      max: 90,
      step: 1,
      why: "asin(1/1.52) = 41.1°. Past that angle no light leaves the glass, and the face becomes a mirror.",
    },
    {
      kind: "choice",
      q: "The exit ray vanishes at 41° instead of at the 90° the geometry suggests. Why?",
      options: [
        "Total internal reflection: there is no refracted ray past the critical angle",
        "The laser is not bright enough",
        "The block is too thin",
        "The paper is absorbing the beam",
      ],
      answer: 0,
      why: "Past the critical angle the boundary cannot satisfy Snell's law with a real angle, so all the energy reflects back inside.",
    },
    {
      kind: "note",
      q: "Write the one sentence you would put in a report explaining why an optical fibre keeps light inside.",
      answer: "The core has a higher index than the cladding, so light striking the boundary above the critical angle reflects entirely back into the core.",
      why: "Core index above cladding index is the requirement; the angle being above asin(n_clad/n_core) is the condition. Both, or it leaks.",
    },
  ],
  "electrostatics-field": [
    {
      kind: "choice",
      q: "You double the distance from a charged plate and the field probe reading falls to about a quarter. What does that confirm?",
      options: [
        "The field from a localised charge falls as the inverse square",
        "The probe is broken",
        "The field is uniform",
        "The plates are discharging",
      ],
      answer: 0,
      why: "Inverse square is the signature of a point-like source. A truly infinite plate would give a constant field, which is why the reading at the edges is where the deviation shows.",
    },
    {
      kind: "dial",
      q: "The plates are 10 mm apart and read 100 V. Set the average field in volts per millimetre.",
      target: 10,
      tol: 0.5,
      unit: "V/mm",
      min: 0,
      max: 50,
      step: 0.5,
      why: "100 V over 10 mm is 10 V/mm. Field is potential over distance, and the millimetre is the unit that keeps the numbers human.",
    },
    {
      kind: "choice",
      q: "You slide a grounded metal can over the probe. What happens to the reading inside?",
      options: [
        "It falls to near zero: the conductor rearranged charge to cancel the field inside",
        "It doubles: the metal concentrates the field",
        "It stays the same: metal is transparent to fields",
        "It oscillates",
      ],
      answer: 0,
      why: "A conductor in equilibrium has no field inside it. That is shielding, and it is the whole reason an ESD bag works.",
    },
    {
      kind: "choice",
      q: "You disconnect the can's ground. The reading inside comes back. Why is an ungrounded shield worse than none?",
      options: [
        "The floating conductor takes on a potential and can couple it into what it surrounds",
        "The can stops being conductive",
        "The probe loses calibration",
        "The field disappears",
      ],
      answer: 0,
      why: "A floating shield has nowhere to dump charge, so it becomes a capacitor plate coupling the outside field to the inside. Ground it or leave it off.",
    },
    {
      kind: "note",
      q: "State the difference between field and potential in one line.",
      answer: "Field is force per unit charge at a point; potential is the work per unit charge to move between two points.",
      why: "A voltmeter measures the difference, never the field. That is why you cannot measure a field with a meter alone.",
    },
  ],
  "induction-faraday": [
    {
      kind: "choice",
      q: "A magnet falls through the coil. How many pulses appear on the scope?",
      options: ["Two, of opposite polarity", "One positive pulse", "One negative pulse", "None until it stops"],
      answer: 0,
      why: "One as the magnet enters, one as it leaves. The flux rises then falls, and the induced voltage follows the derivative of the flux, so the sign flips.",
    },
    {
      kind: "choice",
      q: "Which law fixes the polarity of the pulse?",
      options: ["Lenz's law", "Ohm's law", "Kirchhoff's current law", "Coulomb's law"],
      answer: 0,
      why: "Lenz: the induced current opposes the change in flux. It is conservation of energy wearing a sign convention.",
    },
    {
      kind: "dial",
      q: "The coil has 200 turns and the single-coil pulse was 40 mV. Set the expected amplitude with 400 turns.",
      target: 80,
      tol: 5,
      unit: "mV",
      min: 0,
      max: 200,
      step: 5,
      why: "V = N dΦ/dt, so doubling N doubles the amplitude. Linearity here is a useful check that you have not saturated anything.",
    },
    {
      kind: "choice",
      q: "You drop the magnet from twice the height. What changes?",
      options: [
        "The pulses are taller and narrower, because the magnet passes faster",
        "The pulses are taller and wider",
        "The pulses are unchanged",
        "The pulses invert",
      ],
      answer: 0,
      why: "Faster passage means a larger dΦ/dt for a shorter time. The area under the pulse stays roughly constant, which is the flux change.",
    },
    {
      kind: "note",
      q: "Why does a long scope ground lead change what you measure?",
      answer: "The lead forms a loop that picks up changing magnetic flux, so the loop itself becomes a source of voltage in series with the probe.",
      why: "This is Faraday's law applied to your own instrument. It is the reason for spring-tip grounds and twisted pairs.",
    },
  ],
  "capacitance-energy": [
    {
      kind: "choice",
      q: "After one time constant, how full is the capacitor?",
      options: ["63%", "50%", "86%", "99%"],
      answer: 0,
      why: "1 - e^-1 = 0.632. The 63% point is the definition of τ in practice, and it is what you measure on the scope.",
    },
    {
      kind: "dial",
      q: "R = 10 kΩ and C = 100 µF. Set τ in seconds.",
      target: 1,
      tol: 0.05,
      unit: "s",
      min: 0,
      max: 5,
      step: 0.05,
      why: "τ = RC = 10e3 × 100e-6 = 1 s. Big resistors and big capacitors make slow circuits, which is exactly how debounce and power-on reset work.",
    },
    {
      kind: "dial",
      q: "Set the stored energy in millijoules for 470 µF at 12 V.",
      target: 33.8,
      tol: 2,
      unit: "mJ",
      min: 0,
      max: 100,
      step: 0.2,
      why: "½CV² = 0.5 × 470e-6 × 144 = 33.8 mJ. Enough to weld a probe tip to a pad if you short it.",
    },
    {
      kind: "choice",
      q: "Why does a 470 µF cap hold a rail through a 1 µs glitch but not a 10 ms brownout?",
      options: [
        "It stores finite charge: the hold time is C·ΔV/I, so a long event drains it",
        "It stops working at low frequency",
        "The capacitor's ESR rises over time",
        "It does not hold the rail at all",
      ],
      answer: 0,
      why: "Charge is finite. t = C·ΔV/I: at 100 mA and 0.5 V of allowed sag, 470 µF gives about 2.3 ms, not 10.",
    },
    {
      kind: "note",
      q: "Why does a large bulk capacitor need a bleed resistor on a bench supply?",
      answer: "Because it stays charged after the supply is switched off and can deliver a painful or damaging surge to whatever touches the rail.",
      why: "A charged cap is a live rail with no switch. Bleed it or discharge it deliberately, every time.",
    },
  ],
  "diode-iv-curve": [
    {
      kind: "choice",
      q: "A silicon diode reads 0.65 V at 1 mA. What do you expect at 10 mA?",
      options: ["About 0.71 V", "About 1.30 V", "About 0.30 V", "Exactly 0.65 V"],
      answer: 0,
      why: "The junction is exponential: a decade of current costs about 60 mV. That is why a diode is a crude but real logarithmic element.",
    },
    {
      kind: "dial",
      q: "Set the forward drop you expect for a red LED at 10 mA.",
      target: 1.9,
      tol: 0.3,
      unit: "V",
      min: 0,
      max: 4,
      step: 0.1,
      why: "Red is around 1.8 to 2.0 V, amber 2.0, green 2.2, blue and white 3.0 to 3.4. The voltage is the bandgap.",
    },
    {
      kind: "choice",
      q: "A blue LED needs a higher forward voltage than a red one. Why?",
      options: [
        "Its bandgap is wider, so each photon carries more energy",
        "It has a larger package",
        "It draws more current",
        "Blue plastic absorbs more light",
      ],
      answer: 0,
      why: "Photon energy is the bandgap. Blue photons are higher energy, so the junction needs a higher voltage to emit them.",
    },
    {
      kind: "choice",
      q: "At 5 V reverse, the diode shows 2 nA. What is happening?",
      options: [
        "Reverse leakage: the junction blocks but not perfectly",
        "The diode is conducting normally",
        "The diode has failed short",
        "The meter is out of range",
      ],
      answer: 0,
      why: "Leakage is temperature-dependent and roughly doubles every 10 °C. It matters for battery life and for high-impedance nodes.",
    },
    {
      kind: "note",
      q: "Why must an LED have a series resistor even though its forward voltage is 'fixed'?",
      answer: "Because the exponential curve means a small voltage change causes a large current change, so without a resistor the current is set by the supply and the diode's tolerance, and it fails.",
      why: "The resistor turns a voltage source into a current source. Without it, the operating point is unstable and destructive.",
    },
  ],
};

export const PHYSICS_LAB_EXTRAS = {
  "optics-refraction": {
    diagram: "scope",
    prelab: `### What the index means

Light changes speed when it enters a denser medium, and the direction changes because the wavefronts bunch up. The ratio of the sines of the two angles is the ratio of the speeds, and that ratio is the refractive index n. It is not a property of the angle, it is a property of the material: 1.00 for air, 1.33 for water, 1.52 for crown glass, 1.77 for sapphire, 2.42 for diamond.

Always measure from the **normal**, the line perpendicular to the surface. Every beginner error in this lab is an angle measured from the surface, which gives a sine of the complement and a wrong index that looks plausible.

### Where the critical angle comes from

Snell's law fails when the sine of the refracted angle would exceed one. Setting θ2 to 90° gives sin θ1 = 1/n, so the critical angle is asin(1/n). For glass that is 41°. Past it the boundary has no propagating solution, so the energy reflects, and the face behaves like a mirror. That is total internal reflection, and it is why a fibre core is surrounded by a lower-index cladding rather than by air.

### Doing it without a laser

A pin, a sheet of paper and a glass block are enough: sight along the pin through the block, mark where the image appears, and measure. The laser is faster and prettier; the pin method is the one you can do with no equipment at all.

### Before you start

Predict n for the block before you measure it. Write the number down. Being wrong on paper first is how the measurement teaches you something.`,
    measurements: [
      { label: "Angle of incidence 1", unit: "deg" },
      { label: "Angle of refraction 1", unit: "deg" },
      { label: "Angle of incidence 2", unit: "deg" },
      { label: "Angle of refraction 2", unit: "deg" },
      { label: "Computed index n", unit: "ratio" },
      { label: "Measured critical angle", unit: "deg" },
      { label: "Predicted critical angle asin(1/n)", unit: "deg" },
    ],
  },
  "electrostatics-field": {
    diagram: "scope",
    prelab: `### Two ways to describe one arrangement

The electric field at a point is the force a unit positive charge would feel there, measured in volts per metre. The potential is the work needed to move a unit charge between two points, measured in volts. A field is a vector at every point; a potential is a scalar at every point, and the field is its slope.

That relationship is the practical part. If you know the potential difference across a gap and the size of the gap, you know the average field: 100 V across 10 mm is 10 V/mm. If you want the field at a point, you need a probe that is small compared with the distance over which the field changes, which is why field probes are tiny and why a voltmeter is not one.

### Why the inverse square shows up

The field from a localised charge falls as 1/r², because the same flux spreads over a sphere whose area grows as r². A large flat plate looks like a point charge when you are far away and looks infinite when you are close, so the trend you measure tells you which regime you are in. That is not trivia: it is why a nearby ground plane changes a circuit's behaviour and a distant one does not.

### Shielding, stated properly

A conductor in electrostatic equilibrium has zero field inside it. Charges on its surface move until they cancel the applied field, and if the conductor is grounded they leave entirely. A shield that is **not** grounded still has zero field inside it for a static external field, but it floats to the external potential, and any charge on it couples into whatever it surrounds. That is why an ungrounded can is worse than no can: it is a capacitor plate wrapped around your circuit.

### Before you start

Predict the reading at double the distance before you move the probe. Predict what the grounded can does. Then measure.`,
    measurements: [
      { label: "Field at 10 mm", unit: "V/m" },
      { label: "Field at 20 mm", unit: "V/m" },
      { label: "Field at 40 mm", unit: "V/m" },
      { label: "Plate potential difference", unit: "V" },
      { label: "Plate spacing", unit: "mm" },
      { label: "Field inside the grounded can", unit: "V/m" },
      { label: "Field inside the floating can", unit: "V/m" },
    ],
  },
  "induction-faraday": {
    diagram: "scope",
    prelab: `### The law, in the form you will use

An induced voltage equals the negative rate of change of magnetic flux through the loop, times the number of turns: V = -N dΦ/dt. The negative sign is Lenz's law, and it is not decoration. It says the induced current creates a flux that opposes the change, which is why a generator gets harder to turn as you draw more current.

Two consequences drive every measurement. First, a **static** field induces nothing: you need change, which is why DC current probes use Hall sensors and AC current probes use a transformer. Second, the amplitude depends on how fast the flux changes, so the same magnet dropped from twice the height gives a taller, narrower pulse with roughly the same area.

### Reading the two pulses

As the magnet enters, flux rises, so the induced voltage is one polarity. As it leaves, flux falls, so the voltage reverses. Between the pulses the flux is momentarily constant and the voltage is zero. The time between the two peaks is the magnet's transit time through the coil, which is a speed measurement if you know the coil length.

### Why this matters on a bench

Every long lead is a loop. A changing magnetic field nearby, from a switching supply or a relay or a motor, induces a voltage in that loop, and your measurement includes it. This is why probes come with short ground springs, why signals are twisted with their returns, and why a 10 cm ground clip on a scope probe turns a clean 10 MHz clock into a mess.

### Before you start

Predict the polarity of each pulse, and predict what doubling the turns does to amplitude and width. Then drop the magnet.`,
    measurements: [
      { label: "Entering pulse amplitude", unit: "mV" },
      { label: "Leaving pulse amplitude", unit: "mV" },
      { label: "Pulse width at half height", unit: "ms" },
      { label: "Time between peaks", unit: "ms" },
      { label: "Amplitude with double the turns", unit: "mV" },
      { label: "Drop height", unit: "cm" },
    ],
  },
  "capacitance-energy": {
    diagram: "rc",
    prelab: `### One equation, three uses

A capacitor charged through a resistor follows V(t) = V_supply (1 - e^(-t/RC)). The product RC is the time constant τ, and it is the only number you need: at τ the capacitor is 63% charged, at 3τ it is 95%, at 5τ it is 99.3% and nobody measures past that.

Discharge is the same curve upside down with the same τ. That symmetry is what makes the measurement trustworthy: if charge and discharge times differ by more than a few percent, something else is in the circuit.

### The energy number

Stored energy is ½CV², and it is the number that decides whether a capacitor is a component or a hazard. 470 µF at 12 V is 34 mJ: enough to make a visible spark, enough to hold a rail through a short glitch, and not enough to hold it through a brownout lasting milliseconds. The hold time is t = C·ΔV/I, so a bigger capacitor buys time in direct proportion, and a larger load current spends it just as directly.

### Why this is a hardware security topic

Glitching works by disturbing a supply for a very short window. Whether the disturbance reaches the core is decided by the decoupling network: the bulk capacitor fights you, the ceramic next to the pin fights you harder, and the regulator's loop bandwidth decides how fast it can recover. Reading a power delivery network is reading a capacitor lab.

### Before you start

Predict τ for the values on the bench, and predict how long 470 µF holds a rail at 100 mA with a 0.5 V allowance. Then measure both.`,
    measurements: [
      { label: "R", unit: "kΩ" },
      { label: "C", unit: "µF" },
      { label: "Calculated τ", unit: "s" },
      { label: "Measured time to 63%", unit: "s" },
      { label: "Final voltage", unit: "V" },
      { label: "Stored energy ½CV²", unit: "mJ" },
      { label: "Measured discharge time to 37%", unit: "s" },
    ],
  },
  "diode-iv-curve": {
    diagram: "shunt",
    prelab: `### Exponential, not linear

A diode's current rises exponentially with forward voltage: roughly a factor of ten per 60 mV at room temperature for silicon. There is no "threshold" in the physics, only a voltage where the current becomes large enough to notice, which is why the number moves with temperature and with the current you choose.

For bench work, three numbers matter: the forward drop at your operating current, the reverse leakage, and the reverse breakdown voltage. A 1N4148 is 0.7 V at a few mA, nanoamps of leakage, and 100 V of breakdown. A Schottky is 0.3 V and leaks far more, which is the trade you make for efficiency.

### Colour is bandgap

An LED emits photons whose energy equals the bandgap, so the forward voltage and the colour are the same fact measured two ways. Red is about 1.9 V, amber 2.0, green 2.2, blue and white 3.0 to 3.4. Blue LEDs were impossible for decades because the wide-bandgap material was hard to grow, and the people who solved it won a Nobel prize for a component in every phone.

### The measurement you must not skip

Always use a series resistor. The exponential curve means that a 100 mV error at 3 V is a factor of five in current, and a diode without a resistor will find its own operating point by heating until it fails. The resistor converts your voltage source into a current source, which is the only stable way to drive a junction.

### Before you start

Predict the forward voltage at 1 mA and at 10 mA for a silicon diode, and predict the order of the three LEDs by bandgap. Then sweep.`,
    measurements: [
      { label: "Forward voltage at 1 mA", unit: "V" },
      { label: "Forward voltage at 10 mA", unit: "V" },
      { label: "Reverse leakage at 5 V", unit: "nA" },
      { label: "Reverse breakdown voltage", unit: "V" },
      { label: "Red LED forward voltage", unit: "V" },
      { label: "Green LED forward voltage", unit: "V" },
      { label: "Blue LED forward voltage", unit: "V" },
    ],
  },
};

export const PHYSICS_LAB_HARDWARE = [
  {
    labId: "optics-refraction",
    kit: ["optics-bench", "multimeter"],
    optional: ["thermal-camera"],
    deskOnly: false,
    intro: `An optical bench is a laser, a block of glass and a protractor, and the whole experiment is measuring angles to within a degree. Precision comes from distance, not from expensive parts: the further you draw the rays, the smaller the angular error.

The laser must be class 2 or lower, which is a keyring pointer. The block should have one polished face and one frosted face so you can see the beam inside it.`,
    wiring: {
      title: "Laser, block and paper",
      subtitle: "The block sits on the paper; the rays are drawn on the paper, not estimated.",
      left: { label: "Optics bench", pins: ["Laser on a clamp", "Glass block", "Protractor", "A4 paper"] },
      right: { label: "Bench", pins: ["Darkened room", "Pencil", "Ruler"] },
      connections: [
        { from: "Laser on a clamp", to: "Glass block", color: "ember", label: "beam" },
        { from: "Glass block", to: "A4 paper", color: "azure", label: "trace" },
      ],
      notes: [
        "Set the laser so the beam hits the middle of the polished face, not the corner.",
        "Never look into the beam or its reflection.",
      ],
    },
    setup: [
      {
        title: "Darken the room and level the bench",
        body: "Turn the lights off and check the bench is flat with a bubble level or a marble. A sloping bench tilts the block and shifts every angle you measure.",
        check: "The beam is visible on the paper with the lights off.",
      },
      {
        title: "Place the block and outline it",
        body: "Set the block on the paper, draw around it with a pencil, then remove the block. The outline is your reference for the normal at each face.",
        check: "The outline is visible and the faces are straight.",
      },
      {
        title: "Set the first angle and mark both rays",
        body: "Aim the beam at the centre of one face at about 30° from the normal and mark two points on the incoming ray and two on the outgoing ray.",
        check: "Two dots on each ray, at least 10 cm apart.",
      },
      {
        title: "Measure from the normal",
        body: "Draw the normal at the point of entry, then measure both angles with the protractor. Record them immediately; a mark smudges.",
        check: "Two angles recorded, both measured from the normal.",
      },
      {
        title: "Sweep to the critical angle",
        body: "Rotate the laser until the exit ray runs along the face and then disappears. Mark that angle, then measure it.",
        check: "The critical angle is marked and measured.",
      },
    ],
    safety:
      "Class 2 laser: do not look into the beam, do not point it at anyone, and do not use a mirror to redirect it around the room. Glass blocks have sharp edges.",
  },
  {
    labId: "electrostatics-field",
    kit: ["bench-psu", "multimeter"],
    optional: ["esd", "thermal-camera"],
    deskOnly: false,
    intro: `Two plates, a high-value resistor and a field probe. The supply must be current limited to a fraction of a milliamp, because a 1 µF plate pair at 500 V holds real energy and will bite.

If you do not have a field probe, the potential measurement alone is enough for the second half of the lab: put a voltmeter between the can and ground and watch the shield do its job.`,
    wiring: {
      title: "Charged plates and a grounded can",
      subtitle: "Current-limited supply, one plate to ground, probe between them.",
      left: { label: "Plates", pins: ["Plate A (top)", "Plate B (ground)", "Field probe"] },
      right: { label: "Supply and meter", pins: ["+ 500 V limited", "0 V", "Voltmeter", "Can + ground clip"] },
      connections: [
        { from: "+ 500 V limited", to: "Plate A (top)", color: "ember", label: "+" },
        { from: "0 V", to: "Plate B (ground)", color: "azure", label: "0" },
        { from: "Voltmeter", to: "Plate A (top)", color: "mint", label: "V" },
        { from: "Can + ground clip", to: "0 V", color: "violet", label: "shield" },
      ],
      notes: [
        "Current limit to 0.1 mA. The supply should not be able to deliver a shock.",
        "Discharge the plates with a 10 kΩ resistor before touching them.",
      ],
    },
    setup: [
      {
        title: "Discharge everything before you start",
        body: "Short both plates to ground through a 10 kΩ resistor and leave the short on until the wiring is finished.",
        check: "The voltmeter reads zero across the plates.",
      },
      {
        title: "Set the current limit low",
        body: "Set the supply to 500 V with the current limit at 0.1 mA before connecting anything.",
        check: "The limit is set and the output is off.",
      },
      {
        title: "Wire the plates and the meter",
        body: "Bottom plate to ground, top plate to the limited positive rail, voltmeter across the pair.",
        check: "The meter reads 0 V with the output off.",
      },
      {
        title: "Energise and probe at three distances",
        body: "Turn the output on and take field readings at 10, 20 and 40 mm from the top plate, keeping the probe axis vertical.",
        check: "Three readings recorded, decreasing with distance.",
      },
      {
        title: "Shield, then unshield",
        body: "Slide the grounded can over the probe and record, then disconnect the ground clip and record again.",
        check: "Two readings that differ by more than a factor of ten.",
      },
    ],
    safety:
      "500 V at 0.1 mA is uncomfortable rather than lethal, but the plates store energy. Discharge before touching, and never work on it alone.",
  },
  {
    labId: "induction-faraday",
    kit: ["oscilloscope", "multimeter"],
    optional: ["function-gen"],
    deskOnly: false,
    intro: `A coil, a magnet and a scope. Any transformer winding or relay coil works; a purpose-made 200-turn coil gives a bigger signal and a tidier result.

The scope must be DC coupled with the trigger on a level, not on auto, or the second pulse will be missed while the first is being drawn.`,
    wiring: {
      title: "Coil across the scope",
      subtitle: "Coil leads short and twisted, probe across them, trigger on the first pulse.",
      left: { label: "Coil", pins: ["Terminal 1", "Terminal 2"] },
      right: { label: "Scope", pins: ["CH1 +", "CH1 ground", "Trigger source CH1"] },
      connections: [
        { from: "Terminal 1", to: "CH1 +", color: "mint", label: "signal" },
        { from: "Terminal 2", to: "CH1 ground", color: "azure", label: "0 V" },
      ],
      notes: [
        "Twist the coil leads together to avoid picking up the room's noise.",
        "Set the trigger to normal, level about 10 mV, rising edge.",
      ],
    },
    setup: [
      {
        title: "Set the scope before the magnet moves",
        body: "1 V/div, 5 ms/div, DC coupling, normal trigger, single sweep armed. The first attempt is the one you learn from.",
        check: "The trace is flat and 'ready' is showing.",
      },
      {
        title: "Connect the coil and check the baseline",
        body: "Probe across the coil with the shortest ground path you have. The trace should be flat with maybe a few millivolts of mains hum.",
        check: "Baseline within 20 mV of zero.",
      },
      {
        title: "Drop the magnet from a fixed height",
        body: "Hold the magnet at a marked height above the coil, release it, and let it fall through. Catch it before it hits the floor.",
        check: "Two pulses captured, of opposite polarity.",
      },
      {
        title: "Mark entry and exit",
        body: "Note which pulse came first and its polarity. The first pulse is entry, and its sign tells you the winding direction.",
        check: "Entry and exit marked on the screen or in your notes.",
      },
      {
        title: "Double the turns and repeat",
        body: "Add the second coil in series, keeping the winding direction the same, and drop from the same height.",
        check: "Amplitude roughly doubled, width unchanged.",
      },
    ],
    safety:
      "A neodymium magnet is a hazard near laptops, watches and credit cards, and it can pinch hard. Keep it away from the scope's CRT-era cousins and from any spinning disk.",
  },
  {
    labId: "capacitance-energy",
    kit: ["breadboard-kit", "multimeter", "bench-psu"],
    optional: ["oscilloscope", "function-gen"],
    deskOnly: false,
    intro: `One resistor, one capacitor, one switch and a scope. The values matter less than the ratio: 10 kΩ and 100 µF give a one-second time constant, which is slow enough to watch with a stopwatch if you have no scope at all.

Electrolytics are polarised. Reversing one makes it vent, and venting is loud and smells like fish for a week.`,
    wiring: {
      title: "RC charge and discharge",
      subtitle: "Switch selects charge or discharge through the same resistor.",
      left: { label: "RC network", pins: ["R 10 kΩ", "C 100 µF +", "C 100 µF −", "SW1"] },
      right: { label: "Bench", pins: ["+ 5 V", "0 V", "Scope CH1"] },
      connections: [
        { from: "+ 5 V", to: "SW1", color: "ember", label: "charge" },
        { from: "SW1", to: "R 10 kΩ", color: "amber", label: "in" },
        { from: "R 10 kΩ", to: "C 100 µF +", color: "mint", label: "node" },
        { from: "C 100 µF −", to: "0 V", color: "azure", label: "0" },
        { from: "Scope CH1", to: "C 100 µF +", color: "violet", label: "Vc" },
      ],
      notes: [
        "The scope ground goes to the capacitor's negative terminal, which is ground.",
        "A 100 µF electrolytic is ±20%: expect τ to be off by that much and say so in the report.",
      ],
    },
    setup: [
      {
        title: "Measure the parts before you trust the label",
        body: "Read the resistor with a meter and the capacitor if your meter has a capacitance range. Record the real values.",
        check: "Both values recorded, and they differ from the labels.",
      },
      {
        title: "Wire with the capacitor discharged",
        body: "Short the capacitor with a resistor first, then wire it with the stripe (negative) to ground.",
        check: "The meter reads 0 V across the capacitor before power is applied.",
      },
      {
        title: "Set the scope and arm the capture",
        body: "DC coupling, 2 V/div, timebase set to about 2 s/div equivalent in roll mode, or use a single sweep triggered on the switch.",
        check: "The trace starts at zero and the trigger is armed.",
      },
      {
        title: "Charge and capture",
        body: "Close the switch and watch the curve rise. Note the time it reaches 63% of 5 V, which is 3.15 V.",
        check: "A measured time for the 63% point.",
      },
      {
        title: "Discharge and compare",
        body: "Open the charge switch and discharge through the same resistor. The fall should take the same time.",
        check: "Discharge time within 10% of charge time.",
      },
    ],
    safety:
      "A 100 µF capacitor at 5 V is harmless, but the habit is not: always discharge before touching, because the same habit is what protects you at 400 V.",
  },
  {
    labId: "diode-iv-curve",
    kit: ["breadboard-kit", "multimeter", "bench-psu"],
    optional: ["oscilloscope", "function-gen"],
    deskOnly: false,
    intro: `A diode, a 470 Ω resistor and a current-limited supply. Two meters are better than one: one across the diode, one in series for current.

Every diode you own can be measured this way, including the body diode of a MOSFET and the ESD structures inside an IC, which is how you find which pin is damaged.`,
    wiring: {
      title: "Series resistor and diode",
      subtitle: "The resistor sets the current; the diode sets the voltage.",
      left: { label: "Diode under test", pins: ["Anode", "Cathode"] },
      right: { label: "Bench", pins: ["+ limited", "0 V", "R 470 Ω", "Ammeter"] },
      connections: [
        { from: "+ limited", to: "R 470 Ω", color: "ember", label: "in" },
        { from: "R 470 Ω", to: "Anode", color: "amber", label: "I" },
        { from: "Cathode", to: "0 V", color: "azure", label: "0" },
        { from: "Ammeter", to: "R 470 Ω", color: "mint", label: "A" },
      ],
      notes: [
        "Start at 0 V and raise slowly; the current can run away above the knee.",
        "Set the current limit to 30 mA so a mistake cannot kill the part.",
      ],
    },
    setup: [
      {
        title: "Identify the cathode",
        body: "The band on the body marks the cathode. Check it with the meter's diode test: forward reads 0.5 to 0.7 V, reverse reads open.",
        check: "The meter confirms the band is the cathode.",
      },
      {
        title: "Wire with the supply at zero",
        body: "Resistor in series, anode toward the positive side, cathode to ground, supply at 0 V and current limit at 30 mA.",
        check: "The supply reads 0 V and the ammeter reads 0 mA.",
      },
      {
        title: "Sweep in 100 mV steps",
        body: "Raise the supply and record voltage across the diode and current through it at every step, up to 20 mA.",
        check: "At least twelve rows recorded.",
      },
      {
        title: "Reverse the diode",
        body: "Turn the supply off, reverse the diode, and raise the voltage to 5 V while watching the current.",
        check: "Leakage recorded, in nanoamps or microamps.",
      },
      {
        title: "Compare three LED colours",
        body: "Swap in red, green and blue LEDs one at a time, each with the same resistor, and record the forward voltage at 10 mA.",
        check: "Three voltages, ordered by colour.",
      },
    ],
    safety:
      "A reversed LED with no resistor dies instantly and sometimes loudly. Keep the current limit low and check polarity twice.",
  },
];