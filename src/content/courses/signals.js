export default {
  id: "signals",
  track: "integrations",
  twin: { kind: "subject", id: "signals", label: "Signals & measurement" },
  title: "Signals, Sampling & Differential Equations",
  short: "Signals & ODEs",
  blurb:
    "The maths you last touched in a calculus exam, rebuilt as the tool you need for trace analysis. First-order systems, convolution, correlation, and why averaging beats cleverness.",
  level: "Refresher",
  icon: "waves",
  accent: "azure",
  prereq: "Multivariable calculus, some linear algebra",
  lessons: [
    {
      id: "sig-01",
      sources: ["sedra-smith", "art-of-electronics"],
      title: "First-order systems you already met",
      minutes: 12,
      summary: "RC transients, the time constant, and the discrete form your firmware actually runs.",
      body: `Every first-order system in electronics is the same equation wearing different clothes. A resistor and a capacitor give you

\`\`\`
C dV/dt = (Vin - V) / R
\`\`\`

which rearranges to the canonical form

\`\`\`
dV/dt + V/(RC) = Vin/(RC)
\`\`\`

with solution, starting from V = 0,

\`\`\`
V(t) = Vin (1 - exp(-t / tau)),   tau = R C
\`\`\`

The number worth memorising is not the equation, it is the shape: **63% of the way there in one tau, 95% in three, 99% in five**. A 10k resistor and a 100nF capacitor give tau = 1 ms, so a GPIO pulled up through that pair takes about 3 ms to look like a solid high.

## Where firmware differs

Firmware never solves the closed form. It steps the equation:

\`\`\`c
/* forward Euler: cheap, and conditionally stable */
v = v + (dt / tau) * (vin - v);
\`\`\`

If \`dt / tau\` exceeds 2, that line oscillates and diverges even though the physical circuit is perfectly well behaved. This is a real bug class: someone raises a filter coefficient, the loop period shifts, and the output rails. The stable alternative is the exponential form, which cannot blow up:

\`\`\`c
v = vin + (v - vin) * expf(-dt / tau);
\`\`\`

## Why this matters later

A probe lead is an RC network. A decoupling capacitor charging is this equation. The envelope of a power trace after a clock edge is this equation. When you see a curve that flattens out, you are almost always looking at \`1 - exp(-t/tau)\`, and the only question is what tau is.
## The two numbers that decide whether it matters

A first-order network's corner is \`fc = 1/(2*pi*R*C)\` and its 10-90 % rise time is \`2.2*R*C\`. Those are the same fact seen twice, and they are the two numbers to compute before deciding a measurement is even possible. A 10 kOhm pull-up with 100 nF of stray capacitance has a 1 ms time constant, so anything above roughly 160 Hz is already attenuated. [[1]]

That is how a floating input sits at mid-rail for seconds after power-up, and how a reset line with too large a capacitor misses a short press entirely. [[2]]

## The discretisation trap, in numbers

With \`dt = 1 ms\` and \`tau = 1 ms\`, the Euler update \`v += (vin - v)\` steps the whole error every iteration and oscillates between two values forever. At \`dt = 2 ms\` it diverges. A firmware filter written this way is stable only while the loop period stays under twice the time constant, and nothing in the source says so. [[1]]
`,
    },
    {
      id: "sig-02",
      sources: ["sedra-smith", "johnson-hsd"],
      title: "Convolution without the fear",
      minutes: 11,
      summary: "An impulse response is a complete description of a linear system. Convolution is how you use it.",
      body: `A linear time-invariant system is fully described by what it does to a single impulse. Feed it a spike, record the wiggle, and you have h[n]. For any input after that:

\`\`\`
y[n] = sum over k of  h[k] * x[n - k]
\`\`\`

That is the whole idea. You are sliding the impulse response across the input and adding up scaled copies.

## A filter you have written before

A four-sample moving average is convolution with \`h = [0.25, 0.25, 0.25, 0.25]\`:

\`\`\`c
float h[4] = {0.25f, 0.25f, 0.25f, 0.25f};
float y = 0;
for (int k = 0; k < 4; k++) y += h[k] * x[n - k];
\`\`\`

Every FIR filter is that loop with different numbers. The cost is N multiplies per output sample, which is why an 8-tap filter on a 48 kHz stream is nothing and a 4000-tap filter is a problem on a Cortex-M0.

## Reading convolution backwards

The useful inversion: convolution is also correlation with a reversed kernel. When you correlate a power trace against a hypothesised leakage vector, you are asking "how much of my guess is present in this measurement". Same arithmetic, different intent.

Convolution also explains two facts you will rely on:

- **Filtering in time is multiplication in frequency.** A moving average is a low-pass; that is why it smooths.
- **Convolving with a narrow pulse is a smear.** Your measurement chain is a convolution, so a 1 ns event arrives as a 5 ns bump. You cannot see faster than your probe.

## Exercise

Write a 3-tap filter by hand for input \`[1, 0, 0, 0, 0]\` with \`h = [0.5, 0.3, 0.2]\` and confirm the output is exactly h, shifted. That is the definition of an impulse response doing its job.
## The discrete version you actually write

Continuous convolution is an integral; firmware runs a sum. The only difference that matters is that \`h\` is finite, which is why FIR cost is quoted in multiplies per sample: a 32-tap filter is a 32-term sum. [[1]]

\`\`\`c
for (int n = 0; n < len; n++) {
    float acc = 0;
    for (int k = 0; k < TAPS; k++) acc += h[k] * x[n - k];
    y[n] = acc;
}
\`\`\`

## Your probe is a filter too

Every measurement chain convolves the true signal with its own impulse response. A 100 MHz probe with a 3.5 ns rise time turns a 1 ns edge into a 4 ns edge, and averaging cannot recover what was smoothed away. You cannot deconvolve out of a bandwidth limit on noisy data. [[2]]
`,
    },
    {
      id: "sig-03",
      sources: ["johnson-hsd", "bogatin-spi"],
      title: "Fourier, FFT, and what you actually need",
      minutes: 12,
      summary: "Bin spacing, leakage, windows, and the honest answer about when an FFT helps you.",
      body: `The discrete Fourier transform takes N samples and returns N complex bins:

\`\`\`
X[k] = sum from n=0 to N-1 of  x[n] * exp(-j 2 pi k n / N)
\`\`\`

Bin k corresponds to a frequency of \`k * fs / N\`. That single relationship answers most practical questions. With 4096 samples at 1 MS/s, each bin is 244 Hz wide, and you can only resolve features that are at least that far apart.

## Leakage is not a bug, it is a boundary condition

The DFT assumes your record repeats forever. If a 1 MHz tone does not complete a whole number of cycles in the window, the wrap-around produces a discontinuity and the energy smears across neighbouring bins. The fix is a window function, usually Hann:

\`\`\`c
w[n] = 0.5f - 0.5f * cosf(2.0f * PI * n / (N - 1));
\`\`\`

Windowing costs amplitude accuracy and buys you a readable spectrum. Scale the result back if you care about absolute levels.

## The honest part

For side-channel work you mostly do **not** need the FFT. Correlation attacks operate directly on the time-domain samples. Where a spectrum genuinely earns its place:

- Locating the clock fundamental and its harmonics, so you can filter around them.
- Checking whether your acquisition is aliasing.
- Resampling two captures to a common rate before alignment.

Knowing when a tool is unnecessary is part of fluency. Reach for the FFT to understand the signal, not to attack it.

## Numbers to keep

Nyquist says sample at more than twice the highest frequency you care about. In practice sample 5 to 10 times, because you need the shape of the transient, not just its existence.
## What the bins actually mean

A bin spacing of \`fs/N\` is the only resolution you get, and zero-padding does not improve it: padding interpolates the same information more finely. If two tones sit 100 Hz apart and your bins are 244 Hz wide, they are one peak no matter how long the FFT. [[1]]

## Sample rate, not FFT length, sets the ceiling

The record length sets resolution; the sample rate decides which frequencies exist at all. Sampling a 40 MHz clock at 100 MS/s puts its third harmonic above Nyquist, where it folds back as a phantom tone that looks entirely real. Check the rate against the harmonics you care about before believing any peak. [[2]]

::widget sampling::
`,
    },
    {
      id: "sig-04",
      sources: ["mangard-paa", "kocher-1999"],
      title: "Correlation and the Pearson coefficient",
      minutes: 13,
      summary: "One formula, implemented once, that underpins every correlation attack you will run.",
      body: `Pearson correlation measures linear similarity on a scale from -1 to 1:

\`\`\`
rho = sum((x - mean_x)(y - mean_y)) / sqrt( sum((x-mean_x)^2) * sum((y-mean_y)^2) )
\`\`\`

Two properties make it the right tool for side-channel work. It is **scale invariant**, so a trace measured in millivolts and a Hamming weight from 0 to 8 can be compared directly. And it is **signed**, so you can tell a positive relationship from an inverted one, which matters when your leakage model has the wrong sign.

\`\`\`c
float pearson(const float *x, const float *y, int n) {
    float mx = 0, my = 0;
    for (int i = 0; i < n; i++) { mx += x[i]; my += y[i]; }
    mx /= n; my /= n;
    float num = 0, dx = 0, dy = 0;
    for (int i = 0; i < n; i++) {
        float a = x[i] - mx, b = y[i] - my;
        num += a * b; dx += a * a; dy += b * b;
    }
    if (dx == 0 || dy == 0) return 0;
    return num / sqrtf(dx * dy);
}
\`\`\`

## What the number means

With N traces, pure noise gives correlations that wander around \`1/sqrt(N)\`. At 1000 traces that is about 0.032. Anything meaningfully above that is signal. This is why you look at the *shape* of the 256-guess histogram rather than the absolute value: the correct key sits as an outlier, typically 5 to 20 times the noise floor.

## The trap

Correlation is linear. If the real leakage is a quadratic function of your guess, Pearson will miss it. That is why leakage models matter, and why a bad model produces a flat histogram even when the data is perfect.

## Exercise

Compute Pearson by hand for x = [1,2,3,4] and y = [2,4,6,8]. The answer is exactly 1. Then try y = [8,6,4,2] and confirm -1.
## Correlation in the presence of noise

Pearson on \`N\` samples has a noise floor near \`1/sqrt(N)\`, so the same 0.1 coefficient is meaningless at 100 samples and convincing at 10 000. Report the trace count with the coefficient, always: a correlation without a sample count is not a result. [[1]]

## Why the sign matters

A leakage model can be inverted, for example by a high-side shunt and an inverting amplifier, and a signed coefficient says immediately that the relationship is negative rather than absent. Taking absolute values everywhere hides that diagnostic, and a hidden sign error costs a week. [[2]]
`,
    },
    {
      id: "sig-05",
      sources: ["mangard-paa", "johnson-hsd"],
      title: "Noise, averaging, and why alignment is everything",
      minutes: 10,
      summary: "The square-root law that turns a hopeless measurement into a trivial one.",
      body: `Averaging N independent measurements of the same event reduces the noise standard deviation by the square root of N:

\`\`\`
sigma_avg = sigma / sqrt(N)
\`\`\`

In decibels that is \`10 log10(N)\` of SNR. Sixty-four averages buys 18 dB. A thousand buys 30 dB. This is the single most powerful tool in a measurement lab and it costs nothing but time.

## The condition nobody mentions

Averaging only works if the signal is **identical** in every capture. If your trigger drifts by even one sample, you are averaging shifted copies and the result is a blurred mess that looks like a real feature. This is why alignment comes before statistics:

1. Trigger on something deterministic, ideally a hardware pin.
2. Cross-correlate each trace against a reference to find the true offset.
3. Shift, then average.

## When averaging is wrong

If you are attacking a device that randomises its own timing, averaging destroys the very variation you need. In those cases you average *within* a fixed window and treat the rest as noise, or you move to a statistical attack that tolerates misalignment.

## Practical budget

A useful rule: you need enough traces that the noise floor \`1/sqrt(N)\` is at least ten times smaller than the effect you are trying to see. If the effect is a 2% correlation, you need roughly 2500 traces. That number is why side-channel work is measured in hours, not minutes.

## Exercise

You have 400 traces and a correlation peak of 0.09. The noise floor is 1/sqrt(400) = 0.05. Is the peak real? Marginal. How many more traces until the floor drops to 0.015? About 4400.
## The law, stated precisely

Averaging \`N\` independent captures reduces the noise standard deviation by \`sqrt(N)\`, which is \`10*log10(N)\` dB of SNR: 64 averages buys 18 dB, 1024 buys 30 dB. The relationship is exact for independent zero-mean noise, and it is why acquisition time dominates every side-channel budget. [[1]]

## Trigger jitter is what breaks it

If the capture start moves by one sample between traces, the average becomes your signal convolved with the jitter distribution: the feature both smears and shrinks. A hardware trigger removes the jitter a software trigger introduces, and alignment removes what is left. [[2]]
`,
    },
  ],
};