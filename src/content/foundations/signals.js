// Signals, sampling and statistics of measurement: the theory behind a trace.

export const SIGNALS = {
  id: "signals",
  title: "Signals & measurement",
  short: "Signals",
  accent: "mint",
  dek: "Time and frequency, sampling, filters, noise and correlation. How a waveform becomes a number you can trust.",
  why: "Every side-channel attack is a measurement problem first. If the capture aliases, the probe loads the circuit or the traces are not aligned, no amount of statistics will recover the key.",
  modules: [
    {
      id: "domain",
      title: "Two views of the same signal",
      dek: "Time domain, frequency domain, and the bridge between them.",
      lessons: [
        {
          id: "time-vs-frequency",
          title: "Time domain and frequency domain",
          minutes: 12,
          summary:
            "A signal is the same object seen two ways. Why a square wave is a stack of sines, and what bandwidth really means.",
          body: `## One signal, two descriptions

The time domain plots amplitude against time. The frequency domain plots how much of each sine frequency is present. Neither is more real; they are two bases for the same function.

A square wave is an infinite sum of odd harmonics:

\`\`\`
square(t) = (4/π) · [sin(ωt) + sin(3ωt)/3 + sin(5ωt)/5 + ...]
\`\`\`

That is why a scope with limited bandwidth shows a square wave with rounded corners and ringing: it kept the first few harmonics and dropped the rest.

## Bandwidth

A signal's bandwidth is the highest frequency it meaningfully contains. A 1 MHz clock with 1 ns edges has energy well past 300 MHz, because the edge is the fast part. Rule of thumb: bandwidth ≈ 0.35 / rise time. A 1 ns edge needs 350 MHz of scope bandwidth to look like itself.

For measurement this matters twice: too little bandwidth and you miss the event; too much and you capture noise you did not want.

## Why frequency domain helps

- **Separating sources.** A switching supply at 500 kHz, a CPU at 8 MHz and a USB frame at 1 kHz land in different places. A spectrum shows them apart; a time trace shows a mess.
- **Filters.** Design in the frequency domain, implement in the time domain.
- **Leakage.** Side-channel signals are often narrow-band around the clock; band-pass filtering around the clock harmonic improves SNR dramatically.

## Where this bites

Judging a fast edge on a slow scope. The edge looks smooth because the instrument removed the content, and then you "fix" a circuit that was never broken.`,
          essential: [
            "Time and frequency are two bases for the same signal.",
            "A square wave is odd harmonics; limited bandwidth rounds the corners.",
            "Bandwidth ≈ 0.35/rise time — pick the scope from the edge, not the clock.",
            "Filtering around a clock harmonic is the cheapest SNR win in trace capture.",
          ],
          skip: "Fourier transform derivations, harmonic phase relationships, and spectral leakage maths.",
          applies: ["scope-playground"],
        },
        {
          id: "sampling-quantization",
          title: "Sampling and quantisation",
          minutes: 14,
          summary:
            "Nyquist, sample rate, bits of resolution and the two errors a capture introduces before analysis begins.",
          body: `## Nyquist

To represent a signal you must sample at more than twice its highest frequency: \`fs > 2·fmax\`. At exactly twice you get two points per cycle, which is the mathematical minimum and a practical disaster.

Real captures use 5-10× oversampling, and for side-channel work often far more, because the leakage sits on the edge of a clock and you want the shape of that edge.

## Quantisation

An N-bit ADC divides the input range into \`2^N\` levels. The error is up to half a step, and its RMS is \`step/√12\`. That gives the ideal SNR:

\`\`\`
SNR(dB) ≈ 6.02·N + 1.76
12 bits → ~74 dB
8 bits  → ~50 dB
\`\`\`

So resolution, not just speed, decides whether a small leakage component survives.

## The other errors

- **Jitter**: sampling at slightly the wrong time. It adds noise proportional to the signal's slope, so it hurts fast edges most.
- **Aperture**: the sample is taken over a short window, which averages the signal.
- **Offset and gain error**: fixed calibration errors, easy to correct, easy to forget.
- **Missing codes / non-linearity**: real ADCs are not ideal; INL and DNL are in the datasheet.

## Capturing a power trace specifically

You want: high sample rate (tens of MS/s), 10-12 bits, a trigger aligned to the operation, and a clock shared with the target so every trace starts at the same phase. That last point is why a capture board provides the target clock — it removes the alignment problem before software has to fix it.

## Where this bites

Sampling a 10 MHz switching event at 10 MS/s. You get one sample per cycle, which is a slow wobble that looks like a real low-frequency signal. That is aliasing, and it is next.`,
          essential: [
            "fs > 2·fmax is the floor; use 5-10× in practice.",
            "SNR ≈ 6.02N + 1.76 dB, so bits matter as much as speed.",
            "Jitter hurts fast edges; trigger and shared clock remove alignment errors.",
            "A 12-bit capture at tens of MS/s with a shared clock is the side-channel default.",
          ],
          skip: "Anti-alias filter design, dither theory, and ADC architecture comparisons.",
          applies: ["power-trace-cpa", "scope-playground"],
        },
        {
          id: "aliasing",
          title: "Aliasing and anti-aliasing",
          minutes: 12,
          summary:
            "How a fast signal becomes a slow one, why it is irreversible, and the filter that prevents it.",
          body: `## The mechanism

Sample a sine at exactly its own frequency and every sample lands at the same phase: you record DC. Sample slightly slower and you record a slow sine. The high frequency has been folded down to a low one, and it is indistinguishable from a real low-frequency signal.

\`\`\`
apparent frequency = |f_signal - k·fs|   for the nearest integer k
fs = 10 MS/s, signal 9.9 MHz → appears at 100 kHz
\`\`\`

That fold is not a bug in the software; it happened in the sampler. No filter afterwards can undo it, because the information was destroyed.

## Anti-aliasing

The only fix is a low-pass filter before the sampler, cutting everything above \`fs/2\`. Real converters have one, but it is often gentle; the datasheet's "bandwidth" is not the same as an anti-alias guarantee.

## Where it bites on a bench

- **Scope at 1 MS/s looking at a 10 MHz clock**: you see a slow beat, and you conclude the clock is unstable.
- **Logic analyser at 10 MS/s on SPI at 5 MHz**: you decode garbage, then blame the firmware.
- **Power trace sampled too slowly**: the leakage around the clock edge is folded into a lower band, where it is now mixed with real low-frequency content and much harder to separate.

## Recognising it

Two symptoms give it away: a frequency that changes smoothly when you change the sample rate (it should not), and a waveform that looks like a beat envelope. Change the timebase by a factor and watch whether the "signal" moves. Real signals do not.

## Where this bites

Trusting a logic analyser's decode without checking its sample rate against the bus clock. The decode is only as good as the capture, and the tool will happily show you plausible nonsense.`,
          essential: [
            "Aliasing folds frequencies above fs/2 down and destroys information irreversibly.",
            "The only cure is a low-pass filter before the sampler.",
            "Sample rate must clear the signal's fastest edge, not its clock frequency.",
            "If the apparent frequency moves when you change the timebase, you are aliasing.",
          ],
          skip: "Spectral folding mathematics, undersampling techniques and sigma-delta theory.",
          applies: ["spi-decode", "power-trace-cpa"],
        },
        {
          id: "convolution",
          title: "Convolution and impulse response",
          minutes: 13,
          summary:
            "Any linear system is its impulse response. Convolution is how a filter, a cable or a probe changes a signal.",
          body: `## The idea

Hit a linear system with an impulse and record the response. That response, convolved with any input, gives the output. A system is completely described by that one curve.

\`\`\`
y[n] = Σ x[k] · h[n-k]
\`\`\`

In words: each input sample produces a scaled, delayed copy of the impulse response, and the output is their sum.

## What it means physically

- A **cable** with 1 ns of dispersion smears every edge by convolving it with a short response.
- A **low-pass filter** convolved with a square wave rounds it: the output is the input with its high harmonics attenuated.
- A **probe** at the end of a long ground lead is a resonator; the ringing you see is the convolution of the edge with that resonance.

## Convolution in the frequency domain

Convolution in time is multiplication in frequency. That is the single most useful fact in signal processing:

\`\`\`
y = x * h        ⟺        Y(f) = X(f) · H(f)
\`\`\`

So a filter's effect is just a multiplication of spectra, and cascading two filters multiplies their responses. It is also why deconvolution (undoing a probe's response) is a division, and why it amplifies noise wherever \`H(f)\` is small.

::widget convolution::

## Where this bites

Convolving with the wrong alignment. A shifted impulse response shifts the output, and in trace analysis a one-sample misalignment across 10,000 traces destroys the average. This is why alignment is the first step of any trace processing pipeline.`,
          essential: [
            "A linear system is fully described by its impulse response; convolution applies it.",
            "Convolution in time equals multiplication in frequency.",
            "Cables, probes and filters all smear edges — the smear is convolution.",
            "Misalignment destroys averaging; align traces before convolving or averaging.",
          ],
          skip: "Z-transforms, IIR design methods and stability analysis of recursive filters.",
          applies: ["power-trace-cpa", "scope-playground"],
        },
        {
          id: "fourier-dft",
          title: "The DFT and FFT",
          minutes: 14,
          summary:
            "What the DFT computes, what the bins mean, and how to read a spectrum without misreading it.",
          body: `## What it computes

For N samples, the DFT gives N complex bins, each the correlation of the signal with a sine and cosine at that bin's frequency. Bin k corresponds to frequency \`k·fs/N\`.

\`\`\`python
import numpy as np
X = np.fft.rfft(x)                 # real input → N/2+1 bins
freqs = np.fft.rfftfreq(len(x), 1/fs)
mag = np.abs(X)                    # amplitude per bin
\`\`\`

The FFT is just a fast algorithm for the same transform. It requires a power-of-two length (or a good implementation); padding to a power of two changes the bin spacing but not the content.

## Reading a spectrum

- **Bin spacing** is \`fs/N\`: a longer capture gives finer frequency resolution. You cannot resolve two tones closer than one bin.
- **Amplitude** needs normalising by N (and by 2 for a one-sided spectrum) to mean volts.
- **Window leakage**: a tone that does not land exactly on a bin spreads across neighbours. Apply a Hann or Blackman window to reduce it, at the cost of resolution.

## What to look for in a capture

A clock shows as a spike at its frequency plus harmonics. A switching regulator shows as a low-frequency spike with sidebands. Leakage from a computation shows as modulation of the clock harmonics: sidebands around the clock that move with the data. Seeing those sidebands is the first hint that a device leaks in a way you can attack.

## Where this bites

Reading a raw FFT magnitude and calling it dB. It is linear amplitude; 20·log10 is the conversion, and a spectrum that looks "flat" in linear terms may be a 40 dB slope.`,
          essential: [
            "Bin k is frequency k·fs/N; resolution is fs/N, so longer captures resolve closer tones.",
            "Normalise magnitude by N (and 2 for one-sided) before quoting volts.",
            "Leakage appears as sidebands around clock harmonics.",
            "FFT magnitude is linear; convert with 20·log10 before reading levels.",
          ],
          skip: "FFT algorithm internals, window function design, and phase unwrapping.",
          applies: ["power-trace-cpa"],
        },
        {
          id: "filters",
          title: "Filters: what they cost you",
          minutes: 13,
          summary:
            "Low, high, band and notch; order, cutoff and the phase distortion nobody mentions.",
          body: `## The four shapes

- **Low-pass**: keeps slow, removes fast. The default anti-alias and de-noise filter.
- **High-pass**: removes DC and drift, keeps edges. Used to see a transient on a large DC rail.
- **Band-pass**: keeps a range. Around a clock harmonic, this is the best SNR tool in trace capture.
- **Notch**: removes one frequency, typically mains hum at 50/60 Hz and its harmonics.

## Order and rolloff

Each pole adds 20 dB per decade of attenuation. A first-order RC is gentle and has a slow transition; an eighth-order filter is nearly a brick wall and rings. Between them is a design choice about how much signal you are willing to lose near the cutoff.

\`\`\`
first order:  fc = 1/(2πRC),  -3 dB at fc, -20 dB/decade beyond
\`\`\`

## Phase, and why a filter distorts a shape

Every filter delays different frequencies by different amounts. A square wave through a low-pass filter loses its high harmonics and their phases, so the edges round and the waveform overshoots or droops. For measuring timing, this matters more than amplitude: a filter can move an edge by nanoseconds, which is a large error when you are measuring a glitch offset.

Rule: filter for analysis, not for timing measurement. If you must filter, use a linear-phase (symmetric FIR) design so all frequencies are delayed equally.

## Digital filtering a captured trace

\`\`\`python
from scipy.signal import butter, sosfiltfilt
sos = butter(4, [0.05, 0.35], btype="band", output="sos")
clean = sosfiltfilt(sos, traces, axis=1)   # zero-phase, both directions
\`\`\`

\`filtfilt\` runs the filter forwards and backwards, cancelling the phase shift. It is the standard trick and it is not cheating: the amplitude response is squared, which sharpens the rolloff.

## Where this bites

Filtering away the very thing you are looking for. A glitch is a fast transient; a 1 MHz low-pass removes it entirely and leaves a clean, reassuring, useless trace.`,
          essential: [
            "Low, high, band, notch; each pole is 20 dB/decade.",
            "Filters shift edges in time — do not filter when measuring timing.",
            "Band-pass around a clock harmonic is the standard trace-cleaning move.",
            "sosfiltfilt gives zero phase; amplitude response is squared.",
          ],
          skip: "Filter synthesis (Chebyshev, elliptic), bilinear transforms and stability proofs.",
          applies: ["power-trace-cpa", "glitch-window"],
        },
        {
          id: "correlation",
          title: "Correlation and alignment",
          minutes: 15,
          summary:
            "Cross-correlation as a sliding dot product, why alignment is everything, and how the CPA peak is found.",
          body: `## The definition

Pearson correlation between two series is their covariance normalised by both standard deviations. It is a number in [-1, 1] and it measures linear association only.

\`\`\`python
r = np.corrcoef(model, sample)[0, 1]
\`\`\`

Cross-correlation slides one series against the other and computes the correlation at each lag. The lag with the maximum tells you the delay between them. That is how you align traces: pick one as a reference, cross-correlate each other trace against it, shift by the peak lag.

## Why alignment dominates

Leakage is a small signal at a precise instant relative to the operation. If trace 1 has its leak at sample 400 and trace 2 at sample 402, averaging them halves the peak and spreads it. With random jitter across thousands of traces, the average is a flat line.

Fixes, cheapest first:

1. **Shared clock**: have the capture device clock the target, so every trace starts at the same phase. This is why capture hardware provides the clock.
2. **Trigger on a stable event**: a GPIO toggle at the start of the operation, not a serial byte that may arrive late.
3. **Post-hoc alignment**: cross-correlate against a reference and shift. Works, costs CPU.

## Reading a correlation result

A CPA result is one correlation per key guess per sample. The correct key produces a peak at the sample where the leak occurs; wrong keys produce values near zero with a spread you can measure. That spread, not the peak height, is your threshold.

## Where this bites

Correlating with a model that does not match the implementation. If the target computes a different S-box output, or leaks on the register write rather than the lookup, the correlation is zero and you conclude "no leakage" instead of "wrong model".`,
          essential: [
            "Correlation is a normalised dot product in [-1,1]; cross-correlation finds the lag.",
            "Misalignment destroys leakage peaks — shared clock first, post-hoc alignment second.",
            "A CPA result is a correlation per guess per sample; threshold from wrong-key spread.",
            "A zero result often means the model is wrong, not that the device is quiet.",
          ],
          skip: "Spearman/Kendall variants, statistical significance derivations, and mutual-information attacks.",
          applies: ["power-trace-cpa"],
        },
        {
          id: "noise-averaging",
          title: "Noise, SNR and averaging",
          minutes: 13,
          summary:
            "Where noise comes from, how averaging helps by √N, and why it stops helping.",
          body: `## The sources

- **Thermal**: \`4kTR\`, unavoidable, white.
- **Shot**: quantised charge, matters at low current.
- **Flicker (1/f)**: dominates at low frequency, which is exactly where slow measurement lives.
- **Quantisation**: the ADC's own step size.
- **Interference**: switching supplies, mains, other clocks. Not random, and averaging helps only if it is uncorrelated with your trigger.

## SNR

Signal-to-noise ratio is signal power over noise power. Averaging N uncorrelated measurements reduces noise by \`√N\`, so SNR improves by \`10·log10(N)\` dB. A thousand averages buys 30 dB.

\`\`\`
needed N ≈ (signal amplitude / target noise)²
\`\`\`

## Why averaging stops working

It assumes the noise is random and the signal is repeatable. It fails when:

- the signal jitters (see alignment),
- the noise is periodic and phase-locked to your trigger (mains hum, a supply ripple) — it averages to itself, not to zero,
- the device's behaviour changes between runs (temperature, a counter, an ASLR'd address).

## Practical recipe

1. Trigger on a hardware event, share the clock.
2. Align, then average for a clean reference.
3. For attacks, do not average: keep the per-trace variation, because that is the information. Average first only to find *where* the leak is, then correlate the raw traces.

That distinction is the one people get backwards: averaging is for locating leakage, correlation is for exploiting it. Averaging before correlating throws away the data dependence you are looking for.

## Where this bites

Averaging a signal that is already the sum of a fixed pattern and a data-dependent leak. The fixed part grows, the leak stays constant in amplitude, and the result looks cleaner and tells you less.`,
          essential: [
            "Thermal, flicker and interference dominate; averaging only removes uncorrelated noise.",
            "SNR improves 10·log10(N) dB with N averages; noise falls by √N.",
            "Periodic noise locked to the trigger never averages away.",
            "Average to find the leak; correlate the raw traces to exploit it.",
          ],
          skip: "Noise figure cascades, 1/f modelling and lock-in amplifier theory.",
          applies: ["power-trace-cpa", "scope-playground"],
        },
      ],
    },
  ],
};