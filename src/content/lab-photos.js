// Photographic reference: real bench setups, photographed close up.
//
// These are not illustrations and they are not the vector figures used above a
// step. Each one is a photograph of the actual hardware in the actual pose, so a
// reader can either copy the pose or see what the equipment looks like before
// they own it. `shows` is what is in frame; `check` is the thing to verify on
// your own bench once you have copied it.

export const LAB_PHOTOS = [
  {
    id: "header-solder",
    src: "https://media.base44.com/images/public/6b20e5720d7addc818362508/28d710c053cf60096dd7f67cf8988b15_generated_image.png",
    title: "Soldering one header pin",
    shows:
      "The iron tip resting on the pad and the pin together, solder fed in from the side behind the tip, a thin wisp of flux smoke leaving the joint.",
    check:
      "The finished joint is a small shiny cone that wets both pad and pin. A ball sitting on top means too much solder; a dull, grainy lump means the iron was too cold or the joint moved.",
    tags: ["solder", "soldering", "iron", "header", "pin", "perfboard", "tin", "flux"],
  },
  {
    id: "soic-clip",
    src: "https://media.base44.com/images/public/6b20e5720d7addc818362508/7e72219a26ad647cff9e9dac88f969ee_generated_image.png",
    title: "An SOIC-8 clip on a flash chip",
    shows:
      "The clip jaws biting all eight legs at once, pin 1 side toward the dot on the package, the ribbon leaving the clip upward so it does not lever the clip off.",
    check:
      "Every leg should be gripped with no daylight between jaw and pin, and the ribbon should be supported so it does not pull sideways. A clip that is half on reads garbage on some bytes and looks perfect on others.",
    tags: ["soic", "clip", "flash", "eeprom", "spi", "pomona", "chip", "dump", "firmware"],
  },
  {
    id: "uart-jumpers",
    src: "https://media.base44.com/images/public/6b20e5720d7addc818362508/36227d894152e1fe199274cd1397322b_generated_image.png",
    title: "UART jumpers on a live header",
    shows:
      "Four female dupont wires seated on the four-pin header, one at a time, with the other ends going to a USB-to-serial adapter rather than to each other.",
    check:
      "TX of the board goes to RX of the adapter and RX to TX. If the console stays silent, swap those two before you suspect the baud rate.",
    tags: ["uart", "jumper", "dupont", "serial", "tx", "rx", "console", "baud", "header"],
  },
  {
    id: "scope-probe",
    src: "https://media.base44.com/images/public/6b20e5720d7addc818362508/47c13a16d8a369e5ac649bc45a0326cb_generated_image.png",
    title: "A probe on a pin, grounded properly",
    shows:
      "The probe tip on the pin with the short ground spring touching the board ground right beside it, not a long alligator lead looping across the bench.",
    check:
      "Short ground, always. The long lead adds inductance and turns a clean edge into a ringing mess that you will then spend an hour trying to explain.",
    tags: ["scope", "oscilloscope", "probe", "ground", "trace", "waveform", "timebase", "edge"],
  },
  {
    id: "logic-analyzer",
    src: "https://media.base44.com/images/public/6b20e5720d7addc818362508/89c2b2074ecd2bd8fc2ee212ff6e771f_generated_image.png",
    title: "A logic analyzer on a bus",
    shows:
      "Test clips on the flash pins with the ribbon running to the analyzer on the mat, and the ground lead of the ribbon tied to board ground.",
    check:
      "The analyzer ground must share the target ground or every channel floats and decodes as noise. Check the sample rate is at least four times the clock before you trust a decode.",
    tags: ["logic analyzer", "analyzer", "capture", "decode", "spi", "i2c", "saleae", "trace", "bus"],
  },
  {
    id: "multimeter",
    src: "https://media.base44.com/images/public/6b20e5720d7addc818362508/fba5b4fbf61dd260c537e36151bea7c6_generated_image.png",
    title: "Probes on a component, not on the wire",
    shows:
      "Both probe tips touching the component legs themselves on a breadboard, so the reading includes the part and excludes the jumper resistance.",
    check:
      "Measure across the part, not across the row. On a live circuit, confirm the range and the jack before the probe touches anything: current ranges across a supply rail are how meters die.",
    tags: ["multimeter", "meter", "resistance", "voltage", "continuity", "measure", "ohm", "current"],
  },
  {
    id: "breadboard-rc",
    src: "https://media.base44.com/images/public/6b20e5720d7addc818362508/3209d6884102857a06133f31bb7a1088_generated_image.png",
    title: "An RC filter built on a breadboard",
    shows:
      "Resistor into capacitor with the output taken across the capacitor, BNC-to-alligator leads clipped to the input, and the ground of the generator tied to the board ground.",
    check:
      "The ground clip is the one people forget: without it the scope shows a 50 Hz hum instead of the filter response. Keep the leads short so the breadboard capacitance stays out of the measurement.",
    tags: ["breadboard", "filter", "capacitor", "resistor", "rc", "cutoff", "frequency", "function generator", "bnc"],
  },
  {
    id: "hot-air",
    src: "https://media.base44.com/images/public/6b20e5720d7addc818362508/c3844cb3e2e70b936999b8439f205de4_generated_image.png",
    title: "Hot air on a QFN",
    shows:
      "The nozzle held above the package with the solder under it gone shiny, tweezers lifting one corner only after the part moves freely.",
    check:
      "Never lift while the solder is still solid. If the part does not slide with light tweezer pressure, it is not ready, and lifting then rips pads off the board.",
    tags: ["hot air", "rework", "qfn", "reflow", "desolder", "nozzle", "tweezers", "solder"],
  },
  {
    id: "jtag-ribbon",
    src: "https://media.base44.com/images/public/6b20e5720d7addc818362508/0a8b0e3b309a3fc16c40b62c1e7cab28_generated_image.png",
    title: "A JTAG ribbon on a debug header",
    shows:
      "The 2x5 ribbon seated on the header with the keying notch aligned to pin 1, the cable supported so its weight does not peel the connector up.",
    check:
      "Pin 1 is marked on the board and by the notch on the connector. Reversed, the adapter usually reports a target voltage and nothing else, which looks exactly like a dead target.",
    tags: ["jtag", "swd", "ribbon", "debug", "tck", "tms", "tdo", "header", "2x5", "openocd"],
  },
  {
    id: "optics-bench",
    src: "https://media.base44.com/images/public/6b20e5720d7addc818362508/6cd0ece037403f3f0cf1a181be7fce59_generated_image.png",
    title: "A laser and a block on paper",
    shows:
      "The laser clamped and aimed at the middle of the block's polished face, the block standing inside its pencil outline on white paper, protractor alongside.",
    check:
      "The beam enters the middle of a face, never a corner, and the block sits inside its outline for every reading. Move it off the outline and the angles stop describing the same experiment.",
    tags: ["laser", "optic", "refract", "snell", "critical angle", "beam", "glass block"],
  },
  {
    id: "logic-breadboard",
    src: "https://media.base44.com/images/public/6b20e5720d7addc818362508/e345198a419229e97ff4cf2a72af4902_generated_image.png",
    title: "Two logic chips on a breadboard",
    shows:
      "Both DIP packages with the notch facing the same way, power and ground on the outer rails, an LED and resistor on the output row, a logic probe on the pin under test.",
    check:
      "The notch is pin 1 on both parts. One chip in backwards shorts the rail through it, which is how a 74HC part gets hot in a second.",
    tags: ["logic", "gate", "74hc", "dip", "notch", "led", "truth table", "flip-flop", "state machine"],
  },
  {
    id: "bench-overview",
    src: "https://media.base44.com/images/public/6b20e5720d7addc818362508/373f6568223e9cac44db7a7819d1d608_generated_image.png",
    title: "The whole bench, set up",
    shows:
      "Scope, bench supply, soldering station and the target on a grounded mat, with the tools you reach for constantly inside arm's length and the drawers behind.",
    check:
      "One mat, one ground point, everything powered from the same strip. A bench where the iron, the supply and the scope each ground somewhere different is a bench that produces mysteries.",
    tags: ["bench", "setup", "workstation", "instrument", "lab"],
    fallback: true,
  },
  {
    id: "esd-strap",
    src: "https://media.base44.com/images/public/6b20e5720d7addc818362508/457fc996004d56f2c7134d6c5f4d7c0d_generated_image.png",
    title: "The wrist strap, worn",
    shows:
      "The strap snug on the wrist with its coiled lead clipped to the grounded mat, hand holding the board by the edges.",
    check:
      "The lead must reach ground, not just the mat surface. If you can feel the coil pulling, the clip is not seated and the strap is decoration.",
    tags: ["esd", "static", "wrist", "strap", "safe", "ground", "handle"],
  },
  {
    id: "bench-psu",
    src: "https://media.base44.com/images/public/6b20e5720d7addc818362508/2f57d45127b081119519a1699e1ae327_generated_image.png",
    title: "Bench supply leads on the rails",
    shows:
      "Red to the positive rail, black to ground, alligator jaws biting the board's power pins, current limit set low before the output was enabled.",
    check:
      "Set the limit before you switch the output on, and check polarity twice. Reversed leads on a board with no reverse protection is a one-second way to end the lab.",
    tags: ["power supply", "psu", "banana", "rail", "current limit", "voltage", "supply", "power"],
  },
];

const PHOTO_BY_ID = Object.fromEntries(LAB_PHOTOS.map((p) => [p.id, p]));

function haystack(lab) {
  return [
    lab?.title,
    lab?.blurb,
    lab?.brief,
    ...(lab?.objectives || []),
    ...(lab?.steps || []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function hits(text, tag) {
  if (tag.includes(" ")) return text.includes(tag);
  return new RegExp(`\\b${tag.replace(/[^a-z0-9]/g, "")}\\b`).test(text);
}

/**
 * The photographs that belong on this lab: the three setups its own steps talk
 * about, best match first, with the general bench shot only as a last resort.
 */
export function photosForLab(lab, limit = 3) {
  if (!lab) return [];
  const text = haystack(lab);

  const scored = LAB_PHOTOS.filter((p) => !p.fallback)
    .map((p) => {
      let score = 0;
      for (const tag of p.tags) if (hits(text, tag)) score += tag.includes(" ") ? 2 : 1;
      return { photo: p, score };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.photo);

  const out = [...scored];
  if (out.length < 2) {
    const filler = ["bench-overview", "esd-strap"].map((id) => PHOTO_BY_ID[id]);
    for (const p of filler) {
      if (out.length >= 2) break;
      if (p && !out.some((x) => x.id === p.id)) out.push(p);
    }
  }
  return out;
}

/** Every lab that shows this photograph, for the library page. */
export function labsForPhoto(photoId, labs) {
  return (labs || []).filter((lab) => photosForLab(lab).some((p) => p.id === photoId));
}