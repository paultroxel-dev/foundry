export default {
  id: "sidechannel",
  track: "analysis",
  title: "Side-Channel Analysis: Power, EM, Timing",
  short: "Side-Channel",
  blurb:
    "The physics track. Leakage models, acquisition, correlation attacks written from scratch, template attacks, and the countermeasures that actually work.",
  level: "Advanced",
  icon: "radar",
  accent: "violet",
  prereq: "Signals course, C, basic statistics",
  lessons: [
    {
      id: "sc-01",
      sources: ["mangard-paa", "kocher-1999"],
      title: "Leakage models, and the Hamming weight lie",
      minutes: 13,
      summary: "What you assume the power draw looks like, and why a wrong model still recovers keys.",
      body: `A leakage model is a hypothesis: given some intermediate value the device computes, what does its power draw look like? Three models cover almost everything.

**Hamming weight.** Count the set bits. \`0xFF\` has weight 8, \`0x00\` has weight 0. This assumes each high bit contributes equally to the static current, which is false but useful.

**Hamming distance.** Count the bits that *changed* between consecutive states. This models the dynamic switching current, and it is usually a better fit for a register that holds its value between operations.

**Identity.** Assume the value itself leaks linearly. Rare in practice, but it is the model behind a lot of published attacks.

\`\`\`c
int hamming_weight(uint8_t v) {
    int n = 0;
    while (v) { n += v & 1; v >>= 1; }
    return n;
}
\`\`\`

## Why the lie is useful

A real CMOS gate draws a spike when it switches, proportional to the capacitance it drives, which depends on fan-out and layout. None of that is captured by counting bits. Yet correlation attacks work with Hamming weight because the model only needs to be **monotonically related** to the truth. Pearson correlation does not care about scale or offset, only about whether larger guesses line up with larger measurements.

That is the deepest idea in this track: you do not need to model the physics, you need a model that ranks values in the same order as the physics does.

## Where models break

If the device uses precharged dual-rail logic, or a masked implementation, the intermediate value never appears in a single wire, so every single-value model fails. That is not a modelling error, it is the countermeasure working. Recognising the difference saves weeks.

## The AES case

For AES, the standard target is the output of the S-box in the first round: \`sbox[plaintext ^ key]\`. It is the first place a key byte meets known data, and it is nonlinear, which spreads wrong guesses across the whole range.

## Exercise

Write Hamming weight and Hamming distance for bytes 0x00 through 0x0F. Confirm weight(0x0F) = 4 and distance(0x0F, 0x00) = 4. Then explain why distance(0xAA, 0x55) = 8 and weight(0xAA) = 4.
## Why a monotone model is enough

Correlation only asks whether your guess ranks values the same way the silicon does. That is why Hamming weight works on a device whose real leakage is a fan-out-weighted sum of switching capacitances: the two are monotonically related, and Pearson ignores scale and offset. [[1]]

## Where the model is not the problem

If the histogram is flat with a correct model and a clean dataset, the fault is upstream: trigger, alignment, or a constant input. If it is flat only after a masking countermeasure was enabled, the model is fine and the design is working. Distinguishing those two cases is most of the skill. [[2]]

## The leakage you did not model

Instruction fetch, memory addressing, and the data bus all leak alongside the value you chose. On some parts the address-dependent leakage is stronger than the data-dependent leakage, which is why a real attack often targets a memory index rather than a register value. [[1]]
`,
    },
    {
      id: "sc-02",
      sources: ["mangard-paa", "johnson-hsd"],
      title: "Acquisition: triggering, sampling, alignment",
      minutes: 13,
      summary: "The three things that ruin a dataset, and how to notice them before you spend a week on statistics.",
      body: `Ninety percent of failed side-channel work is a bad dataset. Three failure modes account for most of it.

**Bad trigger.** If the capture does not start at the same instruction every time, your traces are not comparable. Use a hardware trigger: a GPIO the firmware toggles at the start of the operation, or the chip select line of the crypto peripheral. Software triggers over a serial port add milliseconds of jitter.

**Too few samples.** You need enough bandwidth to see the shape of the leakage, and enough duration to cover the operation. Sample at 10 to 20 times the clock, not twice. Undersampling aliases the leakage into a different time bin and it still looks like a signal.

**Misalignment.** Thermal drift, PLL settling, and interrupt jitter all shift traces by a few samples. Averaging misaligned traces produces mush.

## Alignment

The cheap method is to find a sharp feature in each trace (the maximum of the first derivative) and shift so it lands at a fixed index. The robust method is cross-correlation against a reference trace, taking the lag of the peak.

\`\`\`python
def align(traces, ref, window=50):
    out = []
    for t in traces:
        best, lag = -1e9, 0
        for d in range(-window, window + 1):
            score = 0.0
            for i in range(window, len(ref) - window):
                score += t[i + d] * ref[i]
            if score > best:
                best, lag = score, d
        out.append(t[lag:] if lag >= 0 else t[:lag])
    return out
\`\`\`

This is O(n * window) per trace, which is fine for thousands of traces and painful for millions. For large sets, use a dominant feature instead.

## Sanity checks before you attack

- **Average 100 traces.** You should see a recognisable, repeatable shape. If the average is flat noise, the trigger is wrong.
- **Plot two traces on top of each other.** They should overlap for most of their length.
- **Check for clipping.** If the ADC rails, the peaks are truncated and correlation will be wrong.
- **Confirm the input varies.** If you captured the same plaintext 5000 times, you have a very precise measurement of nothing.

## Exercise

Take any dataset you have. Plot the average of 10, 100, and 1000 traces on the same axes. The point where the curve stops changing is your noise floor becoming visible, and it tells you how many traces you actually need.
## Trigger before anything else

A hardware trigger removes the milliseconds of jitter a serial port adds, and jitter is the one error no amount of statistics can undo. If you cannot place a trigger, trigger on the power supply's own transient: it is usually deterministic even when the software is not. [[1]]

## Sampling is a bandwidth decision

Sample at ten to twenty times the clock, not twice. Twice satisfies Nyquist for the fundamental and destroys the transient shape you are actually attacking, and undersampling folds the leakage into a time bin where it still correlates, so the mistake looks like a working attack with a weak peak. [[2]]

## The check that saves the week

Average a hundred traces and look at the shape before running a single guess. If the average is flat, nothing downstream will work, and every hour spent on statistics after that point is wasted. [[1]]
`,
    },
    {
      id: "sc-03",
      sources: ["kocher-1999", "mangard-paa"],
      title: "CPA from scratch",
      minutes: 15,
      summary: "Two nested loops, one correlation, and a key byte falls out. Written out in full.",
      body: `Correlation power analysis, end to end.

## The setup

You have N traces, each with a known plaintext \`p[i]\` and an array of samples \`t[i][j]\`. You want key byte \`k\`.

For each guess \`g\` from 0 to 255:

1. Compute the hypothesised intermediate value \`v[i] = sbox[p[i] ^ g]\`.
2. Map it to a leakage number \`h[i] = hamming_weight(v[i])\`.
3. Correlate \`h\` against the sample column \`t[:][j]\` for every j.
4. Keep the maximum absolute correlation.

\`\`\`c
float cpa_byte(const uint8_t *plain, float **traces, int n, int samples) {
    float best_rho = 0; int best_guess = -1;
    for (int g = 0; g < 256; g++) {
        float h[4096];
        for (int i = 0; i < n; i++)
            h[i] = hamming_weight(sbox[plain[i] ^ g]);
        for (int j = 0; j < samples; j++) {
            float col[4096];
            for (int i = 0; i < n; i++) col[i] = traces[i][j];
            float r = fabsf(pearson(h, col, n));
            if (r > best_rho) { best_rho = r; best_guess = g; }
        }
    }
    return best_rho;   /* best_guess is the key byte */
}
\`\`\`

## Reading the result

Plot all 256 peak correlations as a histogram. The correct key is a single outlier. If the top two guesses are within a few percent, you need more traces. If the whole histogram is flat, your model is wrong or your alignment is broken.

The expected outlier strength grows roughly as \`sqrt(N)\` times the true correlation. A 0.02 true correlation needs about 2500 traces to stand clearly above a 0.02 noise floor.

## DPA, for contrast

Differential power analysis partitions traces by a single bit of the hypothesis, averages each partition, and takes the difference. It is simpler to implement and needs fewer assumptions, but it uses one bit of information per run and is noisier than correlation. CPA is the default for a reason.

## The order of operations that saves time

1. Recover one byte with all your traces. Confirm the outlier.
2. Fix that byte and verify by predicting the second round state.
3. Only then run all 16 bytes.

If byte 0 does not come out, more traces will not fix it. Something upstream is wrong.

## Exercise

Run the power trace lab with 20 traces, then 80. Watch the correct guess separate from the noise. That gap is the entire statistics of the attack, visible in one slider.
## How many traces, precisely

The peak for the correct guess grows roughly as \`sqrt(N)\` times the true correlation, while the noise floor shrinks as \`1/sqrt(N)\`, so the separation improves as \`N\`. Doubling traces is worth more than any implementation trick, which is why acquisition is the expensive half of the work. [[1]]

::widget cpa::

## What a flat histogram means

If no guess stands out after thousands of traces, the cause is almost always one of three things: misalignment, a constant input, or a leakage model that does not match the implementation. Adding traces to any of those is time spent proving the same nothing. [[2]]
`,
    },
    {
      id: "sc-04",
      sources: ["biham-shamir-1997", "mangard-paa"],
      title: "Template attacks and profiling",
      minutes: 12,
      summary: "When you have a device to train on, one trace is enough.",
      body: `A template attack inverts the problem. Instead of guessing the key and checking against physics, you characterise the physics first and then read the key off a single trace.

## Profiling

On a device identical to the target, capture many traces for every possible intermediate value. For one byte that is 256 classes. For each class, model the samples as a multivariate normal distribution: a mean vector and a covariance matrix.

\`\`\`
class v:  mu_v = mean of traces,  Sigma_v = covariance
\`\`\`

At attack time, take one trace from the target, and for each key guess compute the likelihood that the observed samples came from that class. The guess with the highest likelihood wins.

## Why it is powerful

Correlation uses one number per trace. A template uses the entire shape of the leakage, including the exact position and width of the spike, which is far more information. With a good profile, one to ten traces are enough to recover a key that would need thousands for CPA.

## Why it is hard

- You need physical access to an identical device with a known key. Not always available.
- Covariance estimation needs many traces per class, and the matrix is large: 256 classes times a covariance over hundreds of samples.
- It is extremely sensitive to alignment. One sample of jitter and the templates are useless.

The standard compromise is a **pooled covariance**: assume all classes share the same covariance and estimate it once from all traces. This is far more stable and loses surprisingly little accuracy.

## In practice

Templates are the technique of choice for evaluating a product line where you can buy ten units. They are also the technique a defender should assume. "The attacker only gets one trace" is the correct threat model for a template attack, and it changes what countermeasures are worth paying for.

## Exercise

Explain why a template attack gets stronger with more samples per trace while a CPA does not. The answer is information per trace, and it is the reason profiling exists.
## Pooled covariance, and why it is the practical choice

Estimating a full covariance per class needs thousands of traces per class and a matrix inversion that is numerically fragile at the sample counts people actually have. Pooling one covariance across all classes costs a little accuracy and buys stability, which is why almost every working template attack does it. [[1]]

## The threat model changes the countermeasure

If one trace is enough for a template attacker, then a design that needs a thousand traces to break is not safe, it is merely expensive. Countermeasure budgets should be set against the strongest model the attacker can plausibly profile, not against the weakest one that happens to be in a paper. [[2]]
`,
    },
    {
      id: "sc-05",
      sources: ["mangard-paa", "weste-cmos"],
      title: "Countermeasures and how to evaluate them",
      minutes: 13,
      summary: "Hiding, masking, and the metrics that tell you whether either one worked.",
      body: `There are two families, and they fail differently.

## Hiding

Make the leakage unrelated to the secret. Shuffling the order of operations, randomising the clock, adding dummy rounds, or designing constant-time logic. Hiding raises the number of traces needed; it does not reduce the information, it spreads it.

**How it fails.** If the randomisation is predictable, or the dummy operations are skipped when the branch predictor is warm, the attacker aligns and the protection evaporates. Hiding must be verified with alignment-resistant metrics, not by eyeballing traces.

## Masking

Split every sensitive value into shares such that no single share correlates with the secret. A first-order Boolean masking of a byte is \`v = s ^ m\` for a random mask \`m\`. Every operation is rewritten to work on shares, which is where the difficulty lives: nonlinear operations like the AES S-box need care, and a naive implementation leaks at second order.

**How it fails.** A mask reused across operations, a mask-dependent branch, or a mask that is generated by a weak RNG. All three are common, and all three are visible in a second-order analysis.

## Metrics

- **TVLA (test vector leakage assessment).** The standard. Capture two sets of traces, one with a fixed input and one with random inputs, and run a Welch t-test on every sample. A t-value above 4.5 means detectable leakage at that point. It is fast, needs no key, and is the first thing an evaluator runs.
- **Success rate vs traces.** How many traces until the key is recovered with confidence. This is the number that matters commercially.
- **Guessing entropy.** How many guesses remain plausible after N traces. A smoother measure than success rate alone.

## The honest position

No countermeasure makes a device unattackable. They move the cost. A device with masking, shuffling, and a good RNG might need a million traces instead of a thousand, which changes an afternoon into a month and therefore changes whether the attack happens at all.

## Exercise

Run the leakage assessment mentally on a naive \`if (secret_bit) delay();\` branch. The t-test will spike at the branch. Now describe the constant-time rewrite, and note that it costs performance. That trade is the whole discipline.
## Hiding and masking solve different problems

Hiding attacks the signal-to-noise ratio: randomised delay, shuffled operations, and dual-rail logic make each trace less informative. Masking attacks the value: every intermediate is split into shares that are individually random, so no single wire carries the secret. Hiding raises the trace count; masking removes the target. [[1]]

## Measuring whether either worked

The practical metric is a leakage test: fix the key, vary the data, and check whether any sample shows a data-dependent difference that a correct model can exploit. Run it before and after the countermeasure, with the same acquisition setup, and report the number of traces to reach a fixed confidence. A countermeasure that doubles traces from 1 000 to 2 000 is a different result from one that makes the histogram flat at 100 000. [[1]]

## The cost is real

Masking costs area, latency, and randomness, and the randomness is a hardware block that itself can be attacked. That is why the honest summary of this track is that side-channel resistance is bought, not designed in for free, and the budget is set by what the secret is worth. [[2]]
`,
    },
  ],
};