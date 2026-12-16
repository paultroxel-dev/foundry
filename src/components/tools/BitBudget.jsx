/** Bits you paid for against bits the noise actually leaves you. */
export default function BitBudget({ bits, enob }) {
  const effective = Math.max(0, Math.min(bits, Math.round(enob)));
  return (
    <div>
      <div className="flex flex-wrap gap-1">
        {Array.from({ length: bits }, (_, i) => {
          const alive = i < effective;
          return (
            <span
              key={i}
              title={alive ? "resolved" : "buried in noise"}
              className={
                alive
                  ? "h-4 w-4 rounded-[3px] border border-mint/50 bg-mint/70 sm:h-5 sm:w-5"
                  : "h-4 w-4 rounded-[3px] border border-ember/40 bg-ember/15 sm:h-5 sm:w-5"
              }
            />
          );
        })}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[9px] uppercase tracking-[0.1em] text-white/30">
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-mint/70" /> {effective} effective</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-ember/50" /> {bits - effective} lost</span>
      </div>
    </div>
  );
}