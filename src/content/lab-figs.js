// Picks the how-to figure that belongs above a step. Every step in every lab
// and SOP gets one: the panel shows the action (where the probe goes, what the
// scope should look like, what the terminal returns) so the step can be read
// even when the equipment is not on the bench.
const RULES = [
  [/soic|test clip|pomona|clamp the|clip over|pin 1 dot|8-pin|eight-pin/i, "clip"],
  [/ground clip|probe ground|short ground|ground lead|earth clip/i, "ground"],
  [/jtag|swd|tck|tms|tdo|2x5|ten-pin header|pinout header/i, "header"],
  [/pin by pin|one jumper at a time|seat the (pin|jumper|wire)|header pin|dupont/i, "pins"],
  [/iron tip|tack solder|drag solder|feed solder|reflow the|tin the pad/i, "iron"],
  [/lens|angle|laser|optic|refract|beam|snell|critical angle|light/i, "optics"],
  [/i2c|spi\b|uart|sda|scl|\bmosi\b|\bmiso\b|chip select|address byte|\back\b/i, "bus"],
  [/power off|unplug|disconnect|de-?energi|remove the (cell|battery)|isolate the supply/i, "power"],
  [/solder|iron|reflow|wick|flux|rework/i, "solder"],
  [/multimeter|dc volts|continuity|ohms|measure the (voltage|resistance|current)|meter/i, "meter"],
  [/oscillo|\bscope\b|timebase|volts\/div|sweep/i, "scope"],
  [/glitch|crowbar|fault inject|narrow pulse|voltage fault|clock fault/i, "trigger"],
  [/clock|setup time|hold time|skew|jitter|propagation delay|edge/i, "clock"],
  [/flashrom|dump|hexdump|\bdd if|terminal|command|type `|console|shell|boot log/i, "dump"],
  [/capture|record|save|export|\bcsv\b|trace count|log the/i, "capture"],
  [/sample|average|mean|std|deviation|histogram|distribution|noise floor/i, "sample"],
  [/register|\bbit\b|\bbyte\b|nibble|mask|bitfield|\bword\b/i, "register"],
  [/entropy|keyspace|random|guess rate/i, "entropy"],
  [/verify|signature|hash|checksum|confirm the|validate|assert/i, "verify"],
  [/probe|clip|hook|touch|pin ?\d|pad|test point/i, "probe"],
  [/wire|jumper|breadboard|header|lead|connect/i, "wire"],
];

export function figureForText(text) {
  const s = String(text || "");
  for (const [re, kind] of RULES) if (re.test(s)) return kind;
  return "probe";
}

export function stepFigure(lab, index) {
  const step = lab?.steps?.[index];
  return { kind: figureForText(step), caption: step || "" };
}

export const FIGURE_LEGEND = {
  clip: "how the clip seats on the package",
  pins: "which pin, and one at a time",
  iron: "the joint, at the tip",
  header: "the header, pin by pin",
  ground: "tip and ground, both connected",
  probe: "where the probe goes",
  power: "make the board safe first",
  wire: "how the connection is made",
  scope: "what the instrument should show",
  meter: "what the meter reads",
  solder: "the joint you are making",
  dump: "what the terminal returns",
  clock: "the timing you are checking",
  trigger: "the event being triggered on",
  capture: "what gets recorded",
  sample: "the statistics of the set",
  register: "the bits under discussion",
  entropy: "the distribution of guesses",
  optics: "the geometry of the beam",
  bus: "the frame on the wire",
  verify: "the check that must pass",
};