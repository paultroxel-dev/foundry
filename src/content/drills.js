import { DRILLS_MORE } from "./drills-more";
import { DRILLS_AI } from "./drills-ai";

const rnd = (n) => Math.floor(Math.random() * n);
const hex = (n, w = 2) => n.toString(16).toUpperCase().padStart(w, "0");

const GATES = {
  AND: (a, b) => a & b,
  OR: (a, b) => a | b,
  XOR: (a, b) => a ^ b,
  NAND: (a, b) => (a & b) ^ 1,
  NOR: (a, b) => (a | b) ^ 1,
  XNOR: (a, b) => (a ^ b) ^ 1,
};

const BAUD = [9600, 19200, 38400, 57600, 115200, 230400, 460800];
const RES = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];

export const DRILLS = [
  {
    id: "hex-dec",
    title: "Hex ↔ Decimal",
    icon: "binary",
    accent: "amber",
    blurb: "The conversion you do fifty times an hour. Until it is instant, everything else is slow.",
    seconds: 60,
    generate: () => {
      const v = rnd(256);
      const toHex = Math.random() < 0.5;
      return toHex
        ? {
            prompt: `0x${hex(v)} in decimal`,
            answer: String(v),
            hint: "High nibble times 16, plus low nibble.",
            format: "integer",
          }
        : {
            prompt: `${v} in hex (two digits)`,
            answer: hex(v).toLowerCase(),
            alt: [hex(v).toUpperCase()],
            hint: "Divide by 16 for the high digit, remainder is the low digit.",
            format: "hex",
          };
    },
  },
  {
    id: "bitfield",
    title: "Bitfield Extract",
    icon: "sliders",
    accent: "amber",
    blurb: "Shift, then mask. The single most reused operation in firmware and in datasheets.",
    seconds: 75,
    generate: () => {
      const value = (rnd(0xffff) << 8) | rnd(0x100);
      const lo = rnd(20) + 2;
      const width = 4 + rnd(5);
      const hi = lo + width - 1;
      const answer = (value >>> lo) & ((1 << width) - 1);
      return {
        prompt: `Extract bits ${lo}..${hi} from 0x${hex(value, 8)} (answer in hex)`,
        answer: answer.toString(16).toLowerCase(),
        alt: ["0x" + answer.toString(16).toLowerCase(), answer.toString(16).toUpperCase()],
        hint: `Shift right by ${lo}, then AND with 0x${((1 << width) - 1).toString(16)}.`,
        format: "hex",
      };
    },
  },
  {
    id: "truth",
    title: "Truth Table Reflex",
    icon: "grid",
    accent: "amber",
    blurb: "Six gates, two inputs, no thinking. This is the alphabet of digital logic.",
    seconds: 45,
    generate: () => {
      const names = Object.keys(GATES);
      const g = names[rnd(names.length)];
      const a = rnd(2);
      const b = rnd(2);
      return {
        prompt: `${g}(${a}, ${b}) = ?`,
        answer: String(GATES[g](a, b)),
        hint:
          g === "NAND" || g === "NOR" || g === "XNOR"
            ? "Compute the base gate, then invert."
            : g === "XOR"
            ? "1 when the inputs differ."
            : g === "AND"
            ? "1 only when both are 1."
            : "1 when either is 1.",
        format: "0 or 1",
      };
    },
  },
  {
    id: "resistor",
    title: "Resistor Codes",
    icon: "circuit",
    accent: "amber",
    blurb: "Three bands, one value. You will use this with a probe in your hand.",
    seconds: 60,
    generate: () => {
      const d1 = 1 + rnd(9);
      const d2 = rnd(10);
      const mult = rnd(4);
      const value = (d1 * 10 + d2) * Math.pow(10, mult);
      return {
        prompt: `Bands: ${d1}, ${d2}, ×10^${mult} — value in ohms`,
        answer: String(value),
        hint: `Read it as ${d1}${d2} then add ${mult} zeros.`,
        format: "integer ohms",
      };
    },
  },
  {
    id: "endian",
    title: "Byte Order",
    icon: "layers",
    accent: "amber",
    blurb: "Little-endian reversals, until you stop having to think about which end is which.",
    seconds: 60,
    generate: () => {
      const v = rnd(0x100000000);
      const b = [v & 0xff, (v >>> 8) & 0xff, (v >>> 16) & 0xff, (v >>> 24) & 0xff];
      return {
        prompt: `0x${hex(v, 8)} stored little-endian, as four bytes`,
        answer: b.map((x) => hex(x)).join("").toLowerCase(),
        alt: [b.map((x) => hex(x)).join("").toUpperCase(), b.map((x) => hex(x)).join(" ")],
        hint: "Lowest byte first. Reverse the pairs of the big-endian form.",
        format: "8 hex chars",
      };
    },
  },
  {
    id: "baud",
    title: "Baud & Bit Time",
    icon: "signal",
    accent: "amber",
    blurb: "Microseconds per bit, from the rate. The number you measure on a scope.",
    seconds: 60,
    generate: () => {
      const b = BAUD[rnd(BAUD.length)];
      const us = 1e6 / b;
      return {
        prompt: `At ${b} baud, microseconds per bit (2 dp)`,
        answer: us.toFixed(2),
        numeric: true,
        tolerance: 0.05,
        hint: "One million divided by the baud rate.",
        format: "e.g. 8.68",
      };
    },
  },
  {
    id: "twos",
    title: "Two's Complement",
    icon: "binary",
    accent: "violet",
    blurb: "Negative numbers in a fixed width. The source of every 'reads as 4 billion' bug.",
    seconds: 70,
    generate: () => {
      const n = 1 + rnd(127);
      const v = 256 - n;
      return {
        prompt: `-${n} in 8-bit two's complement (hex)`,
        answer: hex(v).toLowerCase(),
        alt: [hex(v).toUpperCase(), String(v)],
        hint: "Invert all eight bits, then add one. Or compute 256 minus the magnitude.",
        format: "two hex digits",
      };
    },
  },
  {
    id: "popcount",
    title: "Hamming Weight",
    icon: "sliders",
    accent: "violet",
    blurb: "Count the set bits. This is the leakage model you will correlate against.",
    seconds: 60,
    generate: () => {
      const v = rnd(256);
      const ones = v.toString(2).split("").filter((b) => b === "1").length;
      return {
        prompt: `Hamming weight of 0x${hex(v)}`,
        answer: String(ones),
        hint: "One hex digit is four bits. Count the 1s in the binary form.",
        format: "integer 0-8",
      };
    },
  },
  {
    id: "i2c",
    title: "I2C Address Byte",
    icon: "circuit",
    accent: "azure",
    blurb: "Seven bits on the datasheet, eight on the wire. Get the shift right.",
    seconds: 60,
    generate: () => {
      const addr = 8 + rnd(0x70);
      const write = addr << 1;
      return {
        prompt: `7-bit address 0x${hex(addr)} as the write byte (hex)`,
        answer: hex(write).toLowerCase(),
        alt: [hex(write).toUpperCase(), String(write)],
        hint: "Shift the address left by one, then set the read/write bit to 0.",
        format: "two hex digits",
      };
    },
  },
  {
    id: "rc-cutoff",
    title: "RC Cutoff",
    icon: "waves",
    accent: "azure",
    blurb: "1 over 2 pi R C. Every probe lead is one of these whether you planned it or not.",
    seconds: 90,
    generate: () => {
      const rk = [1, 2, 4.7, 10, 22, 47, 100][rnd(7)];
      const cn = [1, 4.7, 10, 47, 100, 220, 470][rnd(7)];
      const fc = 1 / (2 * Math.PI * rk * 1e3 * cn * 1e-9);
      const rounded = fc >= 100 ? Math.round(fc) : Number(fc.toFixed(1));
      return {
        prompt: `Cutoff for R = ${rk}k, C = ${cn}n (Hz)`,
        answer: String(rounded),
        numeric: true,
        tolerance: Math.max(1, rounded * 0.03),
        hint: "Convert to ohms and farads, then 1 / (2 pi R C).",
        format: "Hz, within 3%",
      };
    },
  },
  {
    id: "divider",
    title: "Voltage Divider",
    icon: "circuit",
    accent: "azure",
    blurb: "The circuit you will build to bring a 12 V signal down to a 3.3 V input.",
    seconds: 75,
    generate: () => {
      const vin = [3.3, 5, 9, 12, 24][rnd(5)];
      const r1 = [1, 2.2, 4.7, 10][rnd(4)];
      const r2 = [1, 2.2, 4.7, 10][rnd(4)];
      const vout = (vin * r2) / (r1 + r2);
      return {
        prompt: `Vin = ${vin} V, R1 = ${r1}k, R2 = ${r2}k, Vout across R2 (V)`,
        answer: vout.toFixed(2),
        numeric: true,
        tolerance: 0.03,
        hint: "Vout = Vin * R2 / (R1 + R2).",
        format: "volts, 2 dp",
      };
    },
  },
  {
    id: "mask",
    title: "Build The Mask",
    icon: "grid",
    accent: "amber",
    blurb: "The other half of shift-then-mask. Width into ones.",
    seconds: 60,
    generate: () => {
      const lo = rnd(20);
      const width = 2 + rnd(7);
      const hi = lo + width - 1;
      const mask = ((1 << width) - 1) << lo;
      return {
        prompt: `Mask covering bits ${lo}..${hi} (hex)`,
        answer: mask.toString(16).toLowerCase(),
        alt: ["0x" + mask.toString(16).toLowerCase(), mask.toString(16).toUpperCase(), String(mask)],
        hint: `${width} ones, shifted left by ${lo}.`,
        format: "hex",
      };
    },
  },
  {
    id: "bcd",
    title: "BCD Decode",
    icon: "layers",
    accent: "amber",
    blurb: "Real-time clocks and seven-segment drivers still speak this.",
    seconds: 60,
    generate: () => {
      const hi = rnd(10);
      const lo = rnd(10);
      const byte = (hi << 4) | lo;
      return {
        prompt: `BCD byte 0x${hex(byte)} in decimal`,
        answer: String(hi * 10 + lo),
        hint: "Each nibble is one decimal digit. Do not convert it as hex.",
        format: "integer",
      };
    },
  },
  {
    id: "decibel",
    title: "Decibels",
    icon: "gauge",
    accent: "violet",
    blurb: "Power ratios, until 3 dB and 20 dB are reflexes rather than arithmetic.",
    seconds: 70,
    generate: () => {
      const ratio = [2, 4, 10, 100, 1000, 0.5, 0.1][rnd(7)];
      const db = 20 * Math.log10(ratio);
      return {
        prompt: `Amplitude ratio ${ratio} in dB`,
        answer: String(Math.round(db * 10) / 10),
        numeric: true,
        tolerance: 0.3,
        hint: "dB = 20 log10(ratio) for amplitude, 10 log10 for power.",
        format: "dB, 1 dp",
      };
    },
  },
  {
    id: "byte-time",
    title: "Byte Time",
    icon: "signal",
    accent: "amber",
    blurb: "How long a line takes to arrive at the console. Ten bits, every time.",
    seconds: 75,
    generate: () => {
      const b = BAUD[rnd(BAUD.length)];
      const ms = (10 * 1e6) / b / 1000;
      return {
        prompt: `Milliseconds for one 10-bit byte at ${b} baud`,
        answer: ms.toFixed(2),
        numeric: true,
        tolerance: 0.02,
        hint: "Bit time is 1e6/baud microseconds. Ten bits, then divide by 1000.",
        format: "ms, 2 dp",
      };
    },
  },
  {
    id: "ascii",
    title: "ASCII Byte",
    icon: "terminal",
    accent: "mint",
    blurb: "Hex to character without a table. You will read dumps by eye.",
    seconds: 60,
    generate: () => {
      const CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789{}_";
      const ch = CH[rnd(CH.length)];
      const code = ch.charCodeAt(0);
      return {
        prompt: `0x${hex(code)} as an ASCII character`,
        answer: ch,
        hint: "0x41 is 'A', 0x61 is 'a', 0x30 is '0'. Count from the nearest anchor.",
        format: "one character",
      };
    },
  },
  {
    id: "nibble",
    title: "Nibble Swap",
    icon: "workflow",
    accent: "amber",
    blurb: "A one-instruction transform that shows up in packed protocols and in obfuscation.",
    seconds: 55,
    generate: () => {
      const v = rnd(256);
      const swapped = ((v & 0x0f) << 4) | (v >> 4);
      return {
        prompt: `0x${hex(v)} with its nibbles swapped`,
        answer: hex(swapped).toLowerCase(),
        alt: [hex(swapped).toUpperCase(), String(swapped)],
        hint: "Low nibble becomes the high nibble and vice versa.",
        format: "two hex digits",
      };
    },
  },
  {
    id: "endian16",
    title: "Halfword Order",
    icon: "layers",
    accent: "amber",
    blurb: "Sixteen-bit little-endian, which is where half of all packet bugs live.",
    seconds: 55,
    generate: () => {
      const v = rnd(0x10000);
      const b = [v & 0xff, (v >>> 8) & 0xff];
      return {
        prompt: `0x${hex(v, 4)} stored little-endian, as two bytes`,
        answer: b.map((x) => hex(x)).join("").toLowerCase(),
        alt: [b.map((x) => hex(x)).join("").toUpperCase(), b.map((x) => hex(x)).join(" ")],
        hint: "Lowest byte first.",
        format: "four hex characters",
      };
    },
  },
  ...DRILLS_MORE,
  ...DRILLS_AI,
];

export function getDrill(id) {
  return DRILLS.find((d) => d.id === id);
}