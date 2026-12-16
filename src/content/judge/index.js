import { PYTHON_TRACK } from "./python";
import { PYTHON_MORE } from "./python-b";
import { C_TRACK } from "./c";
import { C_MORE } from "./c-b";
import { CPP_TRACK } from "./cpp";
import { CPP_MORE } from "./cpp-b";
import { ASM_TRACK } from "./asm";
import { ASM_MORE } from "./asm-b";
import { JUDGE_PROJECTS } from "./projects";

/**
 * How the language is used on the job, one line per opening module. Newer modules
 * carry their own `use`, so this only fills in the first batch.
 */
const TIDBITS = {
  python: [
    "Firmware triage starts as a Python script: walk the image, print every printable string, flag the header.",
    "A fault-injection campaign is a loop that resets a board ten thousand times. That loop is Python.",
    "Packet dissectors and log parsers are the same job: bytes in, fields out, no assumptions about length.",
    "The tools you will actually use, from binwalk to chipwhisperer, are Python, and you will end up patching one.",
  ],
  c: [
    "Every driver you read starts with a struct of register offsets and a set of masks: this module with vendor names.",
    "A stack overflow on a device is a pointer written past a buffer, and the debugger shows it as a corrupted return address.",
    "A packed header is how a firmware image describes itself: fixed offsets, fixed widths, no padding allowed.",
    "On a device, the parser is the attack surface: every length field in the input is a promise you should not trust.",
  ],
  cpp: [
    "The reference tooling in this field, from binwalk to ghidra plugins to LLVM passes, is C++ for the speed and the libraries.",
    "A review of a C++ tool reads for ownership, not for loops: who frees this, and on which path.",
    "RAII is why a decoder does not leak the file handle when a malformed record throws at record 40 000.",
    "`std::optional` is how a modern parser reports a bad field without a global error flag.",
  ],
  asm: [
    "Reading a boot ROM means reading exactly this: mov, cmp, syscall and an address table.",
    "Every glitch attack is described in terms of the instruction it skipped, which you can only name by reading this.",
    "The stack is where a return address lives, which is why a buffer overflow is a control-flow attack.",
    "Firmware disassembly is this language with the comments removed. The faster you read it, the faster you can tell whether a check is real.",
  ],
};

const extend = (track, more) => ({
  ...track,
  modules: [...track.modules, ...more],
  tidbits: TIDBITS[track.id] || [],
  projects: JUDGE_PROJECTS[track.id] || [],
});

export const TRACKS = [
  extend(PYTHON_TRACK, PYTHON_MORE),
  extend(C_TRACK, C_MORE),
  extend(CPP_TRACK, CPP_MORE),
  extend(ASM_TRACK, ASM_MORE),
];

export const getTrack = (id) => TRACKS.find((track) => track.id === id) || null;

export const trackExercises = (track) =>
  track.modules.flatMap((module) =>
    module.exercises.map((exercise) => ({ ...exercise, moduleId: module.id, moduleTitle: module.title }))
  );

export const getExercise = (trackId, exerciseId) => {
  const track = getTrack(trackId);
  if (!track) return null;
  for (const module of track.modules) {
    const exercise = module.exercises.find((entry) => entry.id === exerciseId);
    if (exercise) return { track, module, exercise };
  }
  return null;
};

/** A module's own field note, or the one that belongs to its position in the track. */
export const tidbitFor = (track, module, index) =>
  module.use || track.tidbits[index % (track.tidbits.length || 1)] || null;

const MODULES = TRACKS.reduce((n, track) => n + track.modules.length, 0);
const EXERCISES = TRACKS.reduce((n, track) => n + trackExercises(track).length, 0);
const PROJECTS = TRACKS.reduce((n, track) => n + track.projects.length, 0);

export const JUDGE_STATS = { tracks: TRACKS.length, modules: MODULES, exercises: EXERCISES, projects: PROJECTS };