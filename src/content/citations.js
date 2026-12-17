// Which references a page cites. The registry in sources.js holds the full
// entries; this file decides, from each page's own subject matter, which of
// them belong at the bottom of that page.
import { SOURCES } from "@/content/sources";
import { ALL_LESSONS, COURSES } from "@/content/courses";
import { FOUNDATION_LESSONS } from "@/content/foundations";
import { LABS } from "@/content/labs";
import { CTF } from "@/content/ctf";
import { SOPS } from "@/content/sops";
import { ENCYCLOPEDIA } from "@/content/encyclopedia";
import { COMPENDIUM } from "@/content/compendium";
import { KIT } from "@/content/kit";
import { DRILLS } from "@/content/drills";
import { CHECKPOINTS } from "@/content/checkpoints";
import { ALL_QUIZZES } from "@/content/quizzes";
import { ALL_PROBLEMS } from "@/content/practice";

const RULES = [
  {
    match: /\bshell\b|\bbash\b|command.line|terminal emulator|\bchmod\b|\bstdin\b|\bstdout\b|\bstderr\b/i,
    ids: ["tlcl", "man-pages", "pop-os"],
  },
  {
    match: /\bgcc\b|preprocess|linker|stack frame|stdint|uint32|int8_t|\bmemcpy\b|\bmalloc\b|pointers,|\.s file|compile,|assembly for/i,
    ids: ["knr-c", "cppreference", "gcc-docs"],
  },

  {
    match: /\bAI\b|\bLLM\b|prompt injection|language model|retrieval|embedding|quantiz|hallucinat|token budget/i,
    ids: ["vaswani-attention", "owasp-llm", "nist-genai-profile"],
  },
  {
    match: /\blogic\b|gate|karnaugh|boolean|flip.?flop|state machine|\bfsm\b|combinational|sequential circuit/i,
    ids: ["wakerly", "harris-ddc"],
  },
  {
    match: /cmos|mosfet|transistor|semiconductor|wafer|process node|silicon/i,
    ids: ["sze-physics", "weste-cmos", "razavi-analog"],
  },
  {
    match: /op.?amp|amplifier|filter|impedance|thevenin|norton|transient|capacitor|resistor|analog/i,
    ids: ["art-of-electronics", "sedra-smith", "nilsson-circuits"],
  },
  {
    match: /sampling|alias|fourier|convolution|nyquist|z.?transform|spectrum|\bdsp\b|signal/i,
    ids: ["oppenheim-dsp", "proakis-dsp"],
  },
  {
    match: /side.?channel|power analysis|\bdpa\b|\bcpa\b|leakage|correlation|power trace|em probe/i,
    ids: ["kocher-1999", "mangard-paa", "brier-cpa", "kocher-dce"],
  },
  {
    match: /glitch|fault injection|voltage fault|clock fault|rowhammer|biham/i,
    ids: ["biham-shamir-1997", "anderson-security", "sp800-115"],
  },
  {
    match: /stack|heap|buffer|overflow|use.after.free|malloc|memory corruption|exploit/i,
    ids: ["aleph-one", "csapp", "seacord", "cwe-787"],
  },
  {
    match: /firmware|\bboot\b|flash|sfdp|emmc|nand|secure boot|update blob/i,
    ids: ["sp800-193", "sp800-147b", "jedec-sfdp", "practical-iot"],
  },
  {
    match: /\bjtag\b|\bswd\b|boundary scan|debug port|trace port/i,
    ids: ["ieee1149", "arm-a-profile", "intel-sdm"],
  },
  {
    match: /\buart\b|baud|\bi2c\b|\bspi\b|\bcan\b|\busb\b|\bbus\b|protocol/i,
    ids: ["uart-16550", "nxp-i2c", "spi-block-guide", "usb2"],
  },
  {
    match: /\barm\b|cortex|\brisc\b|instruction set|pipeline|microarchitect/i,
    ids: ["arm-a-profile", "armv7-m", "patterson-co"],
  },
  {
    match: /\baes\b|cipher|\bsha\b|\bhmac\b|chacha|encrypt|key schedule|cryptograph/i,
    ids: ["fips197", "fips180", "rfc8439", "sp800-38a"],
  },
  { match: /entropy|random|\brng\b|trng|prng|nonce/i, ids: ["sp800-90a"] },
  {
    match: /\btcp\b|\bip\b packet|\bdns\b|\btls\b|ethernet|network stack/i,
    ids: ["rfc768", "rfc9293", "rfc1035", "rfc8446"],
  },
  {
    match: /privacy|\bvpn\b|anonym|\btor\b|tracking|data broker|hygiene|pseudonym/i,
    ids: ["eff-ssd", "privacy-guides", "tor-design", "nist-privacy-fw"],
  },
  {
    match: /password|authentication|\b2fa\b|\bmfa\b|identity|passkey/i,
    ids: ["sp800-63b", "owasp-asvs"],
  },
  {
    match: /\bweb\b|http|\bxss\b|injection|owasp|appsec/i,
    ids: ["owasp-top10", "owasp-asvs"],
  },
  {
    match: /solder|rework|\bpcb\b|signal integrity|impedance control|ground plane/i,
    ids: ["ipc-jstd", "johnson-hsd", "bogatin-spi"],
  },
  {
    match: /oscilloscope|\bscope\b|probe|multimeter|measurement|instrument/i,
    ids: ["tektronix-scope", "fluke-dmm"],
  },
  {
    match: /calculus|derivative|integral|matrix|linear algebra|vector|probability|statistic|distribution|bayes/i,
    ids: ["stewart-calculus", "strang-linalg", "ross-probability", "casella-berger"],
  },
  {
    match: /physics|force|momentum|energy|electric field|magnetic|thermodynamic|\bheat\b|wave|optics|quantum/i,
    ids: ["taylor-mechanics", "griffiths-em", "feynman-lectures", "kittel-solid"],
  },
  {
    match: /algorithm|data structure|complexity|recursion|pointer|programming/i,
    ids: ["clrs", "knr-c", "sicp"],
  },
  { match: /\bunit\b|uncertainty|significant figure|calibration/i, ids: ["bipm-si"] },
];

const KIND_BASE = {
  lab: ["sp800-115", "anderson-security"],
  ctf: ["sp800-115", "anderson-security"],
  sop: ["sp800-115"],
  encyclopedia: ["anderson-security"],
  term: ["anderson-security"],
  kit: ["tektronix-scope"],
  drill: ["anderson-security"],
  course: [],
  checkpoint: [],
  quiz: [],
  practice: [],
  privacy: ["eff-ssd", "privacy-guides", "nist-privacy-fw"],
  education: [],
};

function haystack(entry = {}) {
  return [
    entry.title,
    entry.term,
    entry.name,
    entry.category,
    entry.track,
    entry.subject,
    entry.tool,
    entry.variant,
    entry.blurb,
    entry.summary,
    entry.dek,
    entry.tagline,
    entry.role,
    entry.purpose,
    entry.brief,
    ...(entry.tags || []),
    ...(entry.topics || []),
  ]
    .filter(Boolean)
    .join(" ");
}

/** Reference ids that belong at the bottom of a page of this kind. */
export function worksCited(kind, entry = {}, limit = 5) {
  const text = haystack(entry);
  const ids = new Set(KIND_BASE[kind] || []);

  for (const rule of RULES) {
    if (rule.match.test(text)) rule.ids.forEach((id) => ids.add(id));
  }

  if (!ids.size) ["anderson-security", "sp800-115"].forEach((id) => ids.add(id));

  return [...ids].filter((id) => SOURCES[id]).slice(0, limit);
}

/** Union of the citations of several entries, for one-page collections. */
export function worksCitedForAll(kind, entries = [], limit = 8) {
  const ids = new Set();
  entries.forEach((entry) => worksCited(kind, entry, limit).forEach((id) => ids.add(id)));
  return [...ids].slice(0, limit);
}

/**
 * Every reference cited anywhere in the app, with how many pages use it.
 * This is what the aggregated works-cited page renders.
 */
export function citedEverywhere() {
  const seen = new Map();

  const add = (ids, label) => {
    (ids || []).forEach((id) => {
      if (!SOURCES[id]) return;
      const record = seen.get(id) || { id, pages: new Set() };
      record.pages.add(label);
      seen.set(id, record);
    });
  };

  ALL_LESSONS.forEach((l) => add(l.sources, l.title));
  FOUNDATION_LESSONS.forEach((l) => add(l.sources, l.title));
  LABS.forEach((l) => add(worksCited("lab", l), l.title));
  CTF.forEach((c) => add(worksCited("ctf", c), c.title));
  SOPS.forEach((s) => add(worksCited("sop", s), `${s.tool}: ${s.variant}`));
  ENCYCLOPEDIA.forEach((e) => add(worksCited("encyclopedia", e), e.title));
  COMPENDIUM.forEach((t) => add(worksCited("term", t), t.term));
  KIT.forEach((k) => add(worksCited("kit", k), k.name));
  DRILLS.forEach((d) => add(worksCited("drill", d), d.title));
  COURSES.forEach((c) => add(worksCited("course", c), c.title));
  CHECKPOINTS.forEach((c) => add(worksCited("checkpoint", c), c.title));
  ALL_QUIZZES.forEach((q) => add(worksCited("quiz", q), q.title));
  ALL_PROBLEMS.forEach((p) => add(worksCited("practice", p), p.title));
  add(worksCited("privacy", { title: "Digital privacy" }), "Digital privacy");

  return [...seen.values()]
    .map((r) => ({ ...r, source: SOURCES[r.id], places: r.pages.size }))
    .sort((a, b) => (a.source.author || "").localeCompare(b.source.author || ""));
}