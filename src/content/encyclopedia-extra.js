export const ENCYCLOPEDIA_EXTRA = [
  {
    id: "uboot",
    title: "U-Boot Internals",
    category: "Firmware",
    dek: "A bootloader with a shell, an environment, and a command set wide enough to read any flash on the board. This is the first thing to look for on an unknown device.",
    read: 12,
    tags: ["uboot", "bootloader", "environment", "console", "shell"],
    sections: [
      {
        h: "The shell is the product",
        body: `U-Boot is a small operating system. It has drivers, a filesystem abstraction, a memory allocator and an interactive shell, and on most development hardware that shell is enabled in production because nobody turned it off.

Reaching it means a UART console and a keystroke inside the first second. From there you have \`md\` and \`mw\` to read and write memory, \`mmc\` and \`sf\` to reach storage, \`tftp\` and \`dhcp\` to pull a payload over the network, and \`bootm\` to hand control to anything you like. The entire security model of the device is now yours to ignore.`,
      },
      {
        h: "Environment and bootcmd",
        body: `The environment is a block of key-value pairs, usually stored in flash or eMMC, that decides what boots. \`bootcmd\` is the command run at boot; \`bootargs\` is the kernel command line; \`ipaddr\` and \`serverip\` are the network settings.

Because the environment is writable from the shell and is often unsigned even when the kernel is signed, editing \`bootcmd\` is the classic bypass: point it at a shell instead of the kernel and the signature check on the kernel never runs. The audit question is whether the environment is in a protected region and whether the boot ROM re-verifies it.

Read the environment with \`printenv\`, save a copy before changing anything, and note whether \`saveenv\` succeeds. A read-only environment tells you the vendor was thinking about this.`,
      },
      {
        h: "Editing the environment from flash",
        body: `When the console is disabled, the environment is still in the flash image, usually at a known offset with a CRC32 over each block. Extract the flash, find the string \`bootcmd\` in the dump, edit the value in place, recompute the CRC, and write the image back.

Two traps. First, the CRC is over the whole environment block including padding, so a byte-for-byte replacement of equal length is the only safe edit until you can recompute it. Second, some parts store a redundant copy and the bootloader picks whichever has a valid CRC, so you must patch both or the good copy wins.`,
      },
    ],
    seeAlso: ["boot-chain", "spi-flash", "secure-boot"],
  },
  {
    id: "secure-elements",
    title: "Secure Elements and TPMs",
    category: "Silicon",
    dek: "A separate chip that holds keys you cannot read, does maths you cannot watch, and talks over a bus you can clip onto.",
    read: 11,
    tags: ["secure element", "tpm", "atecc", "key storage", "i2c"],
    sections: [
      {
        h: "What a secure element actually provides",
        body: `Three things, in order of value. It stores a private key in a way that reading it out requires physically attacking the die. It performs signing or ECDH internally so the key never crosses the bus. And it enforces a monotonic counter or a policy, so a rollback or a replay can be refused.

That is a real security boundary when it is used properly. The failure mode is always the same: the host asks the element to sign something, and the host decides what. If the firmware will sign any challenge it is handed, the element protects a key that is not being used as a key.`,
      },
      {
        h: "The bus is the attack surface",
        body: `An I2C or SPI secure element sits on a bus you can clip. You cannot read the private key, but you can do everything the host can do: request signatures on arbitrary data, read the public key and certificate chain, and watch the transaction pattern to learn the protocol.

The useful tests are whether the element rate-limits signing, whether it requires a host-side authorisation before a private-key operation, and whether its configuration is locked. An unlocked config zone lets you turn off the authentication requirement with a write, which is a complete bypass that requires no die work at all.`,
      },
      {
        h: "When to trust it",
        body: `Trust the element when the key is generated inside it, the config is locked with a fuse, every private-key operation is gated on a host authorisation that the element itself verifies, and the firmware fails closed if the element stops answering.

Distrust it when the private key was imported from the host, when the host can request a signature without proving anything, or when removing the chip leaves the device booting with a warning instead of refusing to start.`,
      },
    ],
    seeAlso: ["i2c-bus", "secure-boot", "jtag-swd"],
  },
  {
    id: "trustzone",
    title: "TrustZone and World Separation",
    category: "Silicon",
    dek: "One core, two worlds, and a single instruction that decides which world you are in. The boundary is real but narrow.",
    read: 12,
    tags: ["trustzone", "tee", "secure world", "isolation", "smc"],
    sections: [
      {
        h: "Two worlds, one core",
        body: `TrustZone adds a non-secure bit to the core's state. Memory, peripherals and interrupts can each be marked secure or non-secure, and the non-secure world cannot read or execute secure memory, cannot see secure interrupts, and cannot reach secure peripherals.

The secure world runs a small trusted OS or a bare-metal monitor. The normal world runs Linux or an RTOS and asks the secure world for services through a narrow interface. Everything interesting from an attacker's point of view is in that interface, because it is the only place the two worlds touch.`,
      },
      {
        h: "The boundary is the SMC",
        body: `Normal world code enters the secure world with a secure monitor call, passing arguments in registers. The monitor decides whether the request is legitimate. Every historical TrustZone vulnerability is a version of the same bug: the monitor trusted a pointer or a length supplied by the normal world.

The audit question per call is what the monitor validates before it dereferences anything. A pointer into normal-world memory that the monitor reads without checking is a confused-deputy bug, and it turns a secure service into an arbitrary read in the secure world.`,
      },
      {
        h: "Known weak points",
        body: `Debug authentication is separate from world separation. Many parts let a signed debug certificate or a fuse state open the secure world to a debugger, which is intended and is also the most practical entry point.

The other weak point is shared memory. Buffers passed between worlds are typically mapped non-secure and read by the secure world, so a race between validation and use is exploitable from the normal world with no secure-world bug at all.`,
      },
    ],
    seeAlso: ["jtag-swd", "secure-elements", "fault-injection"],
  },
  {
    id: "rf-wireless",
    title: "RF and Wireless Fundamentals",
    category: "Foundations",
    dek: "Link budget, modulation and antennas, reduced to the numbers that decide whether a capture works at your bench.",
    read: 12,
    tags: ["rf", "antenna", "modulation", "range", "link budget"],
    sections: [
      {
        h: "Link budget in one page",
        body: `Received power equals transmit power, plus antenna gains, minus path loss, minus cable and connector loss. Path loss in free space grows with the square of distance and the square of frequency: doubling either costs 6 dB.

6 dB is a factor of four in power and roughly a factor of two in range. That single fact explains most practical RF debugging: a cable swap that costs 3 dB halves your range, and a metal enclosure around an antenna can cost 20 dB, which is why the same board works on the bench and fails in the case.`,
      },
      {
        h: "Modulation choices that matter",
        body: `Amplitude shift keying is trivial to demodulate and trivially jammed. Frequency shift keying trades bandwidth for noise immunity and is the default for cheap remotes. Phase-shift schemes with spreading, such as the ones in Bluetooth and 802.15.4, buy robustness and multiple access at the cost of a receiver you cannot build from a diode.

For a hardware hacker the modulation decides the tool. ASK and OOK remotes are a $30 receiver and a sound card. FSK needs a proper demodulator. Spread spectrum needs a radio with the matching PHY, which usually means a dedicated dongle.`,
      },
      {
        h: "What you can measure at the bench",
        body: `You can measure carrier frequency and occupied bandwidth with a spectrum analyser or an SDR. You can measure symbol timing by looking at the demodulated baseband. You can measure range empirically by walking away until it fails, which is the only measurement that accounts for your actual environment.

What you cannot measure easily is the protocol above the PHY. That is what a sniffer is for, and it is why the tool chain is usually an SDR to find the signal and a protocol-aware dongle to decode it.`,
      },
    ],
    seeAlso: ["ble-protocol", "proxmark-rfid"],
  },
  {
    id: "pcb-layout",
    title: "PCB Layout for Security",
    category: "Defence",
    dek: "Where the traces run decides what an attacker can clip. Layout is a security property, not a cosmetic one.",
    read: 11,
    tags: ["pcb", "layout", "shielding", "tamper", "test points"],
    sections: [
      {
        h: "Why layout is a security property",
        body: `A bus that runs to an unpopulated header is a bus with a connector. A debug pad on the top side next to the silkscreen label is an invitation. A secure element on a shared I2C bus with a test point is a secure element whose transactions you can watch.

None of these are firmware bugs, and none of them can be fixed in firmware. They are decisions made during layout, and they are the first thing to look at when you open a device.`,
      },
      {
        h: "Buses you should not route to a header",
        body: `Anything carrying a key, a session, or a debug channel should stay on an inner layer or under a shield, with no via to the surface near the edge of the board. If a test point is required for manufacturing, make it a pad that requires a probe needle rather than a 0.1 inch header.

The practical check on a new design: photograph the board and mark every accessible pad. If a marked pad carries anything other than power or a slow status signal, the layout has work to do.`,
      },
      {
        h: "Tamper meshes and detection",
        body: `A tamper mesh is a fine serpentine trace over the sensitive area, monitored for continuity. Breaking it wipes the keys. It works, and it is defeated by the same techniques that defeat any trace: micro-probing, conductive ink, or drilling from the back.

Its real value is raising the cost from minutes to hours. Combine it with a mesh on both sides, a light sensor, a temperature limit, and a battery-backed detector that stays armed when the device is off, and you have made physical access a project rather than an afternoon.`,
      },
    ],
    seeAlso: ["secure-elements", "jtag-swd"],
  },
  {
    id: "firmware-diffing",
    title: "Firmware Diffing",
    category: "Firmware",
    dek: "Two images, one vendor, one version apart. The diff is the shortest path to the vulnerability that was patched.",
    read: 12,
    tags: ["diffing", "bindiff", "patch analysis", "cve", "ghidra"],
    sections: [
      {
        h: "Why diff",
        body: `Vendors patch silently. A release note says "improved stability", and the actual change is a bounds check that was missing. Diffing the old and new image tells you exactly where to look, which is far cheaper than auditing the whole binary.

You need two images from the same product line, ideally the same hardware revision. A diff between a router and a camera is noise; a diff between 1.2.3 and 1.2.4 is a map.`,
      },
      {
        h: "Three levels of diff",
        body: `Byte level first, with \`cmp\` or \`radiff2\`. This finds the compressed sections, the version strings, and the region that actually changed. Most of the image will be identical, which shrinks the problem immediately.

Function level second, by loading both into a disassembler and matching functions by signature. Ghidra's version tracking, Diaphora, or BinDiff will do this. The output is a list of functions that changed, added or disappeared.

Semantic level last: read the changed functions. A new length check, a new error path, a new lock, a removed \`strcpy\`. That is the vulnerability, and the patch tells you the shape of the exploit.`,
      },
      {
        h: "What to look for",
        body: `A function that grew by twenty bytes and now compares a length before a copy. A new call to a validation routine at the top of a handler. A table that lost an entry. A string that changed from "ok" to "denied".

Then work backwards: the old image is exploitable with the same input that the new one rejects, and you have a proof of concept and a CVE in the same afternoon.`,
      },
    ],
    seeAlso: ["boot-chain", "heap-exploitation"],
  },
  {
    id: "can-protocol",
    title: "CAN and the Broadcast Bus",
    category: "Buses",
    dek: "No master, no addresses, no authentication. Arbitration by wire, and why replay almost always works.",
    read: 11,
    tags: ["can", "arbitration", "automotive", "obd", "bus"],
    sections: [
      {
        h: "Arbitration without a master",
        body: `Every node drives the bus differentially: dominant bits pull the pair apart, recessive bits let it relax. When two nodes transmit at once, the one sending a dominant bit wins and the other backs off, because a dominant bit overwrites a recessive one on the wire.

That is the whole medium access scheme. The identifier is also the priority: lower numeric ID wins, which is why safety-critical frames use the lowest IDs. There is no acknowledgement at the application level, only a CRC and an ACK slot where every listener pulls the bus dominant.`,
      },
      {
        h: "Frames and the fields that bite",
        body: `A classic frame is an 11-bit identifier, a data length code, up to eight data bytes, a CRC and an ACK. The identifier names the content, not the sender, so any node can transmit any ID and every listener will believe it.

That is the security model: none. A frame is accepted if the CRC is right. Counters, checksums and authentication, where they exist at all, live in the payload and are the application's problem.`,
      },
      {
        h: "Why replay usually works",
        body: `Replay works until the payload contains a rolling counter or a message authentication code. A counter is defeated by capturing two frames and predicting the next value; a MAC is not, which is why the newer automotive standards add one.

On an older vehicle, a replayed unlock frame opens the door. On a newer one, the same frame is rejected because the counter has moved, and the interesting work becomes finding which byte is the counter and whether the MAC covers it.`,
      },
    ],
    seeAlso: ["can-sniff", "logic-triggers"],
  },
  {
    id: "ble-protocol",
    title: "BLE: Advertising, Connections, GATT",
    category: "Buses",
    dek: "Forty channels, a connection event every few milliseconds, and a database of attributes that holds the whole application.",
    read: 12,
    tags: ["ble", "gatt", "pairing", "sniffer", "advertising"],
    sections: [
      {
        h: "Advertising is the discovery layer",
        body: `Three advertising channels carry small packets at a fixed interval. A peripheral announces itself with an address, a name, a service UUID list and often a manufacturer-specific blob. That blob is frequently the most interesting data in the device, because it is written by whoever wanted to avoid a connection.

Addresses are either public and permanent or random. A resolvable private address rotates every fifteen minutes and can only be resolved with the identity resolving key, which is why "follow that device" can be trivial or impossible depending on one byte of the advertising header.`,
      },
      {
        h: "A connection is a state machine",
        body: `A central sends a CONNECT_IND on an advertising channel, containing the access address, the hop increment and the channel map. After that, both sides hop through the map on every connection event, exchanging packets in a fixed order.

If you miss the CONNECT_IND you cannot follow the connection, because the hopping sequence is defined by data inside it. That is why the sniffer must be listening before the connection starts, and why "capture nothing, then connect" is the most common mistake.`,
      },
      {
        h: "Pairing and what it protects",
        body: `Pairing derives keys. Just Works pairing does so with no authentication, which means an active attacker in radio range can pair as if they were the device. Numeric comparison and passkey entry add a human check; LE Secure Connections adds ECDH so the session keys are not derivable from a passive capture.

What pairing does not do is authorise anything after the fact. A device that accepts a write from any paired central is protected only by the pairing step, and a device that accepts a write from an unpaired central is not protected at all.`,
      },
    ],
    seeAlso: ["ble-sniff", "rf-wireless"],
  },
  {
    id: "thermal-analysis",
    title: "Thermal Analysis on the Bench",
    category: "Bench",
    dek: "Heat is current, current is a path, and a path tells you which component is lying to you.",
    read: 9,
    tags: ["thermal", "short", "current", "debug", "bench"],
    sections: [
      {
        h: "Heat is current",
        body: `Every component that draws current dissipates power, and power is heat. A shorted decoupling capacitor draws the supply's limit and becomes the hottest thing on the board within seconds. A dead regulator that is not switching stays cold while the load behind it browns out.

So a thermal image is a current map, and a current map is a topology diagram you did not have to reverse engineer.`,
      },
      {
        h: "The differential method",
        body: `Absolute temperature is nearly useless because designs run at different temperatures and emissivity varies across the board. The reliable technique is differential: image the board cold, power it, image again, and subtract.

Then do it a second time against a known-good board. The difference between the two differentials is the fault, and it appears as a relative maximum that no single image would have shown.`,
      },
      {
        h: "Limits of the method",
        body: `It finds shorts and overloads, not opens. It struggles on parts under shields, on metal that reflects ambient heat, and on faults that only appear under load the bench supply cannot provide.

When it fails, switch to voltage mapping: measure every rail in sequence, then every node around the dead rail. The thermal camera shortens the hunt, it does not replace the meter.`,
      },
    ],
    seeAlso: ["thermal-imaging", "bench-toolkit"],
  },
  {
    id: "heap-exploitation",
    title: "Heap Exploitation on Embedded Targets",
    category: "Firmware",
    dek: "Chunk headers, free lists, and the unlink that turns a one-byte overflow into an arbitrary write.",
    read: 13,
    tags: ["heap", "malloc", "unlink", "tcache", "overflow"],
    sections: [
      {
        h: "Chunk anatomy",
        body: `A heap allocator stores metadata next to the data it hands you. In the classic implementation each chunk has a size field and, when free, forward and backward pointers into a free list. Allocation walks the list, splits a chunk, and returns a pointer past the header.

Everything an attacker needs is therefore adjacent to the buffer: write past the end of an allocation and the first thing you corrupt is the next chunk's size and links.`,
      },
      {
        h: "The unlink primitive",
        body: `When a free chunk is removed from a doubly linked list, the allocator writes through its forward and backward pointers: the previous chunk's next becomes the forward pointer, and the next chunk's previous becomes the backward pointer.

If you control both pointers, that is two arbitrary writes. The classic mitigation is to check that the pointers are consistent, which is why modern attacks target the size field instead, or the tcache, which historically had no such check at all.`,
      },
      {
        h: "Why embedded heaps differ",
        body: `Bare-metal targets often use a simple first-fit allocator with no safe-linking, no tcache, and no integrity checks, because flash and cycles were scarce when it was written. That makes exploitation easier, not harder.

The practical consequence: an overflow on an embedded target frequently gives a direct write primitive with no heap grooming at all. Read the allocator before you read the exploit writeups, because the writeup for glibc may not describe the code you are attacking.`,
      },
    ],
    seeAlso: ["heap-spray", "memory-corruption", "firmware-diffing"],
  },
];