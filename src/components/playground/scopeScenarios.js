/** Six measurements that are wrong in a way worth learning. */

export const SCENARIOS = [
  {
    id: "probe-1x",
    title: "A 3.3 V logic line that reads 330 mV",
    setup:
      "A 1 kHz line should swing from 0 V to 3.3 V. The scope shows a clean square wave, correctly shaped, at 330 mV peak to peak. The probe's switch is on 1×.",
    displayed: { amp: 0.165, freq: 1000, shape: "square", windowMs: 2 },
    truth: { amp: 1.65, freq: 1000, shape: "square", windowMs: 2 },
    vScale: 2,
    options: [
      "The channel is set to a 10× probe while a 1× probe is attached",
      "The channel is AC coupled",
      "The timebase is too slow for 1 kHz",
      "The 20 MHz bandwidth limit is on",
    ],
    answer: 0,
    why:
      "A 10× probe divides by ten, and the channel multiplies by ten to undo it. With the switch on 1× but the channel still on 10×, nothing multiplies back: every reading is ten times too small. 3.3 V becomes 330 mV.",
  },
  {
    id: "probe-10x",
    title: "A 2 V signal drawn 20 V tall",
    setup:
      "A 2 V peak-to-peak sine from a signal generator arrives on the scope as a flat-topped square wave 20 V tall. The probe is a 10× type.",
    displayed: { amp: 10, freq: 1000, shape: "sine", windowMs: 2, clip: true },
    truth: { amp: 1, freq: 1000, shape: "sine", windowMs: 2 },
    vScale: 10.5,
    options: [
      "The channel is set to a 1× probe while a 10× probe is attached",
      "The generator is set to 20 V",
      "The scope's input is terminated in 50 Ω",
      "The trace is aliased",
    ],
    answer: 0,
    why:
      "The reverse mistake: a 10× probe divides by ten, but a channel left on 1× never divides back, so it shows ten times the real amplitude. The flat top is the input amplifier clipping, which is the giveaway that the reading is impossible.",
  },
  {
    id: "ac-coupled",
    title: "A live 3.3 V rail that reads zero",
    setup:
      "The board is running and the 3.3 V rail is powering it. On the scope the trace starts high, sags to the centre line and stays there.",
    displayed: { amp: 1.65, freq: 1, shape: "decay", tau: 0.0005, windowMs: 2 },
    truth: { amp: 1.65, freq: 1, shape: "dc", windowMs: 2 },
    vScale: 2,
    options: [
      "The channel is AC coupled, so the DC level is being removed",
      "The rail is actually oscillating",
      "The probe is on 1×",
      "The trigger is on the wrong edge",
    ],
    answer: 0,
    why:
      "AC coupling puts a capacitor in series, which passes the wiggle and blocks the level. A steady 3.3 V becomes 0 V after the capacitor charges. On a power rail you want DC coupling, every time.",
  },
  {
    id: "aliased",
    title: "A 1 kHz square that looks like 120 Hz",
    setup:
      "A USB scope in its slow-sweep mode shows a lazy 120 Hz sine on a pin you know is a 1 kHz square wave.",
    displayed: { amp: 1.65, freq: 120, shape: "sine", windowMs: 12 },
    truth: { amp: 1.65, freq: 1000, shape: "square", windowMs: 12 },
    vScale: 2,
    options: [
      "The sample rate is below twice the signal, so the capture is aliased",
      "The signal really is 120 Hz",
      "The probe is AC coupled",
      "The scope's vertical gain is wrong",
    ],
    answer: 0,
    why:
      "At a sample rate under 2 kHz, a 1 kHz square folds down to a lower frequency: the scope is not lying, it never took enough samples to know better. Raise the sample rate or the timebase until the edges appear.",
  },
  {
    id: "bw-limit",
    title: "A 50 MHz clock that reads 1.4 V",
    setup:
      "A 3.3 V, 50 MHz clock reads 1.4 V peak to peak, with edges that slope instead of rising.",
    displayed: { amp: 0.7, freq: 50e6, shape: "sine", windowMs: 40e-9 },
    truth: { amp: 1.65, freq: 50e6, shape: "square", windowMs: 40e-9 },
    vScale: 2,
    options: [
      "The 20 MHz bandwidth limit is enabled on the channel",
      "The probe is on 10×",
      "The clock is actually 20 MHz",
      "The trigger level is too high",
    ],
    answer: 0,
    why:
      "A 20 MHz limit throws away the harmonics that make a square wave square. A 50 MHz clock keeps only its fundamental, so it reads low and looks like a sine. Turn the limit off before you judge any edge.",
  },
  {
    id: "loading",
    title: "A 2:1 divider that measures 3:1",
    setup:
      "Two 1 MΩ resistors across 3.3 V should give 1.65 V at the midpoint. The meter reads 1.10 V.",
    displayed: { amp: 1.1, freq: 1, shape: "dc", windowMs: 2 },
    truth: { amp: 1.65, freq: 1, shape: "dc", windowMs: 2 },
    vScale: 2,
    options: [
      "The meter's own 1 MΩ input is now in parallel with the lower resistor",
      "The meter is on the wrong range",
      "The supply is sagging to 2.2 V",
      "One resistor is open",
    ],
    answer: 0,
    why:
      "A 1 MΩ meter across a 1 MΩ resistor makes 500 kΩ, so the divider becomes 1 MΩ over 500 kΩ: 3.3 V × 500k / 1.5M = 1.10 V. High-impedance nodes need a 10 MΩ meter or a buffer, or the act of measuring changes the answer.",
  },
];