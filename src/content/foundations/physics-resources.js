// Lectures, free textbooks and problem sets for the physics lessons. Channel
// and course links rather than single video ids, so nothing rots.

const v = (title, source, url, note) => ({ kind: "video", title, source, url, note });
const a = (title, source, url, note) => ({ kind: "article", title, source, url, note });
const t = (title, source, url, note) => ({ kind: "textbook", title, source, url, note });
const p = (title, source, url, note) => ({ kind: "problems", title, source, url, note });
const c = (title, source, url, note) => ({ kind: "course", title, source, url, note });

export const PHYSICS_RESOURCES = {
  "units-dimensions": [
    v("Units, prefixes and dimensional analysis", "The Organic Chemistry Tutor", "https://www.youtube.com/@TheOrganicChemistryTutor", "Short unit-conversion and dimensional-analysis videos, worked line by line."),
    v("Significant figures and unit conversions", "Mathispower4u", "https://www.youtube.com/@Mathispower4u", "Hundreds of short worked examples; search the topic you are stuck on."),
    t("Units, standards and the SI system", "OpenStax University Physics Vol. 1, ch. 1", "https://openstax.org/details/books/university-physics-volume-1", "Free chapter with exercises and answers."),
  ],
  uncertainty: [
    v("Error analysis and uncertainty", "The Organic Chemistry Tutor", "https://www.youtube.com/@TheOrganicChemistryTutor", "Propagation, percent error and sig figs with numbers in every example."),
    t("Uncertainty and significant figures", "OpenStax University Physics Vol. 1, ch. 1.6", "https://openstax.org/details/books/university-physics-volume-1", "The propagation rules stated cleanly."),
    p("Measurement and error problem sets", "Khan Academy", "https://www.khanacademy.org/math/statistics-probability", "Graded practice with hints."),
  ],
  "resolution-noise": [
    a("Understanding ADC noise and ENOB", "Analog Devices education library", "https://www.analog.com/en/education.html", "Converter noise, effective bits and averaging, from the people who build them."),
    t("Data conversion fundamentals", "All About Circuits, Vol. IV", "https://www.allaboutcircuits.com/textbook/", "Sampling, quantisation and resolution in plain language."),
  ],
  "forces-torque": [
    v("Newton's laws and torque", "The Organic Chemistry Tutor", "https://www.youtube.com/@TheOrganicChemistryTutor", "Force, torque and equilibrium, worked out slowly."),
    t("Forces and torque", "OpenStax University Physics Vol. 1, ch. 5 and 10", "https://openstax.org/details/books/university-physics-volume-1", "Free chapters with exercises."),
  ],
  "energy-power": [
    v("Work, energy and power", "Mathispower4u", "https://www.youtube.com/@Mathispower4u", "Short videos that set up the equation, then solve it."),
    t("Work and energy", "OpenStax University Physics Vol. 1, ch. 7–8", "https://openstax.org/details/books/university-physics-volume-1", "The conservation laws, with problems."),
  ],
  "momentum-shock": [
    v("Impulse and momentum", "The Organic Chemistry Tutor", "https://www.youtube.com/@TheOrganicChemistryTutor", "Impulse problems with real numbers, including stopping time."),
    t("Linear momentum and collisions", "OpenStax University Physics Vol. 1, ch. 9", "https://openstax.org/details/books/university-physics-volume-1", "Impulse, collisions and centre of mass."),
  ],
  "heat-temperature": [
    v("Heat, specific heat and temperature", "The Organic Chemistry Tutor", "https://www.youtube.com/@TheOrganicChemistryTutor", "Calorimetry problems worked with units carried through."),
    t("Temperature and heat", "OpenStax University Physics Vol. 2, ch. 1", "https://openstax.org/details/books/university-physics-volume-2", "Free chapter, exercises at the end."),
  ],
  "thermal-resistance": [
    a("Thermal resistance and heatsink design", "Electronics Tutorials", "https://www.electronics-tutorials.ws/", "The thermal circuit analogy with worked sizing examples."),
    t("Heat transfer: conduction", "OpenStax University Physics Vol. 2, ch. 1.3", "https://openstax.org/details/books/university-physics-volume-2", "Where the thermal-resistance idea comes from."),
  ],
  "thermal-effects": [
    a("Temperature effects on semiconductor behaviour", "All About Circuits — semiconductors", "https://www.allaboutcircuits.com/textbook/semiconductors/", "Leakage, threshold shift and thermal runaway, explained for designers."),
    a("HyperPhysics: thermal properties of materials", "Georgia State University", "http://hyperphysics.phy-astr.gsu.edu/hbase/hframe.html", "Fast reference for coefficients and constants."),
  ],
  "field-potential": [
    v("Electric fields, potential and capacitance", "The Organic Chemistry Tutor", "https://www.youtube.com/@TheOrganicChemistryTutor", "Field strength and potential with numbers, not just definitions."),
    t("Electric charge and field", "OpenStax University Physics Vol. 2, ch. 5–7", "https://openstax.org/details/books/university-physics-volume-2", "Free chapters, exercises with answers."),
  ],
  capacitance: [
    v("Capacitors and capacitance", "Neso Academy", "https://www.youtube.com/@nesoacademy", "The best short treatment of dielectric and geometry effects."),
    t("Capacitance and dielectrics", "OpenStax University Physics Vol. 2, ch. 8", "https://openstax.org/details/books/university-physics-volume-2", "Includes energy storage and combinations."),
  ],
  inductance: [
    v("Inductance and inductors", "Neso Academy", "https://www.youtube.com/@nesoacademy", "Induced EMF, energy storage and the loop argument."),
    t("Inductance", "OpenStax University Physics Vol. 2, ch. 14", "https://openstax.org/details/books/university-physics-volume-2", "Self and mutual inductance, with problems."),
  ],
  "faraday-loops": [
    v("Faraday's law and Lenz's law", "The Organic Chemistry Tutor", "https://www.youtube.com/@TheOrganicChemistryTutor", "Induced EMF problems solved with the right-hand rule drawn out."),
    t("Electromagnetic induction", "OpenStax University Physics Vol. 2, ch. 13", "https://openstax.org/details/books/university-physics-volume-2", "Flux, EMF and applications."),
  ],
  "transmission-lines": [
    a("Transmission line theory and reflections", "All About Circuits, Vol. II", "https://www.allaboutcircuits.com/textbook/alternating-current/", "Characteristic impedance and reflection coefficient, worked."),
    a("Why 50 ohms?", "Analog Devices education library", "https://www.analog.com/en/education.html", "The engineering compromise behind the number."),
  ],
  "waves-basics": [
    v("Waves: frequency, wavelength and speed", "The Organic Chemistry Tutor", "https://www.youtube.com/@TheOrganicChemistryTutor", "v = fλ with worked numbers and unit handling."),
    t("Oscillations and waves", "OpenStax University Physics Vol. 1, ch. 15–16", "https://openstax.org/details/books/university-physics-volume-1", "Superposition and standing waves, with exercises."),
  ],
  "reflection-refraction": [
    v("Reflection, refraction and Snell's law", "The Organic Chemistry Tutor", "https://www.youtube.com/@TheOrganicChemistryTutor", "Index of refraction problems, including critical angle."),
    t("Geometric optics", "OpenStax University Physics Vol. 3, ch. 1–2", "https://openstax.org/details/books/university-physics-volume-3", "Refraction, lenses and resolution."),
  ],
  "antennas-probes": [
    a("Near field and far field", "HyperPhysics", "http://hyperphysics.phy-astr.gsu.edu/hbase/hframe.html", "Where the λ/2π boundary comes from."),
    a("EM probe design notes", "All About Circuits — RF", "https://www.allaboutcircuits.com/textbook/radio-frequency/", "Loops, stubs and their resonances."),
  ],
  "lattice-bands": [
    v("Band theory and semiconductors", "Neso Academy", "https://www.youtube.com/@nesoacademy", "A full semiconductor-physics playlist, from bands to devices."),
    t("Condensed matter and band structure", "OpenStax University Physics Vol. 3, ch. 9", "https://openstax.org/details/books/university-physics-volume-3", "Bands, gaps and why materials differ."),
  ],
  "doping-carriers": [
    v("Doping and carrier concentration", "Neso Academy", "https://www.youtube.com/@nesoacademy", "Donors, acceptors and conductivity, worked through."),
    t("Semiconductors", "All About Circuits, Vol. III", "https://www.allaboutcircuits.com/textbook/semiconductors/", "The practical version, with doping levels and resistivity."),
  ],
  "pn-junction": [
    v("PN junction diodes", "The Organic Chemistry Tutor", "https://www.youtube.com/@TheOrganicChemistryTutor", "Forward drop, reverse bias and the exponential, with numbers."),
    t("Diodes and applications", "All About Circuits, Vol. III ch. 2–3", "https://www.allaboutcircuits.com/textbook/semiconductors/", "Leakage, temperature and protection diodes."),
  ],
  mosfet: [
    v("MOSFET operation", "Neso Academy", "https://www.youtube.com/@nesoacademy", "Threshold, channel and regions, step by step."),
    t("Field-effect transistors", "All About Circuits, Vol. III ch. 5", "https://www.allaboutcircuits.com/textbook/semiconductors/", "Switching behaviour and gate charge."),
  ],
  photons: [
    a("Photoelectric effect and photon energy", "HyperPhysics", "http://hyperphysics.phy-astr.gsu.edu/hbase/mod2.html", "The hc/λ relation with worked values."),
    t("Quantum physics", "OpenStax University Physics Vol. 3, ch. 6–7", "https://openstax.org/details/books/university-physics-volume-3", "Photons, the photoelectric effect and matter waves."),
  ],
  "thermal-noise": [
    a("Johnson noise and noise figure", "Analog Devices education library", "https://www.analog.com/en/education.html", "Where 4kTRB comes from and what it means in a front end."),
    t("Noise in circuits", "All About Circuits, Vol. I", "https://www.allaboutcircuits.com/textbook/direct-current/", "Thermal noise, bandwidth and signal-to-noise."),
  ],
  "shot-noise": [
    a("Shot noise and flicker noise", "Analog Devices education library", "https://www.analog.com/en/education.html", "The two noise mechanisms that bound a DC measurement."),
    c("Noise and measurement", "MIT OCW — physics", "https://ocw.mit.edu/search/?q=noise", "Lecture notes on statistical noise in measurement."),
  ],
};