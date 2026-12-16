export default {
  id: "surface",
  track: "physical",
  title: "The Hardware Attack Surface",
  short: "Attack Surface",
  blurb:
    "Threat modelling a board, the debug ports that are still open, how a boot chain is supposed to work, and what survives when the case comes off.",
  level: "Core",
  icon: "shield",
  accent: "mint",
  prereq: "Logic design, basic electronics",
  lessons: [
    {
      id: "srf-01",
      sources: ["practical-iot"],
      title: "Threat modelling a PCB",
      minutes: 13,
      summary: "What an attacker with the device in hand can reach, and how to enumerate it systematically.",
      body: `Assume the attacker has the device, a bench supply, a soldering iron, and unlimited time. That assumption changes everything: physical proximity defeats most software-only protections, so the question is never "can they" but "how much does it cost".

## Enumerate in this order

1. **Externally reachable interfaces.** USB, Ethernet, SD, audio jacks, headers. Anything with a connector is first.
2. **Test pads and unpopulated footprints.** A row of five pads near a microcontroller is a UART header that was never fitted. Silk screen labels like \`TX\`, \`RX\`, \`TP7\` are a gift.
3. **Debug ports.** JTAG and SWD are frequently left enabled on production boards. Ten pads, two of them power, and you have a debugger.
4. **Memory devices.** External SPI flash is a two-dollar clip away from a full dump. eMMC is harder but not hard.
5. **The SoC itself.** BGA packages, chip-off, decapping. This is where cost rises steeply.
6. **The physical environment.** Power, clock, temperature, electromagnetic emissions. This is the side-channel and fault track.

## Reading a board

Look for the things that are cheap to probe: a 4-pin header at 3.3 V with one pin that toggles at boot is almost certainly UART. A 2-pin pair with a series resistor to the supply is a current-sense shunt. A large electrolytic next to the SoC is the bulk decoupling, and the small ones next to the package are where the interesting currents flow.

## Trust boundaries

Draw them explicitly. A typical embedded product has: the cloud, the companion app, the device firmware, the bootloader, the secure element (if any), and the silicon. Every arrow between boxes is an attack surface, and every box that stores a secret is a target.

## The output you want

A one-page table: interface, what it exposes, what it costs to reach, and what it would give an attacker. That table is the deliverable. Everything else in this track fills it in.

## Exercise

Take any device within reach. Photograph the board, identify every connector, test pad, and unpopulated footprint, and write the table. You will be surprised how much is already obvious from the top side alone.
## Four questions, in order

**What can I reach with the device in hand?** Test points, headers, a removable flash chip, an SD slot, a battery connector. **What does the vendor consider protected?** Debug lock bits, signed images, encrypted flash. **What does a failure cost them?** A key, a firmware image, or nothing at all. **What is the cheapest path to it?** Almost always a port that was left enabled for manufacturing. [[1]]

Answer those four before touching a screwdriver. Most engagements are decided by question four, not by question two.

## Enumerate, then trust the list

Write the list down: every connector, every unpopulated pad group, every silkscreen label, every test point with a via. Photograph both sides of the board at high resolution and label the photo. The port you miss on the bench is the port you spend three days on later, convinced the device is secure.
`,
    },
    {
      id: "srf-02",
      sources: ["ieee1149", "armv7-m"],
      title: "Debug interfaces: UART, JTAG, SWD",
      minutes: 14,
      summary: "Three ports, three levels of access, and how to find each one without a schematic.",
      body: `**UART** is the easiest and the most commonly left open. Two wires, a ground, and a baud rate. Once you have a console you usually get boot logs, a shell, or a bootloader prompt, which is often the entire engagement.

Finding it: look for a group of 3 to 5 pads. Identify ground with a continuity test to the shield or a large plane. Identify VCC by measuring 3.3 V or 1.8 V. The remaining pin that idles high and bursts at boot is TX. Attach a receiver to it first, never a transmitter: you can read a console without ever driving a line.

Baud rates to try, in order: 115200, 9600, 38400, 57600, 230400. If the output is garbage, the rate is wrong or the level is inverted.

**JTAG** is the full-access port. Four or five signals: TCK, TMS, TDI, TDO, optionally TRST. It gives you boundary scan, memory reads and writes, register access, and halting the core. With JTAG you can usually bypass every software protection the device has, dump flash, and patch code.

**SWD** is the two-wire ARM equivalent: SWDIO and SWCLK. Same power as JTAG with fewer pins, which is why it is the standard on Cortex-M parts. A £10 probe and \`openocd\` is a complete debug stack.

## Finding the pins without a schematic

- **Continuity to known pins.** On a QFP you can buzz from the debug pads to candidate SoC pins.
- **JTAGulator-style scanning.** Drive candidate pins with the standard IDCODE sequence and watch for the 32-bit response. Any pin pair that answers is a JTAG port.
- **Silk screen.** \`J1\`, \`P2\`, \`DBG\`, \`SWD\`, and the ever-popular unlabelled 5-pin row.

## When the port is locked

Read the protection register: on STM32 that is \`FLASH_CR\` with the readout protection level. Level 1 blocks debug reads; level 2 is irreversible. On many parts, level 1 is defeated by a glitch, which is where the fault track begins. The other route is that the protection only covers the debug port, so an SPI flash chip next to the SoC is still readable with a clip.

## Exercise

On the bench, take a device with an exposed header and identify ground, VCC and TX by measurement alone, without reading any datasheet. Then capture the boot log at the correct baud rate.
## Finding a port with no schematic

Four pads in a row on 100 mil centres, one of them ground, is a serial port until proven otherwise. Idle-high with a pull-up is TX; a pad that sits near zero and pulses on reset is often a boot strap. Sweep the standard rates and look for a banner in the first few hundred milliseconds after power-up, because bootloaders print before they verify anything. [[1]]

For JTAG, the arithmetic is more reliable than the guessing: a compliant TAP returns a 32-bit IDCODE whose low bit is always 1, with the manufacturer in bits 1 to 11 and the part number above. A chain of all ones means wiring, not protection. [[1]]

## SWD is the shorter road

Two wires, \`SWCLK\` and \`SWDIO\`, give you the same core access as JTAG on most Cortex-M parts, and the DP IDCODE is a fixed, well-documented value. Where both exist, SWD is fewer connections and fewer things to get wrong. [[2]]
`,
    },
    {
      id: "srf-03",
      sources: ["sp800-193", "sp800-147b"],
      title: "The boot chain, and where trust actually breaks",
      minutes: 13,
      summary: "ROM, first stage, second stage, application. Each link is a place to stand.",
      body: `A boot chain is a sequence of increasingly capable programs, each verifying the next. The security property is only as strong as the weakest link, and the links are not equal: the first one is in mask ROM and cannot be changed, the last one is usually yours.

\`\`\`
mask ROM  ->  verifies  ->  first stage (flash)
first stage -> verifies ->  second stage / bootloader
bootloader -> verifies ->  application
\`\`\`

## The properties that matter

**Where is the root of trust?** If it is a public key in ROM, the private key is in a vault somewhere and the chain is sound in principle. If it is a hash in OTP, it is sound until someone finds a write primitive. If it is a signature checked by code in flash, then the thing checking the signature is itself modifiable, and the chain is decorative.

**What is verified, exactly?** A signature over the application but not the bootloader configuration is a chain with a hole. Check the whole image, including the header that says how long it is.

**What happens on failure?** A boot that falls back to a recovery console on verification failure has converted an integrity check into an attack surface. Fail closed.

## Common weaknesses

- **Rollback.** Signature valid, version old, known vulnerability. Anti-rollback counters live in OTP and are frequently absent.
- **Recovery mode.** A USB or UART recovery path that accepts an unsigned image because "the user needs it".
- **Debug unlocked at boot.** The port is locked in the application but open in the bootloader for two seconds.
- **Shared secrets.** The same signing key across a product line, so one extracted key signs firmware for every unit.

## Getting in

Two classic routes. First, interrupt the chain: glitch the signature check so it returns success, then the unsigned image runs. Second, find the path that was never verified: a configuration partition, a filesystem the bootloader mounts, a firmware update file that is parsed before it is authenticated.

## Exercise

For a device you own, find the update file format. Determine what is signed, what is not, and whether an older signed version would be accepted. That answer is the whole security story of the product.
## Write down what each link verifies

Per link, record four things: what is verified, with what key, from where the key is read, and what happens on failure. Anything that does not fail closed is a vulnerability rather than a design choice. The classic break is a key stored in the same flash as the image it verifies, which makes the chain verify a forgery perfectly. [[1]]

## Recovery is the reliable door

Firmware recovery and update paths are mandated for resilience, and they exist to work when the main image is broken. That is exactly the state an attacker can create, so the recovery path is where the trust boundary is thinnest. It should verify signatures with the same rigour as the primary boot, and it usually verifies less. [[1]] [[2]]
`,
    },
    {
      id: "srf-04",
      sources: ["jedec-sfdp", "sp800-193"],
      title: "Memory extraction: clips, chip-off, and what survives",
      minutes: 12,
      summary: "How data leaves a device, and the protections that actually make it expensive.",
      body: `**In-circuit reads.** An external SPI NOR flash can be read with a SOIC clip and a programmer while still on the board, provided you can hold the SoC in reset so it does not fight you for the bus. This is the cheapest extraction technique in existence and it defeats a surprising number of products.

**eMMC and NAND.** eMMC has a standard command set over an 8-bit bus, so an adapter plus a Linux host reads it directly. Raw NAND needs the right page size, ECC, and bad block handling, and often the controller does wear levelling that scrambles the logical layout.

**Chip-off.** Remove the package and read the die, or read the package with a socket. Cost rises, and the risk of destroying the part rises with it.

**On-die protections.** Readout protection on the flash controller, encrypted external memory with the key inside the SoC, and bus encryption all push the attack from "read the chip" to "attack the SoC". Encrypted external memory is a genuinely effective control because the ciphertext is useless without the key.

## What survives

- **Keys in OTP or a secure element** survive extraction, which is the point.
- **Keys in flash** do not, once you have the flash.
- **Keys derived at runtime** survive only if the derivation input is protected.
- **Debug leftovers**: a \`printf\` of a key in a log partition is extremely common and completely defeats everything above.

## The practical checklist

1. Identify every memory device and its package.
2. Check for a debug port before you desolder anything.
3. Dump, hash, and archive the image before you analyse it.
4. Search the dump for printable strings, key-shaped blobs, and certificate material.
5. Note what was encrypted versus plaintext. That tells you what the vendor considered valuable.

## Exercise

Take a firmware image you already have and run \`strings\` looking for anything that resembles a credential, an endpoint, or a private key header. Count the hits. That count is your argument for why extraction matters.
## Identify the part before you desolder it

SPI flash answers a \`JEDEC ID\` command with a manufacturer and device byte, and \`SFDP\` describes its geometry, so you can read the whole device with a clip and no datasheet guessing. Do that before chip-off: it is non-destructive, repeatable, and it tells you whether the contents are even worth the rework. [[1]]

## What actually survives extraction

Read protection on internal flash is a lock, not encryption: on many parts it blocks the debug port but leaves the array readable to code, and the failure mode is well documented. External flash is usually readable outright. Encrypted external flash is the design that actually costs an attacker money, and only if the key is not in the same package. [[2]]
`,
    },
    {
      id: "srf-05",
      sources: ["practical-iot", "mangard-paa"],
      title: "Mapping the attack: from port to physics",
      minutes: 11,
      summary: "How the physical, firmware, and analysis tracks fit together into one engagement.",
      body: `The three tracks are not alternatives. They are a ladder, and you climb until something gives.

**Level 1: software.** The console is open, there is a shell, and the file system is readable. You are done in an hour. This happens more often than anyone admits.

**Level 2: debug port.** No console, but SWD answers. Halt the core, read memory, patch a check. This is where most hardware engagements actually resolve.

**Level 3: memory extraction.** The port is locked, so you read the flash directly. Now you have the firmware and can reverse it offline at your leisure.

**Level 4: fault injection.** The flash is encrypted or the port is fused shut. You glitch the check so it passes. This needs a bench, a trigger, and patience.

**Level 5: side channel.** There is no check to skip because the secret never leaves the die in a comparable form. You measure power or EM and recover the key statistically.

## Choosing your level

Cost, time, and required equipment rise steeply with each level. Before you build a glitching rig, confirm that the answer is not sitting on a test pad. Before you attack the AES implementation, confirm the key is not in a plaintext config file in the dump.

The discipline is: **exhaust the cheap level completely before moving down.** Write down what you ruled out and how. That record is what makes an assessment credible.

## The map

\`\`\`
level   access    typical time   equipment
-----   ------    ------------   ---------
  1     console   minutes        USB-UART adapter
  2     debug     hours          SWD probe
  3     memory    hours          clip + programmer
  4     fault     days           glitcher + scope
  5     physics   weeks          scope, probes, statistics
\`\`\`

Each row costs an order of magnitude more than the one above, and each one is defeated by a different class of countermeasure.

## Exercise

For a device you have assessed, write the ladder and mark the lowest rung that worked. Then name the single countermeasure that would have pushed you one rung down.
## The chain is the engagement

A port gets you a shell, the shell gets you the firmware, the firmware names the crypto and its key schedule, and the key schedule tells you what to measure on the power rail. Each step is cheap once the previous one worked, which is why the physical track exists at all. [[1]]

## Where to stop

Not every engagement needs a power trace. If the port answers and the image is unsigned, the physics is decoration. Spend the effort where the defence actually is, and say so in the report: an assessment that skips the easy door and goes straight to the oscilloscope is a demonstration, not an audit. [[2]]
`,
    },
  ],
};