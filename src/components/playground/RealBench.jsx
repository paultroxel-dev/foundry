import { useState } from "react";
import { Ruler } from "lucide-react";
import PageHead from "@/components/playground/PageHead";
import { Panel } from "@/components/tools/fields";
import { Meter, Verdict, useStored } from "@/components/playground/kit";
import { TASKS } from "@/components/playground/measureTasks";

export default function RealBench() {
  const [records, save] = useStored("foundry.realbench.v1", {});
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState("");
  const [checked, setChecked] = useState(null);

  const task = TASKS[index];
  const passed = TASKS.filter((t) => records[t.id]?.pass).length;
  const record = records[task.id];

  const check = () => {
    const value = Number.parseFloat(String(draft).replace(",", "."));
    if (!Number.isFinite(value)) return;
    const error = Math.abs(value - task.expected) / task.expected * 100;
    const pass = error <= task.tol;
    setChecked({ value, error, pass });
    save({ ...records, [task.id]: { value, error, pass, at: Date.now() } });
  };

  const select = (i) => {
    setIndex(i);
    setDraft("");
    setChecked(null);
  };

  return (
    <PageHead
      kicker="your bench"
      title="Measure it for real"
      blurb="Every other screen in this app is a simulation. This one gives you a task, the number the maths predicts, and a tolerance: go put your meter on the real thing and type what it said."
      icon={Ruler}
      right={
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/30">
          {passed} / {TASKS.length} within tolerance
        </span>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
        <div className="grid gap-1.5">
          {TASKS.map((item, i) => {
            const done = records[item.id];
            return (
              <button
                key={item.id}
                onClick={() => select(i)}
                className={
                  "flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors " +
                  (i === index
                    ? "border-mint/40 bg-mint/[0.06]"
                    : "border-white/[0.07] hover:border-white/20")
                }
              >
                <span className="text-[12px] leading-snug text-foreground/70">{item.title}</span>
                <span
                  className={
                    "h-1.5 w-1.5 shrink-0 rounded-full " +
                    (done ? (done.pass ? "bg-mint" : "bg-ember") : "bg-white/15")
                  }
                />
              </button>
            );
          })}
        </div>

        <div className="grid gap-3">
          <Panel kicker="the task" title={task.title}>
            <p className="text-[13px] leading-relaxed text-foreground/70">{task.setup}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-mint/25 bg-mint/[0.06] px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-mint/80">
                {task.method}
              </span>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/30">
                tolerance ±{task.tol}%
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-end gap-2">
              <label className="grid gap-1">
                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">what did your meter read</span>
                <span className="flex items-center gap-1.5">
                  <input
                    type="number"
                    step="any"
                    value={draft}
                    onChange={(e) => {
                      setDraft(e.target.value);
                      setChecked(null);
                    }}
                    placeholder="0.00"
                    className="w-32 rounded-lg border border-white/10 bg-ink/60 px-2.5 py-1.5 font-mono text-[13px] text-foreground/85 outline-none focus:border-mint/40"
                  />
                  <span className="font-mono text-[11px] text-white/40">{task.unit}</span>
                </span>
              </label>
              <button
                onClick={check}
                disabled={!draft}
                className="rounded-full border border-mint/40 bg-mint/[0.08] px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-mint disabled:opacity-30"
              >
                check it
              </button>
            </div>
          </Panel>

          {checked ? (
            <Verdict pass={checked.pass}>
              <span className="font-mono">
                {checked.value} {task.unit}
              </span>{" "}
              against{" "}
              <span className="font-mono">
                {task.expected} {task.unit}
              </span>
              : {checked.error.toFixed(1)}% off, {checked.pass ? "inside" : "outside"} the ±{task.tol}% window.
            </Verdict>
          ) : record ? (
            <Verdict pass={record.pass}>
              Last time you read{" "}
              <span className="font-mono">
                {record.value} {task.unit}
              </span>
              , {record.error.toFixed(1)}% off.
            </Verdict>
          ) : null}

          {checked || record ? (
            <Panel kicker="why that number" title="The maths behind it">
              <p className="text-[12.5px] leading-relaxed text-foreground/60">{task.why}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Meter label="predicted" value={`${task.expected} ${task.unit}`} />
                <Meter
                  label="your last reading"
                  value={record ? `${record.value} ${task.unit}` : "—"}
                  tone={record ? (record.pass ? "good" : "bad") : "default"}
                />
              </div>
            </Panel>
          ) : null}
        </div>
      </div>
    </PageHead>
  );
}