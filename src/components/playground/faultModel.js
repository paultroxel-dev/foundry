/** A secure-boot sequence, and what a well-aimed fault does to it. */

export const FAULTS = [
  { id: "clock", label: "clock glitch" },
  { id: "voltage", label: "voltage glitch" },
  { id: "bitflip", label: "bit flip" },
];

export const TIMELINE = [
  { at: 0, label: "power-on reset" },
  { at: 40, label: "rom hands off" },
  { at: 95, label: "signature computed" },
  { at: 120, label: "compare and branch" },
  { at: 128, label: "jump to app" },
];

export const OUTCOME_TONE = {
  bypass: "bg-ember",
  reset: "bg-amber",
  corrupt: "bg-amber/60",
  locked: "bg-mint/60",
  none: "bg-white/10",
};

export const OUTCOME_LABEL = {
  bypass: "check bypassed",
  reset: "reset loop",
  corrupt: "runs, then dies",
  locked: "device locked",
  none: "no effect",
};

export function inject({ fault, offset = 120, width = 6, depth = 1.6, bit = 0, hardened = false }) {
  if (fault === "clock") {
    if (hardened)
      return {
        outcome: "locked",
        headline: "The clock monitor catches it",
        detail:
          "A hardened part compares every cycle against a reference and latches the device off when one does not arrive. The glitch is still there; the silicon refuses to execute it.",
        lesson: "Clock monitors, redundant compares and randomized timing all work by making one precise fault insufficient.",
      };
    if (width > 24)
      return {
        outcome: "reset",
        headline: "The core loses too many cycles",
        detail:
          "At this width the pipeline does not recover: the reset supervisor trips and the boot starts again. You get a board that reboots forever, which is loud but useless to an attacker.",
        lesson: "There is a window. Too narrow and nothing happens, too wide and the chip resets. Attackers spend their time mapping that window.",
      };
    if (width < 2)
      return {
        outcome: "none",
        headline: "Too narrow to matter",
        detail:
          "One shortened cycle at this width is absorbed by the clock tree and the pipeline never notices. The signature compares correctly and the device boots.",
        lesson: "Faults are analogue. The interesting region is a few nanoseconds wide, and finding it is most of the work.",
      };
    if (offset >= 96 && offset <= 168 && width >= 4 && width <= 12)
      return {
        outcome: "bypass",
        headline: "The compare is skipped",
        detail:
          "The glitch lands on the compare instruction. One cycle is dropped, the conditional branch never evaluates, and execution falls through to the jump that loads the application.",
        lesson: "The check did not fail. It never ran, which is why good boot code verifies its own flow as well as its input.",
      };
    return {
      outcome: "none",
      headline: "Outside the window",
      detail:
        "The glitch landed before the signature was computed or after the branch had already resolved, so the boot proceeded normally.",
      lesson: "The fault has to land on the instruction that decides. Mapping the timeline is the first job of any glitching attempt.",
    };
  }

  if (fault === "voltage") {
    if (hardened)
      return {
        outcome: "locked",
        headline: "The brown-out detector wins",
        detail:
          "A supply monitor holds the core in reset below its threshold and a filter ignores dips shorter than the response time. The glitch is filtered out before it reaches a transistor.",
        lesson: "Brown-out detection plus a short, well-placed capacitor turns a precise dip into a non-event.",
      };
    if (depth > 2.6)
      return {
        outcome: "none",
        headline: "The dip never reached the core",
        detail:
          "This depth is above the point where the core's own supply collapses. The die kept enough charge for the cycle to complete normally.",
        lesson: "A voltage fault needs to be deep enough to slow the transistors and shallow enough not to reset the part.",
      };
    if (width < 8)
      return {
        outcome: "none",
        headline: "Too short for the decoupling",
        detail: "The local capacitors supplied the charge for this dip and the core never saw it.",
        lesson: "Decoupling is the first line of defence, and it is why glitching a well-built board takes a lot of patience.",
      };
    if (width > 44)
      return {
        outcome: "reset",
        headline: "The rail collapsed",
        detail:
          "The dip lasted long enough to drain the local capacitance. Brown-out detection reset the part mid-verify.",
        lesson: "The usable window is bounded on both sides: too short is absorbed, too long resets.",
      };
    if (depth >= 1.2 && depth <= 1.9 && width >= 8 && width <= 44)
      return {
        outcome: "bypass",
        headline: "The flash word came back wrong",
        detail:
          "A shallow dip slowed the flash sense amplifiers for one read. The compare received a word that was not the signature, and the branch fell through to the application.",
        lesson: "Faults do not have to break the check: they only have to make it answer a different question.",
      };
    return {
      outcome: "corrupt",
      headline: "The compare read garbage",
      detail:
        "The dip was deep enough to corrupt the word but not clean enough to skip the branch, so the device took an unexpected path and hung.",
      lesson: "Half a fault is still a finding: a hang often means the check ran on bad data.",
    };
  }

  if (hardened)
    return {
      outcome: "none",
      headline: "The redundant compare disagrees",
      detail:
        "The signature is checked twice by different code and the results are compared. One flipped bit makes the two disagree, and a disagreement is treated as a failure.",
      lesson: "Redundancy does not stop the flip. It stops the flip from being enough.",
    };
  if (bit === 0)
    return {
      outcome: "bypass",
      headline: "The branch flag flipped",
      detail:
        "Bit zero is the result of the comparison. Inverting it turns a failed verify into a pass with no glitch hardware at all, just a well-aimed bit.",
      lesson: "Find the one bit that decides and the rest of the signature stops mattering.",
    };
  if (bit >= 8 && bit <= 15)
    return {
      outcome: "corrupt",
      headline: "A flipped byte in the signature",
      detail:
        "The compare failed, but the failure path itself ran on corrupted state and the device hung instead of locking cleanly.",
      lesson: "The failure path deserves the same scrutiny as the success path.",
    };
  return {
    outcome: "none",
    headline: "Nothing that matters",
    detail: "That bit is not read by the compare, so flipping it changed nothing observable.",
    lesson: "Random faults are mostly wasted. The skill is knowing which bit decides.",
  };
}

export function sweepWidth({ fault, offset, depth, hardened }) {
  const step = fault === "clock" ? 1 : 2;
  const max = fault === "clock" ? 30 : 60;
  const bars = [];
  for (let width = 0; width <= max; width += step) {
    bars.push({ width, outcome: inject({ fault, offset, width, depth, hardened }).outcome });
  }
  return bars;
}