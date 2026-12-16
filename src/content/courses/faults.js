export default {
  id: "faults",
  track: "analysis",
  title: "Fault Injection Engineering",
  short: "Fault Injection",
  blurb:
    "Clock and voltage glitching from first principles: the physics, the search for the window, and how a single skipped instruction becomes code execution.",
  level: "Advanced",
  icon: "zap",
  accent: "violet",
  prereq: "Digital logic, circuit transients",
  lessons: [
    {
      id: "fi-01",
      sources: ["practical-iot", "weste-cmos"],
      title: "The physics of a glitch",
      minutes: 13,
      summary: "What actually happens inside the silicon when you shorten a clock or drop a rail.",
      body: `A glitch is a deliberate timing violation. Two ways to produce one.

**Clock glitching.** Insert an extra, short clock edge. The combinational logic between two flops has not finished settling when the next edge arrives, so a flop captures a stale or partially-computed value. If the flop is the one holding a comparison result, it latches the value from the previous cycle: usually a success flag that has not been cleared yet.

**Voltage glitching.** Drop the core supply for a few hundred nanoseconds. Propagation delay rises as supply falls, so the same timing violation occurs without touching the clock. It is more invasive and more effective on parts with internal clock generation.

## The timing picture

\`\`\`
clock period T, logic delay D
clean:    T > D          correct capture
glitched: T_short < D    stale capture
\`\`\`

The margin is the slack. On a modern SoC with 20% timing margin, you need to remove roughly 20% of the period. That is a 20 ns cut on a 100 MHz part, which is comfortably within reach of a cheap FPGA glitcher.

## What you are aiming at

You are not aiming at a random instruction. You are aiming at the **exact cycle** where a specific comparison resolves, or where a branch is taken, or where a counter increments. That cycle is a few nanoseconds wide and you find it by sweeping.

## Equipment

- A target with an exposed clock or a power rail you can interrupt.
- A glitcher with nanosecond resolution: an FPGA with a delay line, or a purpose-built tool.
- A trigger from the target so the glitch lands at a known offset.
- A scope to see what you actually did.

The scope is not optional. Half of all failed glitching sessions are a glitch that never happened, or happened at the wrong place, and only a probe reveals that.

## Why it is not random

The window is deterministic. It depends on the clock frequency, the supply voltage, the temperature and the code path, but for a given set of those it is stable to within a nanosecond. That determinism is why sweeping works, and why a defender's job is to make the window as narrow and as unpredictable as possible.

## Exercise

On the glitch lab, sweep the offset and find the success window. Note its width in your units, then double the glitch width parameter and note how the window grows. That relationship is the entire craft.
## The mechanism, stated plainly

A voltage glitch does not "confuse the CPU". It collapses the supply for a few tens of nanoseconds, so the charge stored on internal nodes is no longer enough to hold a logic level through the next gate. Whether a given flip-flop captures the correct value then depends on its margin, its neighbours, and how much of the clock period it had left. [[1]]

That is why the same glitch on the same board succeeds at one offset and fails one step later: the effect is a race between charge and timing, not a discrete switch. [[2]]

## Two knobs, one of which you should not turn first

Clock glitching shortens a period so a path does not finish settling; voltage glitching removes the energy that would have finished it. Clock glitching is easier to make repeatable and easier to detect with a clock monitor. Voltage glitching is harder to aim and harder to defend, because the defence has to notice a supply excursion of a few hundred millivolts in tens of nanoseconds. [[1]]
`,
    },
    {
      id: "fi-02",
      sources: ["practical-iot", "mangard-paa"],
      title: "Finding the window",
      minutes: 13,
      summary: "The characterisation loop: sweep, observe, narrow, repeat.",
      body: `The search is a nested sweep. Get the outer loops right first.

## The loop

1. **Fix the operating point.** Nominal voltage, room temperature, a single code path. Change one variable at a time.
2. **Sweep the offset** across the operation, in coarse steps, with a wide glitch width. You are looking for any response at all: a crash, a reset, a wrong output, a hang. Crashes are informative, they tell you the glitch is landing.
3. **Narrow the offset** around the interesting region, in fine steps, with a narrow width.
4. **Sweep the width** at the best offset. Wider is not better: a wide glitch corrupts many instructions and usually resets the part.
5. **Repeat for stability.** Run each candidate 20 times. A window that works 3 times out of 20 is not a window.

## Reading the responses

\`\`\`
no effect   -> glitch missed the window entirely
reset       -> glitch hit something critical, back off
hang        -> clock or supply disturbed too long
wrong value -> you are close, refine
success     -> found it
\`\`\`

The single most useful signal is a **partial** success: a checksum that is wrong but a boot that continues, a comparison that returns the wrong branch. That tells you the fault model you have is the one you want.

## Stability tricks

- Trigger from the target, never from the glitcher's own timer.
- Keep the cable length fixed; a moved probe shifts the delay by nanoseconds.
- Log every parameter set with its result, in a file. You will run thousands of trials and memory is not enough.
- Watch the temperature. A cold part has different timing, and a hot one drifts.

## When it never works

If thousands of trials produce nothing, one of four things is true: the glitch is not reaching the die, the offset range is wrong, the target is resetting before the glitch, or the protection is genuinely robust. The scope distinguishes the first from the rest in one measurement.

## Exercise

Run the glitch lab's sweep and record the success strip. Then narrow the window by half and confirm the strip shrinks. Write down the parameter pair that produced the cleanest single success.
## Characterisation is a loop, not a sweep

Sweep coarsely to find the hill, sweep finely to find both edges, then sit at the centre and run a hundred trials. The number that matters is not the best offset, it is the stability at the best offset. A window that works 60 % of the time is a window you cannot build an exploit on. [[1]]

::widget glitch::

## Edges are where the information is

The upper edge is where the part starts to brown out and reset; the lower edge is where the disturbance is too small to matter. Between them the behaviour is continuous, which means a coarse sweep can walk straight past a narrow window and conclude the target is immune. [[2]]
`,
    },
    {
      id: "fi-03",
      sources: ["practical-iot", "armv7-m"],
      title: "Fault models, and turning a skip into a shell",
      minutes: 13,
      summary: "Instruction skip, data corruption, and the two-step that makes a fault useful.",
      body: `A fault is only useful if you can turn it into a capability. Four models cover most results.

**Instruction skip.** One instruction does not execute. If that instruction is a conditional branch guarding a check, the check never happens. This is the most common and most reliable model: \`if (!valid) return ERROR;\` becomes \`return ERROR;\` skipped entirely.

**Data corruption.** A load returns a wrong value, or a register bit flips. Useful when the value is a length, a permission level, or a key byte.

**Branch inversion.** The condition evaluates the wrong way, so the failure path runs instead of the success path. Functionally similar to a skip but often easier to hit.

**Counter skip.** A loop counter or a round counter misses an increment, so a cryptographic routine runs fewer rounds and produces a reduced-round output that is much easier to attack.

## The two-step

The fault gets you one thing. You need a second step to convert it.

- Skip the signature check, then load unsigned firmware. Now you have arbitrary code.
- Skip the readout protection check, then use the debug port. Now you have a full memory dump.
- Skip one round of AES, then attack the reduced output with a much smaller dataset. Now you have the key.
- Corrupt a length field, then overflow the buffer. Now you have a crash you can shape.

## Planning the two-step before you glitch

This is the discipline that separates a working engagement from a month of sweeps. Before touching the hardware, write down:

1. The exact instruction or cycle you want to disturb.
2. What the code does after it is skipped.
3. How you detect success, ideally in one observable.
4. The second step, and whether it is actually available.

If step 4 is not available, the fault is a curiosity, not a finding.

## The classic case

A bootloader verifies a signature, sets a flag, and branches. Glitching the branch so it takes the success path gives you unsigned boot. The flag is in a register that still holds its previous value, which is exactly why the attack works: the comparison never cleared it.

## Exercise

For the stack lab, describe a fault that would make the canary check pass without the canary being intact. Then name the two-step that turns that into code execution.
## A fault is only useful when it is aimed

An instruction skip that lands in the wrong place is a crash. The useful primitive is a skip of one specific comparison, or a corruption of one specific byte, which is why fault work is mostly the study of where a fault lands rather than how to cause one. [[1]]

## Two steps beat one

A single skip rarely gives a shell. The productive pattern is a first fault that creates a condition, and a second that exploits it: skip the signature check, then let the unsigned image through the update path. Neither fault alone is interesting, and the pair is a complete compromise. [[2]]

## The register matters

On Cortex-M, a skipped branch leaves the pipeline holding whatever came next, and the fault is visible in the program counter before it is visible anywhere else. Attaching a debugger to a glitching target is usually impossible, so the observable is the serial banner or the absence of one. [[2]]
`,
    },
    {
      id: "fi-04",
      sources: ["sp800-193", "weste-cmos"],
      title: "Countermeasures: detectors, redundancy, and RNG",
      minutes: 12,
      summary: "What a defender can actually do, and why each measure raises cost rather than removing the attack.",
      body: `**Detectors.** Voltage and clock monitors that flag an out-of-spec event and reset the part. Cheap, effective against naive glitching, and defeated by a glitch that is fast enough to fall below the detector's response time. The detector's bandwidth is the whole game.

**Redundancy.** Compute the sensitive operation twice and compare. A single fault corrupts one copy, and the mismatch triggers a reset. Strong, but doubles the area and power, and it is defeated by a fault that hits both copies: a glitch wide enough to affect two instructions, or a fault injected into the comparison itself. Spatial separation and time separation both matter.

**Randomised timing.** Insert random delays so the attacker cannot predict which cycle to target. Raises the number of trials by the size of the delay space. Defeated if the delay is generated by a weak RNG, which is depressingly common.

**Fail-closed design.** On any anomaly, lock the part until a power cycle, and never fall back to a recovery console. This is a design property, not a component, and it is the cheapest effective measure available.

**Physical measures.** Shields, meshes, sensors, and potting. They raise the cost of reaching the die, and they do not stop a determined attacker with a focused ion beam.

## What to measure

A countermeasure is only real if it is tested. The evaluation loop is: characterise the window without protection, add the measure, characterise again, and report the change in success rate and in required trials. "We added a detector" is not a result. "Success rate fell from 40% to 0.1% and the required trials rose by two orders of magnitude" is.

## The honest summary

Every measure is a cost multiplier. The defender's job is to make the attack more expensive than the value of the secret, and to make sure the cheap paths are closed first. A device with perfect glitch resistance and an open UART console is not secure.

## Exercise

Take the glitch lab and list, in order of cost, the three measures that would have prevented your success. Then state which one you would actually ship, and why.
## Detectors are a race you can win on paper

A supply monitor, a clock monitor, and a voltage-reference comparison all detect the excursion, but detection is only useful if the response happens before the fault does. That is a timing budget measured in nanoseconds, and it is why detectors are specified with a reaction time rather than a threshold. [[1]]

## Redundancy costs area and buys time

Dual-core lockstep, duplicated comparisons, and re-executed critical sections convert a single fault into a detectable inconsistency. The cost is roughly double the area of the protected block, which is why it is reserved for the check itself and not for the application. [[2]]

## Randomness is the weakest link in practice

Fault countermeasures that rely on random delays or randomised order depend on a TRNG that is itself a target. A weak RNG makes a masked or shuffled implementation look defended in a report and fall to a few thousand traces in reality. [[1]]
`,
    },
  ],
};