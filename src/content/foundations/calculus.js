// The three calculus lessons that finish the sequence: approximation, several
// variables at once, and the equations that describe anything that settles.
// Each one is written for a bench, not for an exam.

export const CALCULUS_LESSONS = [
  {
    id: "calculus-limits",
    title: "Limits, series and approximation",
    minutes: 14,
    summary:
      "Why every small-signal model is a lie you are allowed to tell, and how a Taylor series tells you the size of the lie.",
    body: `## A limit is a promise about small changes

The derivative you already use is defined as a limit: the slope as the interval shrinks to nothing. You rarely need the epsilon-delta machinery, but you do need the idea, because it is the licence behind every approximation on a datasheet. A limit says: for small enough changes, the error becomes negligible. It does not say negligible for all changes, and that boundary is where circuits stop behaving.

## Linearisation is a Taylor series stopped after one term

Any smooth function near a point can be written as:

\`\`\`
f(x + h) ≈ f(x) + f'(x)·h + f''(x)·h²/2 + …
\`\`\`

Keep the first two terms and you have the tangent line, which is what "small-signal model" means. A diode's exponential becomes a resistance; a transistor's square law becomes a transconductance. Keep the third term and you know the error: it scales with \`h²\`, so halving the swing cuts the distortion by four. That is why an amplifier is specified at a signal level, and why a probe with a 10x attenuator distorts less.

## The approximations worth having in your head

\`\`\`
(1 + x)ⁿ  ≈ 1 + nx          for small x
e^x       ≈ 1 + x
1/(1 + x) ≈ 1 - x
sin x     ≈ x,  cos x ≈ 1 - x²/2     (x in radians)
\`\`\`

The third one is the one you use most: two resistors in parallel, a probe loading a node, a divider under load. Each is a \`1/(1+x)\` and each is close enough to linear when x is small. The same line explains why a 1% resistor change gives about a 1% divider change, and why that stops being true once the load is comparable to the source.

## Convergence, and when to stop trusting the series

A series only means something where it converges. The geometric series \`1 + x + x² + …\` equals \`1/(1-x)\` only for \`|x| < 1\`. Past that it diverges, and any conclusion drawn from it is nonsense. In practice: an approximation is valid inside a stated range, and every datasheet number carries that range. A gain-bandwidth product quoted "typical" is a series truncated at one point in temperature, voltage and load.

## Where this bites

Using a small-signal model outside its range. An op-amp treated as ideal at 10 MHz, a transistor modelled as linear at full swing, a cable modelled as lumped past a tenth of a wavelength. The maths did not fail; it was applied where its limit did not hold.`,
    essential: [
      "A derivative is a limit, and that limit is what licenses every small-signal model.",
      "Taylor's first two terms are the tangent line; the third term tells you the size of the error.",
      "(1+x)ⁿ ≈ 1 + nx and 1/(1+x) ≈ 1 - x cover most bench approximations.",
      "Every approximation has a range. Outside it the model is not approximate, it is wrong.",
    ],
    skip: "Epsilon-delta proofs, convergence tests, and series solutions of equations. Reading a stated range is the skill.",
    applies: ["scope-playground", "thevenin-loading"],
  },
  {
    id: "calculus-differential-equations",
    title: "Differential equations: anything that settles",
    minutes: 15,
    summary:
      "First-order settling, second-order ringing, and the pole that decides whether a supply bounces or holds.",
    body: `## One equation describes most of the bench

Any system storing energy and losing it gives a first-order equation:

\`\`\`
RC · dV/dt + V = Vin          solution: V = Vin(1 - e^(-t/RC))
\`\`\`

The time constant \`τ = RC\` is where the curve reaches 63% of its final value, and \`5τ\` is where you stop measuring. Rise time for a single pole is about \`2.2τ\`, which is the number you use when a datasheet gives you a bandwidth instead: \`τ = 1/(2πf)\`, so rise time ≈ \`0.35/f\`. A 100 MHz probe therefore cannot show you a 1 ns edge honestly, and that is arithmetic, not opinion.

## Second order is where things ring

Add a second energy store and the equation gains a second derivative:

\`\`\`
s² + 2ζω₀s + ω₀² = 0
ζ < 1   underdamped, rings at ω₀√(1-ζ²)
ζ = 1   critically damped, fastest without overshoot
ζ > 1   overdamped, slow but monotonic
\`\`\`

A decoupling network, a PLL loop filter, a probe tip and a bench supply all have this shape. Overshoot on a rail is a \`ζ\` that came out below one, and the fix is almost always damping, not more capacitance: more C can lower \`ζ\` further.

## Poles are the whole story

A pole is a value of s where the system's response goes to infinity, and its position tells you the behaviour without solving anything: left half plane settles, right half plane grows without bound, imaginary axis oscillates forever. A control loop that oscillates has a pole that crossed the axis, usually because gain went up or a capacitor aged. When you read a stability plot, you are reading pole positions.

## Steady state, and why it is a separate question

Set all derivatives to zero and you get the DC operating point. That is the answer to "what voltage is this node at", and it is independent of how the circuit got there. Nearly every debugging session separates into two questions: where does it settle, and how does it get there. The first is algebra, the second is this equation.

## Where this bites

Forgetting the initial condition. \`V = Vin(1 - e^(-t/τ))\` assumes the capacitor started empty; a rail that was already at 1.8 V when you hot-plugged follows a different curve, and that is exactly the brown-out case that resets a device mid-write.`,
    essential: [
      "RC settling: 63% at τ, effectively done at 5τ, rise time ≈ 2.2τ ≈ 0.35/bandwidth.",
      "Second-order systems ring when ζ < 1; adding capacitance can make ringing worse.",
      "Pole position decides the behaviour: left settles, right diverges, axis oscillates.",
      "Initial conditions are part of the answer; a rail that was already charged behaves differently.",
    ],
    skip: "Laplace transform tables, partial fractions and solving by hand. Reading a pole plot is enough.",
    applies: ["rc-filter", "power-trace-cpa"],
  },
  {
    id: "calculus-multivariable",
    title: "Partial derivatives and optimisation",
    minutes: 14,
    summary:
      "When several knobs matter at once: gradients, tolerance stack-up, and how a glitch sweep finds its window.",
    body: `## A partial derivative holds everything else still

If a measurement depends on three things, \`V = f(width, offset, temperature)\`, the partial derivative \`∂V/∂width\` is the sensitivity to width with the other two fixed. That is the number that decides where to spend your effort: a knob with a large partial derivative is the one worth characterising, and the one whose tolerance you cannot ignore.

\`\`\`
total error ≈ |∂f/∂x|·Δx + |∂f/∂y|·Δy + |∂f/∂z|·Δz
\`\`\`

That sum is tolerance stack-up, and it is why a 1% resistor and a 1% reference can produce a 4% measurement error. The partials tell you which of the three to replace with a 0.1% part.

## The gradient points uphill

Stack the partials into a vector and you have the gradient: the direction of steepest increase. Optimisation is walking against it. Two things matter in practice:

- **Step size.** Too large and you oscillate around the minimum, too small and you never arrive. A glitch sweep with 10 ns steps on a 2 ns window samples noise, not physics.
- **Local minima.** A two-knob sweep can have a ridge that traps a naive search. Sweep one axis fully at a fixed value of the other, then the second axis at the best first value; that alternating search finds most real optima on a bench and costs a fraction of a full grid.

## Sensitivity is also the attack surface

Side-channel leakage is a function of many things, and the useful question is which one dominates. The partial derivative of leakage with respect to a key byte is the signal a CPA is trying to find; the partials with respect to supply voltage, temperature and clock phase are the noise you can hold still by controlling them. A good capture rig is an exercise in setting partial derivatives to zero.

## Lagrange, in one line

When a constraint couples two knobs (power budget, thermal limit, pin count), the best you can do is where the ratio of their partials equals the ratio of their costs. That is the whole of constrained optimisation for bench purposes: trade one unit of A for as much B as the constraint allows, until the exchange rate stops improving.

## Where this bites

Optimising a knob that does not matter while a correlated one drifts. If temperature moves with power, a sweep of one is a sweep of the other, and the fitted surface describes your bench, not the device.`,
    essential: [
      "A partial derivative is the sensitivity with the other knobs fixed; it decides what to characterise.",
      "Tolerance stack-up is a sum of |partial| × tolerance, which is why one part dominates the error.",
      "The gradient points uphill; alternating one-axis sweeps beats a full grid for most bench searches.",
      "Leakage is a function of many variables: control the ones you can, and model the one you want.",
    ],
    skip: "Jacobians, Lagrange multipliers in general form, and multivariable integration. The sensitivity idea is the usable part.",
    applies: ["glitch-window", "power-trace-cpa"],
  },
];