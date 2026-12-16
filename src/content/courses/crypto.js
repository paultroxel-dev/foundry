export default {
  id: "crypto",
  track: "analysis",
  title: "Cryptography on the Bench",
  short: "Applied Crypto",
  blurb:
    "Cryptography fails in the seams: a reused nonce, a key derived without a label, a comparison that returns early. This course treats the primitives as given and spends its time on modes, keys, randomness, implementations and protocols — the parts you actually ship and the parts that actually break.",
  level: "Core",
  icon: "lock",
  accent: "mint",
  prereq: "Comfort reading C, one embedded target you can flash, and the habit of asking who holds the key",
  lessons: [
    {
      id: "crypto-01",
      sources: ["anderson-security", "fips140-3"],
      title: "What cryptography is for, and what it never fixes",
      minutes: 16,
      summary:
        "Four jobs, one threat model, and the long list of failures that are not the algorithm's fault: keys, randomness, implementation and protocol.",
      body: `Cryptography does four jobs, and it is worth being able to name them separately because most broken systems confuse them:

- **Confidentiality** — nobody without the key can read it.
- **Integrity** — nobody without the key can change it unnoticed.
- **Authenticity** — it came from someone who holds the key.
- **Freshness** — it is the message from now, not one replayed from last year.

A cipher alone gives you the first. The moment you need the other three you are no longer buying a primitive, you are designing a protocol, and that is where the work is.

## It protects data in transit and at rest. Never data in use

A device with the key in RAM and an attacker with code execution is not protected, no matter how good the cipher is. Neither is a system whose key lives in the same flash image as the firmware that uses it. Cryptography raises the cost of a specific attack — reading the wire, reading the dumped flash, forging an update — and it does nothing at all about the attacker who already has your process. Anderson's framing is the useful one: security is a property of the whole system, and the crypto is one component in it. [[1]]

## The threat model is one sentence

Before you pick an algorithm, write: *who is the attacker, what access do they have, for how long, and what do they gain.* Four answers, one sentence each. "Someone with a logic analyser on the SPI bus for ten minutes, who wants the firmware" leads to a completely different design from "someone with the device for a week, who wants the keys".

Skip that sentence and you will implement something impressive that answers a question nobody asked.

## Kerckhoffs still applies

The system must be secure when the algorithm is public and only the key is secret. On a bench this is not philosophy: the firmware is dumpable, the binary is readable, and any scheme that depends on the attacker not knowing how it works is already broken. Custom ciphers, obfuscated constants and "we changed the S-box" are all the same mistake.

## Where it actually breaks

Almost never the primitive. In field failures, the causes repeat:

- **Key management.** One key for everything, the same key in every unit, keys in source control, keys that never rotate.
- **Randomness.** A DRBG seeded at first boot with no entropy, so every device generates the same key.
- **Implementation.** A comparison that returns early, a table indexed by a secret, a debug port left enabled.
- **Protocol.** A nonce that repeats after reboot, a message with no binding to its context, an update with no anti-rollback.
- **Compliance mistaken for security.** A certified module inside an uncertified design still leaks; FIPS 140-3 tells you how a module was validated, not whether your system is safe. [[2]]

The rest of this course is those five, in that order of frequency.

## Exercise

Take a device you work on and write the four-sentence threat model. Then list every key it holds, where each one lives, and who can read it. Most people find at least one key they cannot account for.`,
    },
    {
      id: "crypto-02",
      sources: ["fips197", "sp800-38a"],
      title: "Block ciphers and modes: from ECB to GCM",
      minutes: 22,
      summary:
        "AES is a permutation of 128-bit blocks. Modes turn that into a message cipher, and every mode fails in a different, specific way.",
      body: `AES takes 128 bits in and gives 128 bits out under a key. That is the whole primitive: a keyed permutation, ten to fourteen rounds of substitution, shifting and mixing. The details are in FIPS 197 and you should read them once, because the structure explains the side channels later. [[1]]

A block cipher on its own cannot encrypt a message longer than 16 bytes. That is the mode's job, and the mode is where the mistakes are.

## ECB: the one that leaks structure

Electronic codebook encrypts each block independently. Identical plaintext blocks become identical ciphertext blocks, so an attacker with no key learns which parts of the message repeat, and whether two messages share a prefix. The famous demonstrations — the encrypted penguin, the ECB-encrypted payroll database — are not cartoons, they are the failure mode.

ECB has no IV and no integrity. There is no case in which it is the right choice for data.

## CBC: chaining, and the padding problem

Cipher block chaining XORs each plaintext block with the previous ciphertext block before encrypting, so identical plaintext blocks no longer match. Two requirements follow:

- **The IV must be unpredictable**, and different for every message under the same key. A fixed IV makes the first blocks of two messages comparable; a predictable one enables chosen-plaintext attacks.
- **Padding is an oracle.** CBC needs the message padded to a block boundary, and any implementation that says "bad padding" differently from "bad MAC" hands an attacker a decryption oracle. Bleichenbacher-style attacks and the POODLE family all live in that difference.

CBC gives confidentiality only. It says nothing about whether the ciphertext was modified.

## CTR: a stream cipher from a block cipher

Counter mode encrypts successive counter values and XORs the result with the plaintext. It needs no padding, parallelises, and turns the block cipher into a keystream. It also has the property that defines every stream cipher: **reuse the keystream and the attacker XORs the two ciphertexts to get the XOR of the plaintexts**, which for structured data is most of the way to reading both.

CTR is malleable: flip a bit in the ciphertext and the same bit flips in the plaintext. Confidentiality only, again.

## GCM: authenticated encryption, with a nonce that must never repeat

Galois/Counter Mode pairs CTR encryption with GHASH authentication, producing a tag. It is the default choice on modern hardware because it is fast and gives you confidentiality and integrity in one pass. [[2]]

The catch is total: **the IV must be unique per key, forever.** Reuse a 96-bit nonce and you do not just lose confidentiality, you hand the attacker the authentication key H, which means they can forge. NIST's document sets hard limits on how many messages and how many blocks a single key may process — those are not suggestions, they are the boundary of the security proof.

## What to ship

- **AES-GCM** with a 96-bit nonce from a counter that never repeats per key, or **ChaCha20-Poly1305** where AES is not accelerated.
- **A nonce policy you can write down**: where it comes from, what happens across reboot, and what enforces it in code.
- **Never** a bare mode with a separate MAC you assembled yourself.

The next lesson is why that last rule exists, and the first lab lets you watch all four modes fail.`,
    },
    {
      id: "crypto-03",
      sources: ["fips180", "fips198", "rfc8439"],
      title: "Hashes, MACs, and authenticated encryption",
      minutes: 18,
      summary:
        "What a hash promises, why SHA-256(secret || message) is a vulnerability, and how to combine encryption and authentication without inventing a scheme.",
      body: `A cryptographic hash maps any input to a fixed-size output and promises three things:

- **Preimage resistance** — given the digest, you cannot find an input that produces it.
- **Second preimage resistance** — given an input, you cannot find a different one with the same digest.
- **Collision resistance** — you cannot find any two inputs with the same digest.

Collision resistance is the strongest and the first to fall: birthday attacks mean a 256-bit hash gives about 128 bits of collision resistance. SHA-2 and SHA-3 are both fine for new work; MD5 and SHA-1 are not, and "it is only used for integrity" is not a defence. [[1]]

## A hash is not a MAC

The most common construction mistake in firmware is \`SHA256(secret || message)\` as an authenticity tag. It looks like a MAC and is not one, because of **length extension**: given the digest of an unknown message, an attacker can compute the digest of that message plus appended data, without the secret. The Merkle-Damgård construction, which SHA-256 uses, makes that arithmetic.

The fix is HMAC, which wraps the hash with two keyed passes and closes the extension path. [[2]] On modern targets you should not be assembling this at all: use the platform's HMAC, or an AEAD that does the whole job.

## Encrypt-then-MAC, or better, AEAD

If you must combine primitives, the only order that is safe is **encrypt, then MAC the ciphertext and the associated data**. MAC-then-encrypt exposes the decryption to unauthenticated ciphertext, which is where padding oracles come from.

The better answer is to not combine anything: use an AEAD. AES-GCM and ChaCha20-Poly1305 both produce ciphertext plus a tag over the ciphertext and optional associated data, in one call, with one key. [[3]] Associated data is the feature people forget: it lets you authenticate a header, a device ID or a message counter **without encrypting it**, which is exactly what a protocol needs.

## Comparison is part of the primitive

A tag check that returns at the first mismatching byte leaks how much of the tag was right, which is enough to forge byte by byte. Compare in constant time, over the full length, accumulating differences rather than branching. This is one line of code and it is the difference between an authenticated protocol and a broken one — the constant-time lab measures exactly this.

## Hashing passwords is a different function

If you are storing a password, you want a deliberately slow, memory-hard KDF: Argon2, scrypt or PBKDF2 with a real iteration count. A fast hash is the wrong tool, and its speed is the vulnerability.

## Exercise

Open a firmware image you have and search for hash constants, or for a comparison loop over a tag. If you find a \`memcmp\` on a MAC, that is a finding — write it up as one, with the attack and the one-line fix.`,
    },
    {
      id: "crypto-04",
      sources: ["sp800-56a", "fips186", "rfc8017"],
      title: "Public key: exchange, signatures, and padding",
      minutes: 20,
      summary:
        "Two one-way problems, two uses, and the three classic failures: a static exchange with no forward secrecy, a reused signature nonce, and a padding oracle.",
      body: `Public key cryptography rests on problems that are easy one way and hard the other. RSA: multiplying two large primes is easy, factoring the product is not. Elliptic curves: multiplying a point by a scalar is easy, recovering the scalar is not. That asymmetry gives you two capabilities, and they are not interchangeable:

- **Key establishment** — two parties derive a shared secret an observer cannot compute.
- **Digital signatures** — anyone can verify that the holder of a private key produced a message.

RSA is still everywhere in legacy firmware, at 2048 or 4096 bits. Elliptic curves (P-256, Ed25519) give equivalent security at a fraction of the size and compute, which matters on a microcontroller. [[1]]

## Key exchange: ephemeral or nothing

Diffie-Hellman and ECDH let both sides compute the same secret without sending it. The critical design question is whether the private keys are **ephemeral** — generated per session and thrown away. [[2]]

- **Ephemeral-static (ECDHE)** gives **forward secrecy**: recording today's traffic does not help you when the long-term key leaks next year.
- **Static-static** gives none. One key compromise decrypts every recorded session, forever.

Neither authenticates anybody by itself. Without a signature or a pre-shared secret binding the exchange to an identity, an attacker in the middle completes two exchanges and reads everything. "The channel is encrypted" is not the same claim as "the channel is encrypted to the right device".

## Signatures: the nonce that leaks the key

ECDSA signs with a per-signature random value. If that value repeats — or is predictable — the private key falls out of two signatures by simple algebra. This is not theoretical: it is how the PlayStation 3 signing key was recovered, from a constant nonce. EdDSA derives the nonce deterministically from the key and message, which removes the class of failure; if you are on ECDSA, the nonce source is part of your threat model. [[3]]

## Padding: where RSA actually breaks

Textbook RSA is deterministic and malleable, so real use adds padding, and padding is where twenty years of attacks live. PKCS#1 v1.5 encryption is broken by Bleichenbacher's oracle: any distinguishable response to a malformed padding lets an attacker decrypt, one bit at a time, with a few thousand queries. OAEP is the fix, and constant-time error handling is the other half. [[4]]

Modern practice: do not encrypt with RSA at all. Use it to sign, or use ECDH to establish a symmetric key and encrypt with an AEAD.

## Certificates and pinning on a device

A signature is only as good as the key you verified it against. On a device that means a root public key burned into the boot ROM, and a decision about what happens when that key is wrong or when a certificate expires in a unit that has no clock. Pinning a root key is normal; pinning a leaf certificate is how fleets brick themselves.

## Exercise

For each public key operation in your design, write down: what it establishes, whether the key is ephemeral, what authenticates it, and what happens on failure. If any answer is "nothing", that is the next finding.`,
    },
    {
      id: "crypto-05",
      sources: ["sp800-57", "sp800-108"],
      title: "Key management on a device",
      minutes: 20,
      summary:
        "One master, many derived keys, and a storage problem that recurses. Provisioning, labels, rotation, revocation and the debug port nobody counted as a key path.",
      body: `Key management is the part of cryptography that has no equations and causes most incidents. The vocabulary is worth adopting from SP 800-57, because it forces you to answer questions you would otherwise skip: what a key is for, how long it may be used, and what state it is in. [[1]]

## One master, many derived keys

You should not have a key per purpose stored in flash. You should have one **master key** per device and derive everything else from it with a KDF:

\`\`\`text
k_enc   = HKDF(master, label="enc",  context=device_id || key_version)
k_mac   = HKDF(master, label="mac",  context=device_id || key_version)
k_store = HKDF(master, label="store",context=device_id || key_version)
\`\`\`

Two rules make this work. The **label** must name the purpose, so a key used for one thing can never be valid for another. The **context** must bind the derivation to this device and this key version, so a stolen key from one unit does not decrypt another's data. The counter-mode KDF with a label and context string is the shape SP 800-108 standardised and HKDF formalised. [[2]]

Derivation also gives you rotation for free: change \`key_version\`, derive a new set, keep the old version's key available for decryption until the data ages out.

## Where the master lives

- **OTP fuses or a secure element** — good, and unchangeable, which is its own problem.
- **Encrypted flash, with the encryption key stored in flash** — this is not storage, it is a loop. Something has to be outside the loop.
- **Derived from a device-unique secret at manufacture** — good, if the secret is unique and the derivation is not reversible.
- **The same constant in every unit's image** — a fleet-wide compromise waiting for one dump.

Write the recursion down explicitly. Every "encrypted" storage story terminates in something that is not encrypted, and that thing is your security boundary.

## Provisioning

Keys are injected at manufacture, and this is where the interesting failures are. Per-device uniqueness is the requirement; a shared key is the common shortcut. If you cannot inject per-device keys, the honest design is one where a compromised unit exposes only that unit's data — which usually means binding everything to a device identity you can revoke.

## Rotation and revocation

- **Rotate** on a cryptoperiod, or on a message count, and record which version encrypted what.
- **Revoke** by rejecting a device ID at the server. A revoked device can still compute valid ciphertexts, so revocation must be enforced where the decision is made, not on the device.
- **Version everything.** A ciphertext header with a key ID and a version is the difference between a rotation you can perform and a migration you cannot.

## The debug port is a key path

Readout protection, disabled JTAG, and a boot ROM that will not dump fuses are all key management. A perfectly derived key set behind an open SWD port is a key set in a file on someone's laptop. This is the link between this lesson and the physical-access course, and it is the link attackers actually use.

## Exercise

Write the key inventory for one device: every key, its purpose, where it lives, its cryptoperiod, and who can read it. Then mark the one you cannot rotate without a firmware update — that is the design constraint you will live with.`,
    },
    {
      id: "crypto-06",
      sources: ["sp800-90a", "fips140-3"],
      title: "Randomness: TRNG, DRBG, and boot entropy",
      minutes: 18,
      summary:
        "Why a device with no RTC generates the same key as every other unit of the same model, and what a DRBG is actually required to do.",
      body: `Every key, nonce and IV you generate is only as good as the randomness behind it. On a server that is a solved problem. On a device that boots in four milliseconds with no clock, no interrupts and no disk, it is the most reliable source of catastrophic failure in the field.

## Two components, not one

- **A TRNG** — a physical entropy source: ring oscillator jitter, avalanche noise, an uninitialised SRAM's power-up pattern. It produces unpredictable bits, slowly, and it can fail silently.
- **A DRBG** — a deterministic algorithm (CTR-DRBG, Hash-DRBG, HMAC-DRBG) that stretches a seed into a stream, reseeds periodically, and must never repeat. [[1]]

The architecture matters because they fail differently. A TRNG with a stuck output still produces bits; a DRBG seeded once and never reseeded produces a stream that is perfect until the seed is known, at which point it is entirely predictable. SP 800-90A requires health tests on the source and reseeding, precisely because "it produced bytes" is not evidence of entropy. [[1]]

## The boot problem

At first boot, a device has: no clock, no user input, no network, no disk timing, and a flash image identical to a million others. If the DRBG is seeded from anything in that list, every unit generates the **same** key.

The classic version of this is not exotic: Debian's OpenSSL was seeded from an uninitialised process ID for two years, and every key generated on affected systems was enumerable. On embedded hardware the same bug is easier to ship, because there is genuinely nothing to seed from.

What actually works:

- **A hardware entropy source with health tests**, used to seed the DRBG at boot.
- **A per-device secret injected at manufacture**, mixed into the seed. Even weak physical entropy plus a unique secret beats strong entropy shared by the fleet.
- **A persisted DRBG state** in protected storage, so a reboot does not restart the stream.
- **Blocking** until the pool has enough entropy, or refusing to generate keys. "Generate anyway" is how you get a fleet with one key.

## Nonces are randomness too

A counter is a fine nonce if it is persisted and never rewinds across reboot. A random nonce is fine if the generator is real. What fails is a counter reset to zero at every boot (reuse on the first message of every session) and a "random" nonce from a DRBG seeded with a constant.

## How to test it

The practical test is not a statistical suite. It is:

1. Flash two devices with the same image, first-boot both, and compare the keys they generate. They must differ.
2. Power-cycle one device a hundred times and compare the first nonce of each boot. They must all differ.
3. Pull the entropy source (or ground it) and confirm the device refuses rather than proceeding.

A statistical test on a single stream proves very little. A comparison across devices proves the thing you care about.

## Exercise

Take a device you can flash. Dump the first 32 bytes of key material it generates at first boot, on two units, and diff them. Then do it after a hundred power cycles on one unit. Write down what the generator is seeded from, and what happens when that source is absent.`,
    },
    {
      id: "crypto-07",
      sources: ["kocher-1999", "mangard-paa"],
      title: "Implementations leak: timing, cache and power",
      minutes: 22,
      summary:
        "The algorithm is public and the key is secret, but the code that runs it is physical. Early exits, secret indices and S-box lookups all report the key.",
      body: `A correct implementation of AES is not a secure implementation of AES. The mathematics is fine; the machine executing it takes time, touches memory and draws current, and each of those is a channel that reports something about the key.

## Timing

Kocher's 1996 result is still the clearest demonstration: if the time an operation takes depends on the secret, the timing is a function of the secret, and enough measurements invert it. [[1]]

Three patterns cover most real code:

- **Early exit.** \`memcmp\` returns at the first differing byte. Timing tells the attacker how many leading bytes were right, and the secret falls one byte at a time.
- **Data-dependent branches.** \`if (bit) { ... }\` on a secret bit, or a square-and-multiply loop that skips a multiply for a zero bit.
- **Secret-indexed memory.** A table lookup where the index is key material — the AES S-box being the canonical case. The address itself is the leak, through the cache.

## Cache

A table lookup whose index depends on the key leaves the cache in a state that depends on the key. An attacker on the same core measures which lines were touched, or times their own accesses, and recovers the index. This is why table-based AES (T-tables) is considered dangerous on shared hardware, and why hardware AES, bitsliced implementations and constant-time S-box constructions exist.

## Power

Every gate switches with a current that depends on its inputs. Correlation power analysis collects traces, guesses a key byte, models the S-box output's Hamming weight, and correlates the guess against the measured current. The correct guess correlates; the other 255 do not. [[2]] The same logic applies to electromagnetic emissions, and the countermeasures are the same two families: **hiding** (randomise the power, add noise, shuffle operations) and **masking** (split every secret value into shares so no single value ever exists in the hardware).

This is the physical link between this course and the side-channel course, and it is why the side-channel labs exist.

## Writing constant-time code

In C, the rules are short and absolute:

- **No branch on secret data.** Replace \`if (a > b)\` with arithmetic that computes the answer unconditionally.
- **No secret-dependent index.** Either avoid the table or scan all of it and select with arithmetic.
- **No variable-length loops** whose length depends on the secret.
- **Check the assembly.** Optimisers reintroduce branches, vectorise loops into early exits, and turn a careful compare into \`memcmp\`. Read what the compiler emitted, and use a leakage test on the real target.

## Verifying it

Two tools worth knowing: a **leakage test** that runs an implementation on random inputs and checks whether timing correlates with the input (the dudect approach), and a **scope** on the actual device. The first catches the branch you missed; the second catches everything, including the things you did not model.

## Exercise

Find one comparison of a secret in code you own. Look at the disassembly, not the source. If the loop exits before reading all bytes, rewrite it to accumulate differences and re-check the disassembly. Then run the constant-time lab and see how few traces it takes to recover a byte.`,
    },
    {
      id: "crypto-08",
      sources: ["anderson-security", "sp800-193"],
      title: "Attacking the protocol, not the primitive",
      minutes: 18,
      summary:
        "Replay, reflection, downgrade and missing binding: the failures that survive a perfect cipher. Plus the boot chain that has to hold before any of it matters.",
      body: `You can use AES-GCM correctly and still have a system an attacker walks through. The primitive protects a message; the protocol decides what a message means, who may send it, and whether it is new. Most real compromises happen in that second layer.

## The four questions for every message

1. **Can it be replayed?** A valid "unlock" or "dispense" command captured once and sent again must not work. The answer is a counter or a nonce the receiver tracks, and it must be inside the authenticated data.
2. **Can it be reflected?** If the device accepts its own output as a command, an attacker can bounce messages between two parties. Direction bytes in the associated data close it.
3. **Can it be downgraded?** If the handshake allows "version 1 with no authentication", an attacker will choose that. Version and algorithm must be authenticated, and old versions refused.
4. **Is it bound to its context?** A ciphertext valid for device A must be invalid for device B, and a message valid in one session must be invalid in another. That is what associated data is for, and it is why AEAD without AAD is often a half-finished protocol.

## Authenticated encryption does not authenticate the situation

A tag proves the ciphertext was made by a key holder. It does not prove the message is fresh, that it belongs to this device, or that it was meant for this command. All three are your job, and all three are one line of associated data if you do them before shipping.

## Secure boot is a chain, and the chain has a root

Before any of this matters, the code running must be the code you signed. The chain is: an immutable root of trust (boot ROM or a fuse-held public key) verifies the first stage, which verifies the next, down to the application. Two properties are non-negotiable:

- **Rollback protection.** A signature over an old, vulnerable version is still a valid signature. A monotonic counter or fuse-held version number is what stops the attacker reinstalling it. [[2]]
- **Recovery without a bypass.** A recovery path that accepts unsigned images is a signature check you can skip, and attackers find it.

The firmware-resiliency guidance is the vocabulary for this: protected recovery, and the assumption that the first thing an attacker tries is the update path.

## The update server is part of the attack surface

Signature checks do not help if the server hands out the wrong image, or if the manifest's version field is unauthenticated. Sign the manifest, verify it before parsing the payload, and keep the version counter in the signed part.

## How to test a protocol

Write the message list. For each message, ask the four questions above, and then ask one more: **what does the receiver do on failure, and can the attacker observe that difference?** Distinguishable errors are oracles. Then try the attacks: capture and replay, swap a field between two messages, truncate, reorder, feed device A's message to device B, and downgrade the version field.

If you cannot break it in an afternoon with the protocol written down, you have probably covered the four questions. If you can, you have found the thing the primitive was never going to protect.

## Exercise

Take one message from a protocol you own and answer the four questions in writing. Then change one field in a captured message and see whether the device rejects it, and whether the rejection is distinguishable from a valid-but-stale message.`,
    },
    {
      id: "crypto-09",
      sources: ["fips203", "sp800-57"],
      title: "Post-quantum migration and the update problem",
      minutes: 18,
      summary:
        "Shor breaks public key, Grover halves symmetric margins, and the migration is constrained by boot ROMs you cannot reflash and packets you cannot grow.",
      body: `The quantum threat is not symmetric across the field, and getting the categories right saves a lot of wasted work.

- **Shor's algorithm** breaks RSA, Diffie-Hellman and elliptic-curve cryptography outright. Not weakened: broken, given a large enough machine.
- **Grover's algorithm** gives a quadratic speedup on brute force, which means a 128-bit symmetric key behaves like 64-bit against an ideal quantum attacker. The fix is trivial: use 256-bit keys and 256-bit hashes, and the margin is comfortable.
- **Hashes and symmetric ciphers are not the problem.** AES-256, SHA-256 and SHA-3 are fine.

So the migration is specifically about public key: key establishment and signatures.

## Harvest now, decrypt later

An adversary who records traffic today and decrypts it when the hardware arrives does not need a quantum computer now. That turns the migration into a schedule problem rather than a research problem: any data that must stay secret for longer than the migration takes is already exposed if it is protected by classical key exchange.

The practical consequence: **forward secrecy is not enough by itself**. Ephemeral ECDH protects recorded sessions only until the curve is broken, and a recorded session can be attacked retroactively.

## What replaces it

NIST standardised the first algorithms in 2024. **ML-KEM** (FIPS 203) for key encapsulation, and lattice-based signature schemes alongside it. [[1]] The engineering characteristics matter more than the mathematics:

- **Larger keys and ciphertexts.** ML-KEM-768 public keys are over a kilobyte and ciphertexts around a kilobyte, against 32-byte curve points. That affects packet sizes, flash budgets, RAM, and any protocol with a tight frame limit.
- **Different failure modes.** Lattice schemes have decryption-failure behaviour that must be handled in constant time, and side-channel resistance is a live research area rather than a settled one.
- **Hybrid deployment is the answer.** Run a classical exchange and a post-quantum one together, and combine the secrets, so the channel is safe if either holds. This is what TLS deployments did first, and what device protocols should do.

## Why the migration is hard on embedded

- **The root of trust is immutable.** A public key burned into a boot ROM in 2019 cannot be swapped for a lattice key. Either the ROM verifies a key that can be updated by a signed manifest, or the device is stuck.
- **The update path is the migration path.** If the fielded fleet cannot be updated, the migration plan is a hardware plan, and the schedule is a procurement schedule.
- **Crypto agility is the actual deliverable.** Algorithm identifiers in the manifest, versioned keys, and a build that can ship either suite. Devices that hard-coded "RSA-2048" into the boot chain are the ones that cannot move.

## A migration plan you can defend

1. **Inventory** every public-key operation: where, with what key size, protecting what data, with what lifetime.
2. **Classify by exposure**: long-lived secrets first, session-only traffic second, signatures last (they are forgeable retroactively but not decryptable).
3. **Go hybrid first**, on the update channel and the session establishment.
4. **Raise symmetric margins** to 256 bits now; it is cheap and it closes the Grover question.
5. **Build the agility** into the manifest and the key store, then you can swap the suite without a hardware revision.

## Exercise

List every public-key operation in one product and mark each one as decryptable-retroactively, forgeable-retroactively, or neither. Then mark which of them you could change with a firmware update alone, and which need new hardware. The second list is your real deadline.`,
    },
  ],
};