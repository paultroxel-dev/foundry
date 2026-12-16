import {
  Binary,
  Braces,
  CircuitBoard,
  Cpu,
  Dumbbell,
  Flag,
  Gauge,
  Grid3x3,
  Layers,
  Lock,
  Microscope,
  Radar,
  ShieldAlert,
  Signal,
  Sliders,
  Terminal,
  Waves,
  Workflow,
  Zap,
} from "lucide-react";

const ICONS = {
  binary: Binary,
  braces: Braces,
  circuit: CircuitBoard,
  cpu: Cpu,
  dumbbell: Dumbbell,
  flag: Flag,
  gauge: Gauge,
  grid: Grid3x3,
  layers: Layers,
  lock: Lock,
  microscope: Microscope,
  radar: Radar,
  shield: ShieldAlert,
  signal: Signal,
  sliders: Sliders,
  terminal: Terminal,
  waves: Waves,
  workflow: Workflow,
  zap: Zap,
};

export function iconFor(name) {
  return ICONS[name] || Layers;
}

export const ACCENT_TEXT = {
  mint: "text-mint",
  ember: "text-ember",
  amber: "text-amber",
  violet: "text-violet",
  azure: "text-azure",
};

export const ACCENT_BG = {
  mint: "bg-mint/12 text-mint border-mint/25",
  ember: "bg-ember/12 text-ember border-ember/25",
  amber: "bg-amber/12 text-amber border-amber/25",
  violet: "bg-violet/12 text-violet border-violet/25",
  azure: "bg-azure/12 text-azure border-azure/25",
};