import BitLab from "./labs/BitLab";
import PointerLab from "./labs/PointerLab";
import StackLab from "./labs/StackLab";

const LABS = { bits: BitLab, pointers: PointerLab, stack: StackLab };

/** The interactive bench a module can attach: a model to poke at, not a paragraph to read. */
export default function JudgeWidget({ name }) {
  const Lab = LABS[name];
  if (!Lab) return null;
  return (
    <div className="mt-4">
      <p className="mb-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-mint/60">try it</p>
      <Lab />
    </div>
  );
}