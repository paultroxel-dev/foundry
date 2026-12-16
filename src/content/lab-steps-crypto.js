// One exercise per step in each cryptography lab.
export const LAB_STEPS_CRYPTO = {
  "crypto-modes": [
    {
      kind: "choice",
      q: "The record has four blocks, and blocks 1 and 4 are identical. What does the ECB ciphertext show?",
      options: [
        "Blocks 1 and 4 of the ciphertext are identical",
        "All four blocks are identical",
        "The blocks are identical only if the key repeats",
        "Nothing: ECB randomises each block",
      ],
      answer: 0,
      why: "ECB encrypts each block independently with the same key, so equal plaintext gives equal ciphertext. That is a structural leak, and no key length fixes it.",
    },
    {
      kind: "choice",
      q: "The same record is encrypted twice under CBC with two fresh random IVs. How do the ciphertexts compare?",
      options: [
        "They differ from the first block onward",
        "They are identical",
        "Only the last block differs",
        "The first block matches and the rest differ",
      ],
      answer: 0,
      why: "A different IV changes the input to the first block, and the chaining carries that difference through every later block. Nothing matches.",
    },
    {
      kind: "choice",
      q: "CBC is used with the same IV for two records that differ in block 2. What does the attacker see?",
      options: [
        "The first block is identical, the rest differ",
        "Every block is identical",
        "Only block 2 differs, the rest match",
        "Nothing at all",
      ],
      answer: 0,
      why: "Block 1 has the same plaintext and the same IV, so it encrypts identically. After that the chaining diverges, which is why a reused IV leaks a shared prefix rather than the whole message.",
    },
    {
      kind: "choice",
      q: "CTR is used twice with the same nonce. The XOR of the two ciphertexts equals what?",
      options: [
        "The XOR of the two plaintexts",
        "The keystream",
        "The key",
        "Zero",
      ],
      answer: 0,
      why: "C = P ⊕ KS for both messages, so C1 ⊕ C2 = P1 ⊕ P2. The keystream cancels, and for structured plaintext that XOR is most of the message.",
    },
    {
      kind: "choice",
      q: "GCM is used twice with the same 96-bit nonce. What does the attacker recover?",
      options: [
        "The authentication key, so they can forge valid tags",
        "Only the plaintext, integrity is unaffected",
        "The key, by factoring the tag",
        "Nothing: GCM detects the reuse and fails closed",
      ],
      answer: 0,
      why: "Reusing the nonce lets an attacker recover the GHASH key H from two message-tag pairs. After that they can produce ciphertexts with valid tags, so integrity is gone as well as confidentiality.",
    },
    {
      kind: "note",
      q: "Write the nonce policy you would ship: where the nonce comes from, what happens across a reboot, and what enforces it.",
      placeholder:
        "AES-GCM, 96-bit nonce from a persisted counter per key, stored in the protected key record, incremented before use, device refuses to boot rather than reusing a nonce.",
      sample:
        "A good policy names the source, the persistence, and the failure mode. The failure mode matters most: if the counter cannot be read, the device must refuse, not restart from zero.",
    },
  ],
  "crypto-keys": [
    {
      kind: "choice",
      q: "The same master key is derived twice with labels 'enc' and 'mac'. What must be true of the two outputs?",
      options: [
        "They are unrelated, and neither reveals the other",
        "They are equal, since the master is the same",
        "One is the inverse of the other",
        "They differ only in the first byte",
      ],
      answer: 0,
      why: "A KDF with distinct labels produces unrelated keys. That separation is the whole point: a key valid for one purpose must be useless for another.",
    },
    {
      kind: "choice",
      q: "Every unit ships with the same master key in its flash image. What is the consequence?",
      options: [
        "One flash dump compromises the entire fleet",
        "Nothing, as long as readout protection is on",
        "Only that unit's data is exposed",
        "The keys rotate automatically",
      ],
      answer: 0,
      why: "A shared key makes every device a path to every other device. Per-device uniqueness is the requirement; readout protection only raises the cost of the first dump.",
    },
    {
      kind: "choice",
      q: "Flash is encrypted with a key that is stored in that same flash. What protects the key?",
      options: [
        "Nothing: the loop has no outside",
        "The encryption of the key itself",
        "The readout protection on the key sector",
        "The boot ROM, if it is signed",
      ],
      answer: 0,
      why: "Every encrypted-storage story terminates in something that is not encrypted. If that something is the same medium, there is no boundary at all.",
    },
    {
      kind: "dial",
      q: "The key must be rotated after 10,000 messages. A device sends 1,000 messages a day. How many days is the cryptoperiod?",
      label: "Days",
      min: 0,
      max: 30,
      step: 1,
      unit: "days",
      target: 10,
      tol: 0,
      why: "10,000 ÷ 1,000 = 10 days. Write the cryptoperiod in messages and in time, because the two limits are enforced in different places.",
    },
    {
      kind: "choice",
      q: "Old ciphertexts must still decrypt after a rotation. What must the header carry?",
      options: [
        "The key version or ID used for that message",
        "The plaintext length",
        "The master key identifier only",
        "Nothing, the device can try every key",
      ],
      answer: 0,
      why: "Without a version in the header the receiver cannot select the right key. Trying all keys is a timing oracle and a design smell in one.",
    },
    {
      kind: "note",
      q: "Write one line of the key inventory: purpose, storage, cryptoperiod, who can read it.",
      placeholder:
        "k_store — device data at rest — derived from master, never stored — 90 days — firmware only, not readable over debug.",
      sample:
        "A useful inventory line names the purpose first and the reader last. 'Who can read it' is the question an auditor asks and the one most inventories omit.",
    },
  ],
  "crypto-timing": [
    {
      kind: "choice",
      q: "A tag comparison returns at the first differing byte. What does its timing leak?",
      options: [
        "How many leading bytes of the guess were correct",
        "The whole key",
        "The length of the tag",
        "Nothing, unless the attacker has the key",
      ],
      answer: 0,
      why: "Time scales with the matching prefix, so the attacker recovers the tag one byte at a time. No key is needed, only measurements.",
    },
    {
      kind: "choice",
      q: "Which comparison is constant time?",
      options: [
        "One that always reads every byte and accumulates the difference",
        "One that returns as soon as a byte differs",
        "One that returns as soon as a byte matches",
        "One that compares hashes of the two values",
      ],
      answer: 0,
      why: "Fixed work regardless of the data is the requirement. Comparing hashes helps only if the hash comparison is itself constant time.",
    },
    {
      kind: "dial",
      q: "An attacker recovers four bytes per 1,000 traces. How many traces for a 16-byte secret?",
      label: "Traces",
      min: 0,
      max: 8000,
      step: 100,
      unit: "traces",
      target: 4000,
      tol: 0,
      why: "16 ÷ 4 = 4 rounds of 1,000 traces. Linear recovery is why a partially-correct compare is not a partial problem.",
    },
    {
      kind: "dial",
      q: "The early-exit loop costs 40 cycles plus 6 cycles per matching byte. The secret shares a 6-byte prefix. What is the mean cycle count?",
      label: "Cycles",
      min: 0,
      max: 200,
      step: 1,
      unit: "cycles",
      target: 76,
      tol: 1,
      why: "40 + 6 × 6 = 76. The constant-time version would take 40 + 6 × 16 = 136 every time, which is the price you pay for not leaking.",
    },
    {
      kind: "choice",
      q: "Which of these is a secret-dependent memory access?",
      options: [
        "Indexing an S-box table with a key byte",
        "Reading a fixed register address",
        "Copying a buffer of fixed length",
        "Looping over all 256 table entries",
      ],
      answer: 0,
      why: "The address depends on the key, so the cache state depends on the key. Scanning all entries and selecting with arithmetic removes the dependency.",
    },
    {
      kind: "note",
      q: "Write the review rule you will apply to a comparison of secret data.",
      placeholder:
        "No branch or early exit on secret bytes, full-length read, accumulate difference, compare once at the end, and check the generated assembly.",
      sample:
        "The rule has two halves: how to write it, and how to verify it. Verification belongs in the disassembly, because the optimiser can put the branch back.",
    },
  ],
};