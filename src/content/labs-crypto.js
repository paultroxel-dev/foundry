// The cryptography course's labs. No equipment: the bench is a cipher, a key
// schedule and a comparison loop, which is where these failures actually live.
export const CRYPTO_LABS = [
  {
    id: "crypto-modes",
    title: "Cipher Mode Autopsy",
    category: "crypto",
    simulator: "modes",
    difficulty: "Intro",
    minutes: 18,
    blurb:
      "Encrypt the same record four ways and watch what each mode leaks: repeated blocks, a shared prefix, a reused keystream, a forgeable tag.",
    brief: `You have two records, encrypted under the same key, differing in one field. The cipher is fine. The question this bench asks is what an attacker who never obtains the key can still learn.

ECB shows structure. CBC with a reused IV shows a shared prefix. CTR with a reused nonce gives away the XOR of the plaintexts, which for structured data is most of the message. GCM with a reused nonce gives away the authentication key, so the attacker does not just read, they forge.

Work the modes in order and record the leak each time. The last step is the only one that ships: a mode choice and a nonce policy you can enforce in code.`,
    objectives: [
      "See why identical plaintext blocks under ECB produce identical ciphertext",
      "Explain what an unpredictable IV buys CBC and what padding errors still cost",
      "Show that a reused CTR nonce leaks the XOR of two plaintexts",
      "Explain why GCM nonce reuse destroys integrity, not just confidentiality",
      "Write a nonce policy that survives a reboot",
      "Choose the mode and policy you would actually ship",
    ],
    steps: [
      "Encrypt the record under ECB. Count the repeated ciphertext blocks and say what an attacker learns without the key.",
      "Switch to CBC with a fresh IV and re-encrypt the same record. Count the repeated blocks now, and explain what changed.",
      "Reuse the CBC IV for the second record, which differs in one field. Record how many leading blocks are identical across the two ciphertexts.",
      "Switch to CTR and reuse the nonce. XOR the two ciphertexts and record what you recovered about the plaintexts.",
      "Switch to GCM and reuse the nonce. Record what breaks — confidentiality, integrity or both — and why the tag does not save you.",
      "Write the shipping rule: which mode, where the nonce comes from, what happens across a reboot, and what enforces it.",
    ],
    config: {},
  },
  {
    id: "crypto-keys",
    title: "Key Lifecycle Bench",
    category: "crypto",
    simulator: "keyring",
    difficulty: "Core",
    minutes: 20,
    blurb:
      "One master key, four purposes. Derive subkeys with labels and context, then see what breaks when a key is reused, shared across a fleet, or never rotated.",
    brief: `The master key is the only secret on the device. Everything else is derived from it, and the derivation is where the design either separates purposes or quietly collapses them into one key.

The bench derives subkeys from a master with a label and a context string, then reports what the key set can and cannot survive: a purpose reused, a device ID not bound, a cryptoperiod exceeded, a revocation the device ignores.

The point is the inventory, not the arithmetic. By the last step you should be able to write down every key in the system, its purpose, where it lives, how often it rotates, and who can read it.`,
    objectives: [
      "Derive purpose-separated subkeys from one master",
      "Bind derivation to a device identity and a key version",
      "Explain why one key for encryption and MAC is a design fault",
      "Rotate without losing access to old ciphertext",
      "State what revocation requires, given the device can still compute valid ciphertext",
      "Write a key inventory that survives an audit",
    ],
    steps: [
      "Derive two subkeys from the master with different labels. Record whether they are equal, and why the label must name the purpose.",
      "Add the device ID and key version to the derivation context. Record what changes for an attacker holding one device's flash.",
      "Use a single key for both encryption and the MAC. Record what the bench reports and why separation matters even when the primitives are different.",
      "Rotate after ten thousand messages. Record what the ciphertext header has to carry so old data still decrypts.",
      "Revoke one device. Record what the server must reject, given that the device can still produce valid ciphertexts.",
      "Write the inventory: master, purposes, storage location, cryptoperiod, who can read each.",
    ],
    config: {},
  },
  {
    id: "crypto-timing",
    title: "Constant-Time Bench",
    category: "crypto",
    simulator: "timing",
    difficulty: "Advanced",
    minutes: 22,
    blurb:
      "Two comparison loops, one secret. Measure how many traces it takes to recover a tag byte, and find the noise floor where the leak stops being visible.",
    brief: `A tag check that returns at the first mismatching byte reports how many leading bytes were correct. That is enough to forge a MAC one byte at a time, and it is one of the most common findings in firmware review.

The bench compares an early-exit loop against a constant-time one, with a noise slider standing in for a real measurement setup. Raise the noise until the difference disappears, then raise the number of trials and watch it come back — that is the attacker's trade, and it is why "it looks noisy on my scope" is not a mitigation.

Finish by writing the rule you will apply in code review, and how you would verify it: not in the source, in the assembly.`,
    objectives: [
      "Explain what an early-exit comparison leaks about a secret",
      "Measure the timing difference between two implementations",
      "See how trials and noise trade against each other",
      "Predict how the leak scales with the length of the shared prefix",
      "Name the three patterns that make code non-constant-time",
      "Write a review rule and a verification method",
    ],
    steps: [
      "Run one thousand comparisons with the early-exit loop against a secret sharing a six-byte prefix. Record the mean cycle count.",
      "Switch to the constant-time compare and run the same trials. Record the mean and the difference between them.",
      "Raise the noise floor until the difference is no longer measurable. Record the noise level at which the leak disappears.",
      "At that noise level, raise the trials until the difference returns. Record the number of trials it took.",
      "Change the shared prefix from one byte to sixteen and record how the timing signal scales.",
      "Write the review rule: what makes a comparison constant time, and how you verify it in the generated assembly.",
    ],
    config: {},
  },
];