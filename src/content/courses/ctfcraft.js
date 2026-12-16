export default {
  id: "ctfcraft",
  track: "analysis",
  title: "CTF Craft: Solving Under Pressure",
  short: "CTF Craft",
  blurb:
    "The meta-skill. Recon in the first ten minutes, the patterns behind hardware and firmware challenges, the encoding traps, and how to write it up so it counts.",
  level: "Core",
  icon: "flag",
  accent: "violet",
  prereq: "None, but the other tracks help",
  lessons: [
    {
      id: "ctf-01",
      sources: ["practical-re", "practical-iot"],
      title: "The first ten minutes",
      minutes: 11,
      summary: "A fixed opening routine that prevents the two classic ways to lose an hour.",
      body: `Two ways to waste an hour in a challenge: attacking the wrong layer, and not writing down what you already know.

## The routine

1. **Read the brief twice.** Every challenge tells you the layer. "The device" means hardware, "the file" means firmware, "the trace" means side channel. Words like "offset", "canary", "baud" are not decoration.
2. **Inventory the artefacts.** File type, size, hashes, strings, entropy. Four commands, two minutes.
3. **Write the goal in one sentence.** "Recover the 16-byte key" or "find the byte that makes the check pass". If you cannot write it, you have not understood the challenge.
4. **Find the cheapest possible path.** Is there a hint in the strings? Is the flag stored in plaintext somewhere? Is the check trivially bypassed? Try the boring thing first.
5. **Set a 20-minute timer.** When it fires, change approach deliberately rather than grinding the same idea.

## What to write down

A scratch file with: the artefact hashes, every offset you have identified, every hypothesis and whether it survived. This is not bureaucracy. The moment you switch approach, the earlier work becomes invisible to your own memory, and you will redo it.

## The trap of the wrong layer

You spend forty minutes writing a Python script to brute-force a key when the actual answer was in \`strings\` output on line 12. This is the most common failure in competition, and it is caused by starting with the tool you like rather than the tool the challenge asks for.

## Reading the flag format

Most competitions use \`flag{...}\` or a fixed prefix. If you find something that looks like a flag but does not match the format, you have found a decoy or a partial. Check the format before you submit, and read it out loud character by character when you type it. Typos cost more points than any technique.

## Exercise

Take any challenge in the arena and do only steps 1 to 3. Do not solve it. Write the one-sentence goal. You will find the solve is faster next time you sit down.
## Hash, identify, then read

Before any cleverness: hash the artefact, run \`file\` on it, and pull printable strings with lengths. A surprising number of hardware challenges hand you a firmware image whose banner string contains the flag path, and a surprising number of "encrypted blob" challenges are a gzip stream with a two-byte header. [[1]]

## Record the artefact identity

Keep the hash in your notes and work on a copy. Every hour you spend on a mutated file is an hour you cannot reproduce, and reproduction is the difference between a solve and a story. [[2]]
`,
    },
    {
      id: "ctf-02",
      sources: ["practical-re", "ieee1149"],
      title: "Hardware and firmware challenge patterns",
      minutes: 12,
      summary: "The six shapes almost every embedded challenge takes, and the first move for each.",
      body: `**1. The unencrypted image.** A firmware blob with a filesystem inside. First move: \`binwalk\`, extract, read the init script. The flag is usually a file or a string in a binary.

**2. The hardcoded check.** A binary that compares input against a constant. First move: find the comparison, read the constant. In an emulator, hook \`strcmp\` and print both arguments.

**3. The XOR layer.** A blob that is not compressed and not encrypted but will not parse. First move: entropy per byte offset, look for a repeating key, try single-byte brute force and score for printable output.

**4. The buffer overflow.** A service or a binary that copies input without bounds. First move: find the offset to the return address, then decide whether you need a shell or just a bypass.

**5. The protocol puzzle.** A capture on a bus or a serial log. First move: identify the framing (start bit, sync byte, length field), then decode by hand for one message before writing any code.

**6. The side-channel trace.** A set of traces plus the plaintexts. First move: average them, look for a repeatable shape, then run a single-byte correlation on byte 0.

## The meta-pattern

Every one of these has a **verification step that is cheaper than the attack**. Before you write the exploit, find the one observable that tells you it worked. A flag string, a shell prompt, a specific error code. Challenges are designed so that the verification is obvious once you look for it, and invisible if you do not.

## Time allocation

On a firmware challenge, expect 20% of the time on acquisition and 80% on analysis. On a side-channel challenge, invert it. Budget accordingly, and do not start the expensive half until the cheap half has told you it is worth it.

## Exercise

Classify all eight challenges in the arena into these six shapes before you open any of them. Then solve the one whose shape you recognise least.
## The six shapes, and the first move for each

**A port that answers.** Connect, read the banner, try the obvious commands, then look at what the parser does with a long line. **An encrypted blob with a known plaintext.** XOR the first block against the expected header and see whether the key repeats. **A memory dump.** Find the stack, find the return address, subtract. **A signed image.** Check which bytes are covered by the signature before looking for a bypass. **A timing gate.** Measure the comparison yourself; a byte-by-byte early exit shows up as a staircase. **Physical access.** Look for the port the vendor left enabled for manufacturing. [[1]]

## What to do when you are stuck

Write down the last thing you proved, not the last thing you tried. Then ask which assumption that proof depends on. Almost every long stall is a wrong assumption about the format, and almost every quick solve is a correct one about the parser. [[2]]
`,
    },
    {
      id: "ctf-03",
      sources: ["fips197", "rfc8439"],
      title: "Encoding and crypto traps",
      minutes: 12,
      summary: "The five transformations that disguise plaintext, and how to spot each in seconds.",
      body: `Ninety percent of "crypto" in a CTF is encoding, not cryptography. Recognise the alphabet and you are done.

**Base64.** Mixed case plus \`+\` and \`/\`, often ending in \`=\`. Length is a multiple of four. Decode, and if the output is still printable, decode again.

**Hex.** Only \`0-9a-f\`. Length is even. \`xxd -r -p\` or a two-line Python snippet.

**Base32.** Uppercase plus \`2-7\`, padded with \`=\`. Looks like a serial number.

**ROT13 and Caesar.** Plain English letters, but the words are wrong. Shift every letter by n and look for a dictionary hit.

**XOR with a repeating key.** The output looks like noise, but the entropy is not uniform and the key length shows up as a periodic spike in the index-of-coincidence. Try key lengths 1 to 16, then solve each column as a single-byte XOR.

\`\`\`python
def xor(a, b):
    return bytes(x ^ y for x, y in zip(a, b * (len(a) // len(b) + 1)))
\`\`\`

## The tells

- Printable after decoding means it was encoding, not encryption.
- A key that is a word or a short phrase means it was a puzzle, not a cipher.
- A key that is 16 or 32 random bytes means it is real AES and the vulnerability is elsewhere: a reused nonce, a padding oracle, or the key sitting in the firmware.

## Real crypto in a CTF

When it is genuine, the bug is almost never in the primitive. It is a mode misuse: ECB leaking structure, a fixed IV, a nonce reused across messages, or a MAC that is verified with \`==\` on a string so it can be guessed byte by byte. Look at how the crypto is *used*, not at the algorithm.

## The discipline

Try the cheap transforms first, in order of cost: hex, base64, base32, rot, single-byte XOR, repeating XOR. Each takes under a minute. The expensive analysis comes only after all six fail, and by then you know something important: the challenge is genuinely cryptographic, and you should be looking at usage rather than at the primitive.

## Exercise

Write one script that tries hex, base64, base32 and rot13 on an input and prints every result that is mostly printable. You will use it in every single competition.
## Five transformations, in the order they appear

**Single-byte XOR.** One key over the whole buffer, visible as a flat frequency distribution. **Repeating-key XOR.** A key shorter than the data, found by index-of-coincidence or by trying lengths until the output prints. **Base64 and its cousins.** Printable by construction, so the giveaway is the character set and the trailing padding, not the content. **ECB patterns.** Identical plaintext blocks produce identical ciphertext blocks, so repeated structure survives encryption. [[1]]

::widget xor::

## Crypto traps worth recognising

AES is a permutation, not a mode: the mode decides whether patterns survive. ECB leaks block equality, CBC leaks a prefix relationship on a fixed IV, and a stream cipher leaks everything the moment a nonce repeats, which is why nonce handling is where real implementations fail. [[1]] [[2]]
`,
    },
    {
      id: "ctf-04",
      sources: ["practical-re"],
      title: "Writeups, and why they are the point",
      minutes: 10,
      summary: "The habit that turns a solved challenge into transferable skill.",
      body: `A writeup is not a formality. It is the step where a lucky solve becomes a repeatable method, and it is the only artefact that survives the competition.

## The five sections

1. **The brief, restated.** What were you given, and what were you asked for.
2. **Recon.** What you learned in the first ten minutes, including the dead ends.
3. **The hypothesis that worked.** One sentence, stated before the method.
4. **The method.** Enough detail that a competent reader can reproduce it. Commands, offsets, parameters.
5. **What you would do differently.** The honest part, and the part that makes you better.

## Include the failures

The dead ends are the most valuable content for a reader and for you. "I assumed it was AES because the blob was 16-byte aligned, which cost forty minutes" teaches more than the successful path does. It also protects you: the next time you see a 16-byte-aligned blob, you will check the entropy first.

## Write it immediately

Within an hour, while the details are still in your hands. The offsets, the exact command, the parameter that finally worked: these evaporate. A writeup written the next day is a summary; a writeup written the same hour is a recipe.

## For hardware and side-channel work

Include the physical setup. Probe position, trigger source, sample rate, number of traces, supply voltage. Without those, the result is not reproducible, and an irreproducible result is a claim rather than a finding. This is the same standard a professional assessment is held to, and it is why the writeup habit is the best preparation for real work.

## The compounding effect

Twenty writeups is a personal reference library that no course can give you. When a new challenge looks like nothing you have seen, you will find the pattern in your own notes. That is the actual skill this whole track is building.

## Exercise

Write up the last challenge you solved, including two dead ends. Then read it a week later and see whether it still makes sense. That test is the only one that matters.
## The shape of a writeup that teaches

State the artefact and its hash, then the observation that opened the problem, then the method, then the result. The observation is the part people leave out and the only part that transfers. A writeup that lists commands without saying why the first one was chosen is a transcript, not a lesson. [[1]]

## Reproducibility is the test

If a reader cannot repeat your solve from the writeup and the artefact, the writeup is wrong even when the answer is right. Include versions, offsets, and the exact bytes you matched on. That discipline is also what makes your own notes usable six months later, which is the real reason to keep them.
`,
    },
  ],
};