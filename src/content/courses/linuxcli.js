// The Linux Command Line course — Foundations track. Beginner-to-fluent arc
// aimed at the terminal skills every firmware and hardware-security tool
// assumes. Lessons pour one at a time; no stub lessons ship.

export default {
  id: "linuxcli",
  track: "foundations",
  title: "Linux Command Line: From Prompt to Pipeline",
  short: "Linux CLI",
  blurb:
    "The terminal fluency every firmware and security tool assumes you already have: the shell, the file tree, permissions, streams and pipelines — taught as bench skills, not trivia.",
  level: "Intro",
  icon: "terminal",
  accent: "azure",
  prereq: "None",
  lessons: [
    {
      id: "cli-01",
      title: "The shell is a program: layers, loops and the manual",
      minutes: 18,
      summary:
        "Terminal vs shell vs console, the read-expand-execute loop, command anatomy, and reading man pages like a local.",
      sources: ["tlcl", "man-pages", "pop-os"],
      body: `The terminal is the one interface that never dies. When the desktop session corrupts, when the Raspberry Pi has no monitor, when your FPGA board exposes nothing but a USB-UART bridge — the shell is still there. Every serious firmware and hardware-security tool lives here first: flashrom, openocd, sigrok-cli, and your own deploy pipeline are all things you type. This lesson is about what the shell actually *is*, because fluency starts with an accurate model of the layers. [[1]]

## Layers, not synonyms

People say "terminal", "console" and "shell" interchangeably. They are three different things, and knowing the difference pays off the first time a debug tool misbehaves:

- The **terminal emulator** (GNOME Terminal, kitty) draws the window and relays your keystrokes through a kernel pseudo-terminal.
- The **shell** (bash, zsh, sh) is an ordinary userland program on the other end of that pseudo-terminal. It prints a prompt, reads a line, and decides what to do with it. It is not magic and not the kernel — which is why you can install, replace, and script it like any program. [[1]]
- The **console** is the historical name for the physical serial interface. On your bench, a Tigard plugged into a target's UART pins *is* a console. When a headless board panics, it is the console that catches the last words.

The kernel sits underneath all of this, providing the pseudo-terminals, the process table and the file descriptors. None of these layers trusts the others; each speaks a narrow protocol to its neighbours.

## The read–expand–execute loop

A shell session is a REPL, and its loop is worth memorising because every surprise in this course traces back to one of its steps:

1. **Read** a line at the prompt.
2. **Expand** it: globs, variables, history expansion and quotes are resolved *now*, before anything runs. When a filename with a space ruins your command, expansion is the step that got you.
3. **Execute**: the shell forks, the child becomes your program, the parent waits.
4. **Repeat**, printing the next prompt only once the child exits (unless you backgrounded it).

The shell mostly does not run your command itself — it runs a small number of builtins (\`cd\`, \`type\`, \`export\`) and launches *other programs* for nearly everything else. \`type\` tells you which you just invoked.

## Anatomy of a command line

A command is a name, then arguments; options are arguments by convention, not law:

\`\`\`
tar -cvf backup.tar src/     # both-styles options in one flag
\`\`\`

Conventions (\`-a\` short, \`--all\` long) are strong but unenforced — \`tar\` famously mixes styles. \`--help\` works almost everywhere; \`which name\` tells you *which* program file would run.

## Reading the manual like a local

\`man\` is organised into numbered sections, and the section number is half the information: section 1 is user commands, 5 is file formats, 8 is administrator commands. Compare:

\`\`\`
man 1 passwd     # the passwd *command*
man 5 passwd     # the /etc/passwd *file format*
\`\`\`

Knowing that both exist — and that section 5 exists at all — is the difference between reading documentation and being lost in it. For a bench worker, section 4 (special files) explains what \`/dev/ttyUSB0\` is. [[2]] Pop!_OS inherits the Debian manual tree, so the same sections apply on your desk. [[3]]

## Why security people live here

Automation is reproducibility, and reproducibility is evidence. A GUI action leaves no trace; a shell command *is* its own documentation. Every firmware dump, glitch campaign and capture you will run at Foundry is a command you can re-read, script, and audit — which is exactly why this course exists before the tools get serious.`,
    },
    {
      id: "cli-02",
      title: "The file tree: paths, devices and the octal triple",
      minutes: 22,
      summary:
        "Absolute vs relative paths, /dev as an API, reading ls -l, permission triples in octal, umask, and why secrets are 600.",
      sources: ["tlcl", "man-pages"],
      body: `On Linux, your Tigard is a file. So is your ChipWhisperer's serial console, the SD flash on an ESP32, and the CPU's interrupt table. "Everything is a file" is not poetry — it is an API contract, and file-tree fluency is how you operate it. [[1]] [[2]]

## The tree, the cwd, and the map in your head

The filesystem is one tree rooted at \`/\`. Every process, including your shell, carries one bookmark: its **current working directory**. \`pwd\` prints it; \`cd\` moves it. Two facts do most of the work:

- Paths starting with \`/\` are **absolute** — identical from anywhere. Paths that don't are **relative** — resolved against the cwd.
- \`.\` is here, \`..\` is the parent, \`~\` is your home.\`ls -la\` shows the hidden entries: dotfiles are hidden by convention (decades-old clutter control), not secrecy — and that distinction matters when you are auditing a compromised account, because hiding a payload as \`~/.config/whatever\` is exactly what an attacker expects you to skim past. [[1]]

## Everything is a file, even your hardware

Read the first column of \`ls -l\` anywhere in \`/dev\`:

\`\`\`
crw-rw---- 1 root dialout 188, 0 Nov 12 09:30 /dev/ttyUSB0
\`\`\`

The leading \`c\` is a **character device** — a file-like door to a driver, not a bag of bytes. Plug your Tigard in and one of these appears; unplug and it vanishes. \`d\` is a directory, \`l\` a symbolic link, \`-\` a regular file. When a flashing tool "cannot find the device", the question "does its file exist in \`/dev\`?" is the first diagnostic. [[2]]

The same philosophy extends to virtual filesystems: \`/proc\` and \`/sys\` expose kernel state as readable files — \`cat /proc/cpuinfo\`, \`/sys/class/gpio\` — which is enumeration gold on both sides of a security engagement: the same files that let you tune a target also disclose what is attached to it.

## Permissions: three triples and an octal

Every file carries a triple of triples — owner, group, others — each read/write/execute:

\`\`\`
-rw-r-----  1 paul paul 59 Dec 15 23:31 foundry.token
\`\`\`

Read that as \`rw-\` (owner) \`r--\` (group) \`---\` (others). Encode each triple in octal: r=4, w=2, x=1. \`rw-\`=6, \`r--\`=4, so the mode is **640**. \`chmod 600\` gives the owner everything and the world nothing. On directories the execute bit means *traverse*, which is why a directory you can list but not enter shows \`r\` without \`x\`.

New files get their mode from the process's **umask**, which *removes* bits: with the common 022, a new file starts 666 − 022 = 644. That is fine for a note, and catastrophically wrong for a credential — which is Foundry doctrine: keys and tokens live in \`~/.secrets/\` and \`.dev.vars\`, always \`chmod 600\`, verified, never assumed. Permission errors are the most common "the tool is broken" misdiagnosis on a bench: the tool is fine, the door is locked.

## Ownership, and the one command that overrides all of it

\`chown\` moves ownership, \`groups\` shows membership — notice \`dialout\` above, the group that grants serial-port access, and the udev rule that put your USB device into it. And then there is \`sudo\`: it does not "have permission", it *changes identity* to root, who bypasses permission bits entirely. That power is why sudo discipline is its own habit: each use should be justifiable out loud, in one sentence.`,
    },
    {
      id: "cli-03",
      title: "Streams, pipes and the exit-code contract",
      minutes: 25,
      summary:
        "The three standard streams, redirection order, pipelines as composed filters, and why every && chain is a promise about exit codes.",
      sources: ["tlcl", "man-pages", "csapp"],
      body: `A program's dealings with the world are reduced to numbered pipes: file descriptor 0 is standard input, 1 standard output, 2 standard error. Every concept in this lesson — redirection, pipes, the &&-chain that ships Foundry — is a consequence of those three numbers. [[1]] [[3]]

## Three streams, three descriptors

By convention, a program reads work from stdin (0), announces results on stdout (1), and complains on stderr (2). The shell attaches these for you: by default all three point at your terminal, which is why the distinction is invisible until the day you redirect. That day is today:

\`\`\`
./capture.sh > trace.log        # stdout goes to the file
./capture.sh 2> errors.log      # stderr goes to a different file
./capture.sh > all.log 2>&1     # stderr follows wherever stdout NOW points
\`\`\`

\`2>&1\` means "point descriptor 2 wherever descriptor 1 currently points". Order matters — it is applied left to right, so \`> all.log 2>&1\` merges correctly, while \`2>&1 > all.log\` merges stderr into the *terminal* before stdout ever moves. Appending uses \`>>\`; \`tee\` lets you watch a stream and save it simultaneously, which is how real captures get logged.

## Pipes: programs that compose

\`|\` connects one program's stdout to the next program's stdin. Each stage runs concurrently; the kernel buffers the join.

\`\`\`
strings firmware.bin | grep -i version | sort -u
\`\`\`

This composes, and composition scales: \`grep\`, \`cut\`, \`sort\`, \`uniq -c\`, \`head\`, \`wc\` are all small filters, each doing one thing well — the Unix philosophy, and the reason a 50-year-old toolchain still outscores most GUIs. [[1]] Notice what a pipeline is not: it is not a script. Stages fail *independently* and silently unless you ask about it, which brings us to the contract underneath everything.

## Exit codes are the contract

When a program dies it leaves one number behind: 0 for success, anything else for failure. \`$?\` reads it. The shell builds on that single bit of honesty:

\`\`\`
./validate.sh && git commit -m "passes"     # commit ONLY if validate exits 0
./flash.sh || echo "FLASH FAILED - check Vcc"
\`\`\`

Now the war story that became Foundry doctrine. A validation gate once ran inside a heredoc'd Python script; the Python script exited nonzero, but the \`&&\` chain around it kept walking, and a commit sailed through a *failed* validator. The shell was not buggy — the exit code never propagated out of the script boundary. The fixes, in increasing strength:

- Put each gate on the chain directly, so its exit code *is* the chain's input.
- Never bury a gate inside another script that eats its exit code.
- For pipelines, \`set -o pipefail\` in a script makes failure anywhere in a pipe fatal — otherwise the pipeline reports only the *last* stage's health.

Treat every \`&&\` you type as a promise that the left side actually told the truth. When a chain "mostly worked", the exit-code contract broke somewhere; audit the committed tree before trusting the result.

## Pipelines as forensic evidence

The security habit: pipeline outputs are cheap, timestampable evidence. \`dmesg | tail -20\` after plugging a board tells you what the kernel thinks arrived. \`hexdump -C dump.bin | head\` proves the dump is not empty. \`xargs\` turns a list of files into a fleet of commands. A pipeline you can re-run from your shell history is an experiment another person can reproduce — and reproducible is the difference between a claim and a finding.`,
    },
  ],
};
