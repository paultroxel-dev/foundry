// Prelab reading and measurement fields for the cryptography labs.
export const LAB_EXTRAS_CRYPTO = {
  "crypto-modes": {
    prelab: `### A mode is a policy, not a setting

A block cipher is a keyed permutation of 128 bits. A mode is the decision about how to apply that permutation to a message longer than one block, and each decision trades one leak for another. The trade is not abstract: ECB leaks equality, CBC with a reused IV leaks a shared prefix, CTR and GCM with a reused nonce leak the plaintext XOR and, for GCM, the authentication key.

The reason this bench exists is that all four are *correct implementations of the primitive*. The cipher is not broken in any of them. What breaks is the policy around it, and policy is the part you can still get wrong after passing a compliance audit.

### Two requirements worth memorising

**CBC needs an unpredictable IV.** Unpredictable is stronger than unique: a counter satisfies unique but not unpredictable, and predictability enables chosen-plaintext attacks against the first block. Random per message, from a real generator.

**GCM needs a nonce that never repeats under one key, ever.** Not per boot, not per session, not per device — per key, for the life of the key. NIST's document also sets invocation limits per key, and those limits are part of the proof rather than advice.

### What you are actually buying

An AEAD gives confidentiality and integrity in one call, over the ciphertext plus optional associated data. The associated data is the feature people skip: it authenticates a header, a device ID or a counter without encrypting it, which is exactly what a protocol needs to stop a message being moved to another device or replayed into another session.

### Before you start

Write the four modes in order of how much a reused nonce costs you. Then open the bench and check whether your ordering survives contact with the numbers.`,
    measurements: [
      { label: "Repeated ciphertext blocks (ECB)", unit: "count" },
      { label: "Repeated blocks (CBC, fresh IV)", unit: "count" },
      { label: "Identical leading blocks (CBC, reused IV)", unit: "count" },
      { label: "Keystream bytes exposed (CTR reuse)", unit: "bytes" },
      { label: "Tag bytes forged (GCM reuse)", unit: "bytes" },
    ],
  },
  "crypto-keys": {
    prelab: `### The master key is the only secret

Everything else should be derived. A device that stores a key per purpose has a key per purpose to leak, rotate, provision and get wrong. A device with one master and a KDF has one thing to protect and a derivation you can reason about.

The derivation has two inputs beyond the master, and both are doing security work:

- **A label**, naming the purpose. Two purposes with the same label are one key, and that is how a MAC key ends up being valid for encryption.
- **A context string**, binding the output to this device and this key version. Without it, a key extracted from one unit decrypts another unit's data, and the fleet becomes a single target.

### Storage recurses

Encrypted flash needs a key. If that key is in the flash, there is no boundary. Every design terminates in something that is not encrypted — a fuse, an OTP region, a secure element, a secret injected at manufacture — and naming that thing is the security review. The rest is bookkeeping.

### Rotation and revocation are different problems

Rotation is a header field and a key store. Revocation is a server-side decision, because a revoked device can still compute perfectly valid ciphertexts; the only thing that stops it is the receiver refusing. Write down which side enforces what, or you will discover it during an incident.

### Before you start

Write the key inventory from memory first: every key, its purpose, where it lives, how long it is valid. Then use the bench and see how much of it you had to guess.`,
    measurements: [
      { label: "Subkeys derived from master", unit: "count" },
      { label: "Purposes sharing one key", unit: "count" },
      { label: "Devices exposing one flash dump", unit: "count" },
      { label: "Messages before rotation", unit: "count" },
      { label: "Keys with no version in the header", unit: "count" },
    ],
  },
  "crypto-timing": {
    prelab: `### The machine is part of the algorithm

A correct AES implementation is not a secure one. The code takes time, touches memory and draws current, and each of those reports something about the key. Kocher's 1996 result is the clean statement: if the time depends on the secret, the timing is a function of the secret. [[1]]

Three patterns cover most real findings:

- **Early exit** — \`memcmp\` on a tag. Time reveals the matching prefix, so the tag falls one byte at a time.
- **Secret-dependent branch** — a conditional on a key bit, or a square-and-multiply that skips a step for a zero bit.
- **Secret-indexed memory** — an S-box lookup where the index is key material, so the cache state is key material.

### Why noise is not a mitigation

Noise raises the number of traces, and traces are cheap. The bench makes that trade explicit: raise the noise until the difference disappears, then raise the trials until it comes back. An attacker with a laptop and an afternoon is not limited to a thousand measurements.

### Constant time is a property of the machine code

You can write a careful comparison and have the optimiser replace it with \`memcmp\`, vectorise it into an early exit, or fold the branch back in. The rule therefore has two halves: write it unconditionally, and read the disassembly to confirm what was emitted. Then test on the target.

### Before you start

Predict the mean cycle count of both implementations before you run anything. If your prediction and the bench disagree, one of them is teaching you something.`,
    measurements: [
      { label: "Mean cycles, early exit", unit: "cycles" },
      { label: "Mean cycles, constant time", unit: "cycles" },
      { label: "Difference", unit: "cycles" },
      { label: "Noise floor at detection loss", unit: "count" },
      { label: "Traces to recover one byte", unit: "count" },
      { label: "Bytes recovered per 1,000 traces", unit: "bytes" },
    ],
  },
};