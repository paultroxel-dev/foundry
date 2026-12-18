// Mathematics for hardware security. Every lesson says what the subject is,
// then draws a hard line around the part a hardware person actually needs.

import { CALCULUS_LESSONS } from "./calculus";

export const MATH = {
  id: "math",
  title: "Mathematics",
  short: "Math",
  accent: "violet",
  dek: "Numbers, functions, calculus, linear algebra and statistics: the parts that show up in a trace, a key or a crash.",
  why: "Side-channel work is statistics with a soldering iron, crypto is modular arithmetic, and every filter is calculus. You do not need a degree, but you do need to read a correlation number without flinching.",
  modules: [
    {
      id: "numbers",
      title: "Numbers and structure",
      dek: "How machines represent values, and the algebra underneath.",
      lessons: [
        {
          id: "bases-and-twos-complement",
          title: "Bases, hex and two's complement",
          minutes: 14,
          summary:
            "Binary, hex and decimal, and why a signed 8-bit value of 0xFF means -1. The arithmetic that decides whether a length check is a bug.",
          body: `## Why hex exists

Binary is unreadable at scale, so we group it four bits at a time. Each group of four is one hex digit: \`0000\` is 0, \`1111\` is F. That is the entire reason hex exists, and it is why a byte is always exactly two hex characters. A firmware image, a memory dump, a register value and a bus capture all print in hex for the same reason: one character, one nibble, no mental arithmetic.

## Signed integers

A fixed-width machine has no minus sign. Two's complement encodes negatives so that addition works unchanged: to negate a value, invert every bit and add one. In 8 bits:

\`\`\`
 0x05 = 0000 0101 = +5
~0x05 = 1111 1010
   +1 = 1111 1011 = -5
\`\`\`

The top bit is the sign. That gives 8-bit signed integers the range -128 to +127, not -127 to +127, because zero only gets one encoding. This asymmetry is a real bug class: \`-(-128)\` overflows, and \`abs(INT_MIN)\` is still negative.

## Where this bites

- **Comparisons.** \`if (len < 0)\` on an unsigned \`size_t\` is always false. The compiler may warn; many do not.
- **Sign extension.** Moving a negative \`int8_t\` into a 32-bit register without sign extension turns -1 into 255.
- **Length arithmetic.** \`len - header\` where \`len < header\` wraps to a huge unsigned number, and the \`memcpy\` that follows is your exploit.
- **Addresses.** A pointer printed as \`0xfffff400\` is a peripheral register block on ARM, not a negative number, but it is the same bits.

## The one habit

Convert the value to bits before you reason about it, and write down the width. Nine tenths of integer bugs are someone assuming a width or a signedness that the type did not have.`,
          essential: [
            "Hex is four bits per digit; a byte is always two hex characters.",
            "Two's complement: invert and add one. Top bit is the sign.",
            "Unsigned subtraction underflow wraps to a huge number, and that is the classic length-check bypass.",
            "Always state the width and signedness of a value before comparing it.",
          ],
          skip: "Base conversion by hand beyond bytes and words, and arbitrary-precision arithmetic. Tools do it; you only need to read the output.",
          applies: ["stack-smash", "heap-spray"],
        },
        {
          id: "algebra-logarithms",
          title: "Algebra, exponents and logarithms",
          minutes: 12,
          summary:
            "Rearranging formulas, decibels, and why a 6 dB gain is double. The algebra you actually use at a bench.",
          body: `## Rearranging, not solving

Almost every formula you meet is linear in the thing you want. Ohm's law is \`V = IR\`; the divider is \`Vout = Vin · R2/(R1+R2)\`; a capacitor is \`I = C · dV/dt\`. Rearranging these is the whole skill. If you can isolate a variable in three lines you can size a divider, pick a decoupling cap, or work out what the scope should show.

## Exponents

Powers multiply by adding exponents, which is the only fact you need:

\`\`\`
2^10 = 1024 ≈ 10^3
2^20 ≈ 10^6   (one mebibyte, one million)
2^32 ≈ 4.3 × 10^9
\`\`\`

That approximation is why a 32-bit address space is "4 gig" and why a 20-bit counter overflows after about a million counts.

## Logarithms and decibels

A logarithm answers "what power do I raise the base to". Base 10 for orders of magnitude, base 2 for bits and octaves. Decibels are logs with a factor:

\`\`\`
dB = 20 · log10(V2/V1)   for amplitude
dB = 10 · log10(P2/P1)   for power
+6 dB ≈ 2× amplitude     +3 dB ≈ 2× power
\`\`\`

So a signal that is 1000× smaller than another is -60 dB, and a probe with 10× attenuation is -20 dB. When a datasheet says a leakage component sits at -80 dB relative to the carrier, it is telling you the signal is 10,000 times smaller and you need averaging.

## Where this bites

Confusing amplitude and power decibels doubles the error, which is exactly the mistake that makes someone expect 3 dB of improvement and measure 6. Write the formula down before converting.`,
          essential: [
            "Rearranging a linear formula is the actual skill; memorising forms is not.",
            "2^10 ≈ 10^3 and 2^20 ≈ 10^6 are enough for mental sizing.",
            "Decibels: 20·log for amplitude, 10·log for power. +6 dB is double the amplitude.",
            "A tiny leakage signal is a very negative dB number; that is why averaging exists.",
          ],
          skip: "Logarithm identities, series expansions of log, and change-of-base proofs.",
          applies: ["scope-playground"],
        },
        {
          id: "boolean-sets-logic",
          title: "Boolean algebra, sets and proof",
          minutes: 13,
          summary:
            "The algebra of true and false, why De Morgan's laws matter to bitmasks, and how to prove a claim instead of testing it.",
          body: `## Boolean algebra is bit algebra

AND, OR, NOT and XOR are the same operations whether you apply them to a truth value or to each bit of a register. That is why a peripheral register write is a boolean expression:

\`\`\`c
CTRL |=  (1 << 3);    // set the enable bit, leave the rest
CTRL &= ~(1 << 3);    // clear it
CTRL ^=  (1 << 3);    // toggle it
\`\`\`

## The identities worth knowing

\`\`\`
A AND 0 = 0        A OR 1 = 1
A AND 1 = A        A OR 0 = A
A AND A = A        A XOR A = 0
A AND (B OR C) = (A AND B) OR (A AND C)
NOT(A AND B) = NOT A OR NOT B      (De Morgan)
NOT(A OR B)  = NOT A AND NOT B     (De Morgan)
\`\`\`

De Morgan is the one you will use daily: "not both" is "either not", and that is how you turn a negative mask into a positive one. \`~MASK\` is De Morgan applied to every bit at once.

## Sets

Sets model the things security people care about: the set of inputs a parser accepts, the set of reachable states in a protocol, the set of keys that produce a given trace. Union and intersection are OR and AND. "Is this input in the accepted set" is the question every parser bug answers wrongly.

## Proof, not testing

Testing shows a claim holds for the cases you tried. Proof shows it holds for all of them. You will not prove much, but you should be able to read one style: assume the negation, derive a contradiction. That is how you convince yourself a length check is actually complete rather than complete for the inputs you happened to send.

## Where this bites

Operator precedence. In C, \`&\` binds looser than \`==\`, so \`if (x & MASK == 0)\` compares \`MASK == 0\` first. Parenthesise every mask.`,
          essential: [
            "Boolean identities apply bitwise: set, clear and toggle with |=, &=~ and ^=.",
            "De Morgan turns a negative condition into a positive one; use it to simplify masks.",
            "Sets are OR/AND: 'accepted inputs' is a set, and every parser bug is a wrong membership test.",
            "Parenthesise masks in C: & and | bind looser than comparison.",
          ],
          skip: "Truth-table minimisation beyond K-maps, and formal proof systems. Reading a proof is enough.",
          applies: ["gate-bench"],
        },
        {
          id: "trig-complex",
          title: "Trigonometry and complex numbers",
          minutes: 14,
          summary:
            "Sine, phase and the complex plane: the language of impedance, phasors and the DFT.",
          body: `## The circle is the point

A sine wave is a rotating point seen from the side. That single sentence is why complex numbers appear everywhere in electronics: a complex number stores an amplitude and a phase together, and multiplying them rotates and scales.

\`\`\`
e^(jθ) = cos θ + j sin θ
|z| = √(a² + b²)      angle = atan2(b, a)
\`\`\`

## Impedance

With complex numbers, a resistor, capacitor and inductor all behave the same way: a ratio of voltage to current.

\`\`\`
Z_R = R
Z_C = 1 / (jωC)      → magnitude 1/(ωC), phase -90°
Z_L = jωL            → magnitude ωL,   phase +90°
\`\`\`

Now series and parallel rules work exactly as they do for resistors, and a divider formula works for any network. A capacitor "passes high frequencies" is not a rule to memorise: its impedance falls as ω rises, so the divider hands more of the signal to the next stage.

## Phase, and why you care

Phase is a delay expressed as an angle. Two signals 90° apart are a quarter cycle apart. A low-pass filter delays high frequencies more than low ones, which smears a square wave into a rounded one. When you probe a clock and it looks like a sine, you are seeing bandwidth and phase, not a different signal.

## In side-channel work

Traces are sampled waveforms, and the analysis is done in the frequency domain as often as not: a decoupling network, a switching supply and a CPU all add at different frequencies, and separating them is filtering. The DFT is a projection onto sines and cosines, which is exactly what complex arithmetic is built for.

## Where this bites

Radians, not degrees. \`ω = 2πf\`, and every formula assumes radians. Mixing them is the most common arithmetic error in filter design.`,
          essential: [
            "A sine is a rotating point; complex numbers store amplitude and phase together.",
            "Z_C = 1/(jωC), Z_L = jωL. Series and parallel rules then work unchanged.",
            "Phase is delay as an angle; a filter's phase response distorts a square wave.",
            "Use radians: ω = 2πf.",
          ],
          skip: "Trig identities, Fourier series convergence proofs, and conformal mapping.",
          applies: ["scope-playground"],
        },
        {
          id: "calculus-differential",
          title: "Derivatives and rates of change",
          minutes: 13,
          summary:
            "Slope as sensitivity. Capacitor current, glitch edges and why a derivative turns a square wave into a spike.",
          body: `## A derivative is a sensitivity

\`dy/dx\` answers: if I nudge the input, how much does the output move? That is the question behind every tolerance, every gain and every attack. A system where a tiny input nudge produces a large output change is either a sensor or a vulnerability.

## The three rules you need

\`\`\`
d/dx (xⁿ) = n·xⁿ⁻¹
d/dx (eˣ) = eˣ
d/dx (sin x) = cos x        d/dx (cos x) = -sin x
chain rule: d/dx f(g(x)) = f'(g(x))·g'(x)
\`\`\`

That is enough to differentiate the handful of expressions that appear in electronics.

## Capacitors and inductors

The defining equations are derivatives:

\`\`\`
I = C · dV/dt          V = L · dI/dt
\`\`\`

Read them as statements about edges. A capacitor's current is proportional to how fast its voltage changes, so a fast edge pushes a big current through it, and a steady voltage pushes none. An inductor resists changes in current, so interrupting current instantly produces a large voltage: \`V = L·dI/dt\` with \`dI/dt\` enormous is your relay coil spike.

This is why a scope probe on a ground lead shows spikes when a nearby wire switches: the derivative of the edge is what couples.

## Maxima and minima

Setting a derivative to zero finds peaks. In practice you use it to see that a filter's response peaks at resonance, that a power transfer is maximised at matched impedance, and that a correlation curve has a maximum where the alignment is right. Reading a graph's slope is the same skill without the symbols.

## On the bench with the kit you own

A raw dV/dt reading is one cursor operation. The Analog Discovery Studio's scope has a derivative math channel: put channel 1 across a 100 µF capacitor being charged through a 10 kΩ resistor from the KD3005D and the math channel shows the exponential decay of current — because \`I = C·dV/dt\`, the derivative trace literally is the capacitor current. One capture connects the symbol to the bench in a way a page of algebra cannot.

The MOSFET pulse adds the power-electronics flavour: when you drive an inductive load, the drain sees \`L·dI/dt\` on every edge, and the scope shows you exactly how steep that edge is in volts per division. Read the edge time off the screen, divide, and you have a number for \`dI/dt\` you measured rather than assumed — the first step of any switching-loss or spike calculation.

## Where this bites

Units. \`dV/dt\` in volts per second with C in farads gives amps; if you use volts per microsecond you are off by 10^6.`,
          essential: [
            "A derivative is sensitivity: how much output moves per unit of input.",
            "I = C·dV/dt and V = L·dI/dt: fast edges mean big currents and big spikes.",
            "Peaks are where the derivative is zero; resonance and alignment both show up that way.",
            "Carry the units or you will be off by powers of a million.",
          ],
          skip: "Limits from first principles, epsilon-delta proofs, and differentiation of anything you cannot see in a datasheet.",
          applies: ["scope-playground", "glitch-window"],
        },
        {
          id: "calculus-integral",
          title: "Integrals, averages and energy",
          minutes: 12,
          summary:
            "Accumulation as area. Charge from current, energy in a capacitor, and why averaging reduces noise by √N.",
          body: `## An integral is an accumulation

If a derivative asks how fast, an integral asks how much in total. Area under a curve. Current integrated over time is charge; power integrated over time is energy.

\`\`\`
Q = ∫ I dt          E = ∫ P dt
E_cap = ½CV²        E_ind = ½LI²
\`\`\`

Those two energy formulas explain a lot of hardware behaviour: energy in a capacitor grows with the square of voltage, so a 10% voltage rise is a 21% energy rise, and a decoupling cap that must supply a current spike holds \`½CV²\` of it.

## Averages and RMS

The mean of a signal is its DC level. The RMS value is the equivalent DC that would dissipate the same power, which is why RMS is what a meter reports for an AC waveform. For a sine, RMS is peak/√2, about 0.707 of peak. For a square wave, RMS equals the amplitude.

## Averaging and noise

Uncorrelated noise adds in quadrature, so averaging N measurements reduces noise by \`√N\`: 100 averages buys 10× better SNR, 10,000 buys 100×. That is the entire justification for capturing thousands of power traces. Signal adds linearly, noise adds in quadrature, so the ratio improves as the square root of the count.

## On the bench with the kit you own

RMS is measurable, not just quotable. Feed a sine from the Studio's Wavegen into a 100 Ω resistor, measure the resistor's DC-equivalent heating two ways: the scope's automated RMS readout, and peak-to-peak divided by 2√2. They agree, and the fact that they do is the definition of RMS working. Then switch the waveform to a square and watch RMS equal the amplitude — the number changed because the shape changed, not the meter.

Inrush is the integral in one power-up. Enable the KD3005D into a board with bulk capacitance with the current limit generously high and the supply's readout in view: the current spike you see before the rail settles is the reservoir caps charging — charge as the integral of current, spent in milliseconds. When you later do a deliberate power-on/OCP characterisation of this supply, this is the quantity you are wrangling.

## Where this bites

Averaging a signal that is not time-aligned smears it. You must align traces before averaging, which is why triggering and resynchronisation matter so much in trace capture.`,
          essential: [
            "Integrals accumulate: charge from current, energy from power.",
            "E = ½CV²: energy scales with voltage squared, so rail stability matters.",
            "RMS is the power-equivalent DC value; sine RMS is peak/√2.",
            "Averaging N traces improves SNR by √N — the reason for long captures.",
          ],
          skip: "Integration techniques (substitution, parts) and series convergence tests.",
          applies: ["power-trace-cpa"],
        },
        ...CALCULUS_LESSONS,
        {
          id: "linear-algebra",
          title: "Vectors and matrices",
          minutes: 14,
          summary:
            "Dot products, matrix multiplication and least squares: how a thousand traces become one number.",
          body: `## Vectors are lists with geometry

A trace of 5,000 samples is a vector in 5,000 dimensions. That is not a metaphor: the dot product, the norm and the projection all work, and they are what the analysis actually computes.

\`\`\`
dot(a,b) = Σ aᵢbᵢ          |a| = √(dot(a,a))
projection of a on b = dot(a,b)/|b|² · b
cos θ = dot(a,b) / (|a||b|)
\`\`\`

A correlation coefficient is a normalised dot product. When you read a CPA peak of 0.42, you are reading the cosine of the angle between your hypothetical leakage model and the measured trace.

## Matrices as machines

A matrix is a linear map: it takes a vector and produces another. Multiplying two matrices composes two maps. In practice you use matrices to solve systems of equations, to change basis, and to express a filter as a convolution.

\`\`\`python
import numpy as np
A = np.array([[2, 1], [1, 3]])
b = np.array([5, 10])
x = np.linalg.solve(A, b)      # one line, exact
\`\`\`

## Least squares

Real measurements are inconsistent, so you cannot solve \`Ax = b\` exactly. Least squares finds the x that minimises the squared error, and it is the workhorse of calibration, curve fitting and leakage modelling. If you fit "trace amplitude against Hamming weight" you are doing least squares.

## Eigenvalues, briefly

An eigenvector is a direction a matrix only stretches, not rotates. For security work the useful consequence is principal component analysis: find the few directions where traces actually vary, discard the rest, and the noise floor drops. You do not need to compute one by hand.

## Where this bites

Row versus column orientation and the transpose. Most linear algebra bugs in analysis code are a transposed matrix that still runs.`,
          essential: [
            "A trace is a vector; a correlation is a normalised dot product.",
            "Matrices are linear maps; multiplying composes them.",
            "Least squares fits a model to noisy data — calibration and leakage models both use it.",
            "PCA keeps the directions that vary most; it is the standard way to clean traces.",
          ],
          skip: "Determinants by hand, eigen-decomposition by hand, and abstract vector spaces.",
          applies: ["power-trace-cpa"],
        },
        {
          id: "probability",
          title: "Probability and distributions",
          minutes: 15,
          summary:
            "Sample spaces, independence, expectation and the distributions that decide how many traces you need.",
          body: `## The vocabulary

A sample space is the set of possible outcomes. A random variable maps outcomes to numbers. Expectation is the long-run average; variance is how far it spreads. Independence means one outcome tells you nothing about another.

\`\`\`
E[X] = Σ x·P(x)
Var(X) = E[X²] - E[X]²
\`\`\`

Variance is the number that matters in measurement: it is the noise power, and the standard deviation is its square root, in the same units as the signal.

## The distributions worth knowing

- **Uniform**: every value equally likely. A random nonce, an uninitialised register, a key byte before you know anything.
- **Binomial**: number of successes in N independent trials. Guessing a bit correctly N times.
- **Normal**: sums of many small effects. Noise, almost always.
- **Poisson**: counts of rare events. Bit flips under fault injection, packet arrivals.

## Conditional probability and Bayes

\`P(A|B)\` is the probability of A given that B happened. Bayes' rule inverts it, and that inversion is what "the trace suggests this key byte" means: you start with a flat prior over 256 keys and update it with evidence. An attack that narrows 256 candidates to 3 has done exactly a Bayesian update, whether or not the code says so.

## Where the counts come from

Correlation attacks succeed when the correlation from the correct key exceeds the noise. With N traces the standard error of a correlation falls as \`1/√N\`, so you need roughly \`(noise/signal)²\` traces. That is why one lab needs 200 traces and another needs 20,000, and why aligning and averaging first is worth more than a bigger capture.

::widget bayes::

## Where this bites

Confusing "the peak is highest" with "the peak is significant". With 256 candidates, one will always be highest. You need to know how large a peak noise alone produces before you believe it.`,
          essential: [
            "Expectation is the average, variance is the noise power, standard deviation is in signal units.",
            "Normal for noise, uniform for unknown keys, binomial for repeated guesses.",
            "A correlation attack is a Bayesian update over 256 candidates.",
            "Traces needed scale with (noise/signal)²; the correct key must beat what noise can produce.",
          ],
          skip: "Measure theory, moment generating functions, and derivations of the distributions.",
          applies: ["power-trace-cpa", "glitch-window"],
        },
        {
          id: "statistics-inference",
          title: "Estimation, correlation and testing",
          minutes: 16,
          summary:
            "Sampling, confidence, correlation versus causation, and how to tell a real CPA peak from noise.",
          body: `## Estimating from a sample

You measure 500 traces and compute a mean. That mean is an estimate, with its own uncertainty: \`σ/√N\`. A confidence interval is the estimate plus or minus a multiple of that. Nothing about it is optional — every number you report from a measurement is an estimate, and a number without an uncertainty is a claim you cannot defend.

## Correlation

Pearson correlation measures linear association between two series:

\`\`\`
r = cov(X,Y) / (σx · σy)      -1 ≤ r ≤ 1
\`\`\`

In CPA you correlate a hypothetical leakage value per trace (a model) against the measured sample value per trace (data). The key guess whose model correlates best is the candidate. Crucially, correlation is not causation and not proof: two traces can correlate because both follow the clock.

## Distinguishing a peak from noise

With 256 key guesses you will always have a maximum. Two tools tell you whether it means anything:

- **The wrong-key distribution.** Correlations from wrong guesses cluster around zero with a spread you can measure. A correct key sits far outside that cluster.
- **Trace count behaviour.** A real peak grows with more traces and stabilises. A noise peak wanders.

That is what "the correct guess is an outlier, not a maximum" means in practice: it is an outlier in the distribution of wrong guesses.

## Design of experiments

Change one thing at a time, record what you changed, and keep the raw data. A capture you cannot reproduce is an anecdote. This is also the discipline that makes a fault-injection sweep interpretable: width, offset, and repeat count are three variables, and if you move all three you have learned nothing.

## Where this bites

Multiple comparisons. Test 256 hypotheses at p < 0.05 and expect about 13 false positives by chance. Correct for it, or use a threshold derived from the wrong-key spread.`,
          essential: [
            "Every measured number is an estimate with uncertainty σ/√N.",
            "CPA correlates a model against data; the key is the guess whose correlation wins.",
            "Believe a peak when it is an outlier against wrong guesses and grows with trace count.",
            "256 hypotheses means false positives; use a wrong-key threshold, not a gut feeling.",
          ],
          skip: "Derivations of estimators, maximum likelihood theory, and non-parametric tests.",
          applies: ["power-trace-cpa"],
        },
        {
          id: "modular-arithmetic",
          title: "Modular arithmetic and number theory",
          minutes: 15,
          summary:
            "Remainders, GCD, primes and the arithmetic behind RSA, AES key schedules and every padding bug.",
          body: `## Arithmetic on a clock

\`a mod n\` is the remainder after dividing by n. Everything in a fixed-width machine is modular arithmetic with n = 2^32 or 2^8, which is why integer overflow is not a quirk but the default.

\`\`\`
(a + b) mod n = ((a mod n) + (b mod n)) mod n
(a · b) mod n = ((a mod n) · (b mod n)) mod n
\`\`\`

Addition and multiplication survive reduction; division does not. That asymmetry is the whole of public-key cryptography.

## GCD and inverses

The greatest common divisor is computed by Euclid's algorithm: repeatedly replace the larger number with its remainder. Its extension also gives you the modular inverse, the \`x\` where \`a·x ≡ 1 mod n\`, which exists only when \`gcd(a,n) = 1\`.

\`\`\`python
from math import gcd
gcd(48, 18)          # 6
pow(17, -1, 3120)    # modular inverse, Python 3.8+
\`\`\`

## Primes and RSA in five lines

Two large primes p and q give n = p·q. Publish n and e; keep d where \`e·d ≡ 1 mod φ(n)\`. Encrypt \`c = m^e mod n\`, decrypt \`m = c^d mod n\`. Security rests on factoring n being hard while multiplication is easy.

## Where this bites in the field

- **Padding oracles** are modular arithmetic bugs: a decryption that leaks "the padding was wrong" leaks information about the plaintext.
- **Nonce reuse** in ECDSA or AES-CTR is a modular arithmetic catastrophe, not a key management one.
- **Fault attacks on RSA** use the fact that a single faulty signature with a valid one factors n by GCD, which is why a glitch that corrupts one computation can leak a private key.

## Where this bites in code

Modular exponentiation must be constant-time. \`pow()\` on a big number library is not, and its timing is the leak that Kocher's 1996 paper exploited.`,
          essential: [
            "Everything in a fixed-width machine is mod 2^n; overflow is the default, not an exception.",
            "Addition and multiplication reduce cleanly; division and inverses need gcd(a,n)=1.",
            "RSA is modular exponentiation; its security is the difficulty of factoring.",
            "Nonce reuse and padding errors are arithmetic failures, and they break real systems.",
          ],
          skip: "Primality proofs, Chinese remainder theorem by hand, and elliptic curve group law.",
          applies: ["power-trace-cpa"],
        },
        {
          id: "information-entropy",
          title: "Entropy and information",
          minutes: 12,
          summary:
            "How many bits a secret really has, and why a leakage of one bit per trace is enough.",
          body: `## Entropy is uncertainty

Entropy measures how many bits you need to describe an outcome. A uniform byte has 8 bits; a byte that is always 0x42 has 0.

\`\`\`
H(X) = -Σ P(x) · log2 P(x)
\`\`\`

Uniform over 256 values gives \`H = log2 256 = 8\` bits. Non-uniform distributions give less, and that is exactly why "it is random" is not a security argument: entropy is a property of the distribution, not of the intent.

## Guessing entropy

The practical measure is how many guesses an attacker needs on average. A password drawn from a 10,000-word list has about 13 bits of entropy, so 10,000 guesses — milliseconds. A 6-digit PIN has 20 bits, a million guesses — still fast offline.

## Leakage is a channel

Shannon's framing applies directly: a side channel is a noisy channel from secret to observable. If each trace gives you even a fraction of a bit about a key byte, enough traces give you the key. That is why "it only leaks a little" is not a defence, and why masking countermeasures are measured in bits of remaining leakage rather than "secure".

## Mutual information

\`I(X;Y)\` measures how much knowing Y tells you about X. Zero means independent. It is the cleanest way to describe a side channel: the leakage is the mutual information between the secret and the measurement, and every countermeasure's job is to reduce it.

## Where this bites

Counting characters as entropy. "Eight characters, mixed case" is not 48 bits unless the characters are actually independent and uniform, and in practice they are neither.`,
          essential: [
            "Entropy is bits of uncertainty: log2 of the number of equally likely options.",
            "Guessability matters more than length; a word list collapses a long password.",
            "A side channel is a noisy channel from secret to observable.",
            "Mutual information is the formal statement of 'how much does this leak'.",
          ],
          skip: "Channel capacity proofs, Huffman coding, and Kolmogorov complexity.",
          applies: ["power-trace-cpa"],
        },
      ],
    },
  ],
};