// Long-form entries for the areas that grew this year. Each section carries a
// `fig` key so the page renders a vector diagram of the mechanism beside the
// prose, not just a paragraph about it.
export const ENCYCLOPEDIA_DEEP = [
  {
    id: "power-delivery",
    title: "The Power Delivery Network",
    category: "Silicon",
    dek: "Between the regulator and the transistor there is a network of capacitors, traces and parasitics, and it decides whether a glitch reaches the core, whether a trace is clean, and why a decoupling argument is never just 'add a capacitor'.",
    read: 13,
    tags: ["decoupling", "pd n", "esr", "glitch", "power"],
    sections: [
      {
        h: "Three impedances in series, and one of them is a wire",
        fig: "capture",
        body: `Power arrives through a regulator with a control loop, travels along copper with resistance and inductance, and is stored in capacitors of several values. Each of those has an impedance that varies with frequency, and the network only works where the total stays low.

At DC the regulator wins: its loop holds the output to a setpoint. Above a few tens of kilohertz the loop cannot respond fast enough and the bulk capacitor supplies the transient. Above a few megahertz the bulk capacitor's own inductance dominates and the ceramic next to the pin takes over. Above a few tens of megahertz the package and the die's own capacitance are all that is left. This is why a board has three values of capacitor: each covers a decade the others cannot.

The number that matters for measurement is the impedance at the frequency of the event you care about. A glitch lasting 20 ns lives in the ceramic's band; a brownout lasting 5 ms lives in the bulk's.`,
      },
      {
        h: "ESR is not a flaw, it is a damping element",
        fig: "sample",
        body: `Equivalent series resistance is usually described as a defect, which misses the point: a network of ideal capacitors and ideal traces is an undamped resonant circuit, and it will ring at the frequency where the inductance and the capacitance meet.

That ringing is what you see on a scope as a supply that dips and then overshoots. Adding a controlled amount of ESR, or a deliberate RC snubber, flattens the resonance. Polymer capacitors are chosen for low ESR and then a resistor is added back on purpose; that is not a contradiction, it is tuning.

When you see a supply that is clean at DC and wild at 10 MHz, you are looking at a resonance, not at a bad regulator. Find the frequency, compute the impedance of each element at that frequency, and the culprit is the one that is largest.`,
      },
      {
        h: "What this means for a glitch",
        fig: "trigger",
        body: `A voltage glitch works by pulling the core's supply down for a very short window. The network fights back: the bulk capacitor holds the rail, the ceramic absorbs the first microsecond, and the regulator's loop tries to recover. The attack succeeds when the dip reaches the core's logic before the capacitance can refill it.

Two practical consequences. First, a target with heavy decoupling needs a stronger, faster pull-down or a longer, more precise window, which is why some devices are famously hard to glitch. Second, the same decoupling that makes glitching hard makes side-channel capture harder, because the current signal is filtered before it reaches your shunt. Both effects come from the same three impedances.

Reading a target's power network before you attack it is not optional: it tells you which window is worth sweeping.`,
      },
      {
        h: "How to measure it without a network analyser",
        fig: "scope",
        body: `Inject a fast current step and watch the rail. A MOSFET switching a resistor across the rail gives a step with a known amplitude and a rise time of a few nanoseconds; the scope trace of the rail's response shows the dip, the recovery and the ringing. The frequency of the ringing is the resonance, and its decay rate gives you the damping.

Repeat with the ceramic removed, then with the bulk removed, and the bands separate visibly. This is a twenty-minute experiment with two components and one transistor, and it explains more about a board than any datasheet.

Record the settings with the trace: probe attenuation, bandwidth limit, and the ground lead length. A power measurement with a 10 cm ground clip is a measurement of the clip.`,
      },
    ],
  },
  {
    id: "nfc-security",
    title: "NFC and Contactless Security",
    category: "Buses",
    dek: "Thirteen point five six megahertz, a few centimetres, and a credential that is either a serial number shouted in public or a mutual authentication you cannot replay. The difference is the whole security model.",
    read: 12,
    tags: ["nfc", "rfid", "mifare", "desfire", "access control"],
    sections: [
      {
        h: "The physics sets the threat model",
        fig: "bus",
        body: `A passive tag has no battery. The reader's field powers it, which means the tag only exists while a reader is talking to it, and the range is a few centimetres by design. This is why "someone could skim your card across the room" is not the risk people imagine: the reader has to be close enough to power the tag.

What is a real risk is the content of the exchange. A 125 kHz proximity badge or a MIFARE Classic card with a default key answers with an identifier and, in the Classic case, with data protected by a cipher that has been broken in public since 2008. A DESFire EV2 or a SEOS credential performs a mutual challenge-response, so a recording of one exchange is useless for the next.

So the question to ask of any credential is not "is it RFID" but "does it prove possession with a fresh challenge".`,
      },
      {
        h: "UID-only, and why it is a password on a coat",
        fig: "register",
        body: `A UID-only credential transmits a fixed serial number. It is a password that is broadcast, unchangeable, and often printed on the outside of the badge. Cloning one requires a reader, a blank tag of the same technology and about a minute.

The defence is not obscurity, and it is not a shielded wallet: it is a credential that cannot be replayed. Where the access system is UID-only, the upgrade is the control, and the wallet sleeve is a mitigation for a threat that is already mostly physical proximity.

For your own auditing, read your own badge. A Proxmark3 with \`hf search\` and \`hf 14a reader\` will tell you in a minute whether the card is a bare UID, a Classic card with keys, or a challenge-response credential.`,
      },
      {
        h: "Payment cards are a different design",
        fig: "verify",
        body: `A contactless bank card does not transmit the card number. It generates a per-transaction cryptogram from a key stored in a secure element, bound to a counter and to the terminal's data. The number a skimmer could capture is a token that is useless without a fresh cryptogram and the issuer's approval.

That does not make contactless payment risk-free, but it moves the risk from the radio link to the issuer's fraud model, which is where the industry put it deliberately. The controls that matter are the ones you own: transaction notifications, a low contactless limit, and a phone wallet that requires authentication before it authorises anything.

A shielded wallet is defence in depth here, not the primary control. Say so when you recommend one.`,
      },
      {
        h: "The phone in the middle",
        fig: "probe",
        body: `A modern phone is a reader, a tag and a payment terminal. Background tag reading means a tag can make the phone open a URL, and that is the attack surface worth closing: a tag is an input device, and inputs are how you get exploited.

Turn background tag scanning to notification-only, decline unknown URLs, and keep the screen locked so a payment cannot be authorised. NFC left on is not the risk; an unlocked phone that acts on an unknown tag is.

For testing, use your own tags and your own reader, on hardware you own, with the same rules as any other bench work: document the setup, hash the dumps, and do not touch a credential that is not yours.`,
      },
    ],
  },
  {
    id: "account-takeover",
    title: "Account Takeover and the Recovery Path",
    category: "Defence",
    dek: "Almost no one is broken into by password guessing. They are broken into through the recovery flow, the support desk, or a session token that outlived its password.",
    read: 11,
    tags: ["accounts", "2fa", "sim swap", "recovery", "phishing"],
    sections: [
      {
        h: "The weakest link is the reset",
        fig: "verify",
        body: `An attacker who wants your account does not need your password if they can convince the provider that they are you. That is what a SIM swap is: the carrier ports your number, and every SMS code and SMS-based reset now arrives at the attacker's phone.

The defence has three parts, and the first is the one people skip. Remove SMS as a recovery channel, or at least add a carrier port-out PIN and a port freeze. Then make the recovery email an address you actually monitor and never publish. Then put a hardware key on the account so the password alone is not enough.

The order matters because a strong factor on a weak recovery path is a locked door with an open window beside it.`,
      },
      {
        h: "Phishing does not care how long your password is",
        fig: "probe",
        body: `A real-time proxy can relay a password and a one-time code to the real site within seconds. The only factor that resists this is one that checks the origin before it signs: a FIDO2 key or a passkey. The authenticator sees the domain, and it refuses to answer for a lookalike.

That is why the industry calls these credentials phishing-resistant rather than "strong 2FA". TOTP is strong against interception and weak against proxying. SMS is weak against both. A hardware key is strong against both.

The practical move: register two keys, one carried and one stored elsewhere, and use passkeys where the platform offers them. Then remove SMS from the recovery list, which is the step that makes the rest hold.`,
      },
      {
        h: "Sessions outlive passwords",
        fig: "capture",
        body: `A stolen session cookie is a logged-in browser without a password. Changing the password often does not invalidate existing sessions, which is why "I changed my password and they still had access" is a common and true statement.

Two controls: a "sign out of all devices" action that actually revokes server-side sessions, and a short idle timeout on anything sensitive. Both are the provider's responsibility, and both are worth checking before you trust a service with anything important.

On your side, keep the number of long-lived sessions small, review the device list quarterly, and treat a browser extension with cookie access as equivalent to a password.`,
      },
      {
        h: "What to do in the first hour",
        fig: "clock",
        body: `Reset the password from a known-good device, revoke all sessions, remove SMS from recovery, check forwarding rules and app passwords (a classic persistence trick), then review OAuth grants. In that order, because each step closes the door the previous one left open.

Then write down what happened, with times. If money moved, contact the provider and the bank with the timeline; if data was exposed, the timeline is what makes the report credible.

The bench habit applies here too: a written record, dated, with the evidence attached.`,
      },
    ],
  },
  {
    id: "timing-faults",
    title: "Clock and Voltage Faults",
    category: "Attack",
    dek: "A fault is a timing violation you cause on purpose. One narrow clock pulse, one dip in the rail, and a comparison answers about a number that was never in the register.",
    read: 12,
    tags: ["glitch", "fault injection", "clock", "voltage", "crowbar"],
    sections: [
      {
        h: "The mechanism, stated as an inequality",
        fig: "clock",
        body: `Setup slack is the period minus the path delay minus the setup time. A clock glitch shortens one period, so the slack for that cycle can go negative, and a register samples a value that was still propagating.

What happens next depends on the logic. A comparator that samples a stale operand returns the wrong answer. A branch that depends on it takes the wrong path. A state machine enters a state it was never designed for. The processor does not know any of this happened: there is no fault flag, no exception, no log entry.

This is why fault injection is described as "making the hardware lie" rather than "breaking the hardware". The device is working exactly as specified, with an input outside its specification.`,
      },
      {
        h: "Offset, width and the window",
        fig: "trigger",
        body: `Two parameters define the glitch: the offset from a trigger, which selects the instruction, and the width, which sets how short the period becomes. Sweep both and the outcomes form a map: normal, hang, reset, or the fault you wanted.

The useful region is contiguous, which is what makes sweeping tractable, and narrow, which is what makes it fiddly. Drift with temperature and supply voltage means a setting that worked this morning may not work this afternoon, so a serious setup calibrates at the start of every run rather than once.

Voltage glitching is the same idea applied to the rail instead of the clock: pull the core's supply down for a few nanoseconds so a transistor's threshold is missed. It needs a crowbar circuit and a very fast switch, and it produces the same class of wrong answer.`,
      },
      {
        h: "Why the trigger is the hard part",
        fig: "capture",
        body: `To glitch a specific instruction you need a repeatable marker that occurs a known number of cycles before it. Firmware usually provides one: a GPIO toggled at the start of a loop, a UART byte, a characteristic pattern on a bus.

Without a trigger, the offset is a guess and the pass rate collapses. Most of the engineering in a working fault setup is in making the target deterministic: same clock, same supply, same input, same number of cycles every time.

When a glitch works one time in fifty, the problem is usually the trigger, not the glitch parameters. Fix the determinism first.`,
      },
      {
        h: "Countermeasures that actually work",
        fig: "verify",
        body: `Detection beats obfuscation. A clock monitor that resets the core when a period is out of specification, a voltage supervisor with a tight window, and redundant execution with a comparison at the end are the three that hold up.

Randomising timing helps by smearing the window, which turns a reliable attack into a probabilistic one, and probabilistic is not the same as impossible. Encrypting the firmware does nothing at all: the attacker is not reading it, they are making the CPU misread its own registers.

The design rule is simple and it is the same one that applies to every security check: fail closed. A device that continues after detecting an out-of-spec condition has decided that convenience is worth more than integrity.`,
      },
    ],
  },
];