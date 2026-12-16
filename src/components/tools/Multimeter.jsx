import { eng } from "@/components/tools/format";
import { valueLabel } from "@/components/tools/SchematicGrid";

function nodeName(dc, coord) {
  const node = dc.nodes.find((n) => n.coord === coord);
  return node ? node.name : "GND";
}

/** The multimeter: two probes, the difference between them, and the node table. */
export default function Multimeter({ dc, parts, black, red, setBlack, setRed }) {
  const volts = dc.ok ? dc.volts : {};
  const reading = (volts[red] || 0) - (volts[black] || 0);
  const options = dc.ok ? dc.nodes : [{ coord: null, name: "GND", volts: 0 }];

  return (
    <div className="grid gap-3">
      <div className="rounded-xl border border-mint/25 bg-ink/70 px-3 py-2.5">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">DC volts</p>
        <p className="mt-1 font-mono text-[26px] leading-none text-mint">
          {dc.ok ? Number(reading.toFixed(4)).toString() : "—"}
          <span className="ml-1 text-[13px] text-mint/60">V</span>
        </p>
        <p className="mt-1.5 font-mono text-[9.5px] text-white/30">
          {nodeName(dc, red)} − {nodeName(dc, black)}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="grid gap-1">
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">black · COM</span>
          <select
            value={black || ""}
            onChange={(e) => setBlack(e.target.value || null)}
            className="rounded-lg border border-white/10 bg-ink/60 px-2 py-1.5 font-mono text-[11px] text-foreground/80 outline-none focus:border-mint/40"
          >
            <option value="">GND</option>
            {options.filter((n) => n.coord).map((n) => (
              <option key={n.coord} value={n.coord}>{n.name}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1">
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">red · V</span>
          <select
            value={red || ""}
            onChange={(e) => setRed(e.target.value || null)}
            className="rounded-lg border border-white/10 bg-ink/60 px-2 py-1.5 font-mono text-[11px] text-foreground/80 outline-none focus:border-mint/40"
          >
            <option value="">GND</option>
            {options.filter((n) => n.coord).map((n) => (
              <option key={n.coord} value={n.coord}>{n.name}</option>
            ))}
          </select>
        </label>
      </div>

      {dc.ok ? (
        <div className="grid gap-2">
          <div>
            <p className="mb-1 font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">node voltages</p>
            <div className="grid gap-1">
              {dc.nodes.map((node) => (
                <button
                  key={node.name}
                  onClick={() => setRed(node.coord)}
                  className="flex items-center justify-between rounded-md border border-white/[0.06] px-2 py-1 font-mono text-[10.5px] text-white/45 transition-colors hover:border-mint/30 hover:text-white/80"
                >
                  <span>{node.name}</span>
                  <span className={node.coord === red ? "text-mint" : ""}>{eng(node.volts, "V")}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1 font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">current in each part</p>
            <div className="grid gap-1">
              {parts.filter((p) => p.type !== "GND").map((part) => (
                <div
                  key={part.id}
                  className="flex items-center justify-between rounded-md border border-white/[0.06] px-2 py-1 font-mono text-[10.5px] text-white/45"
                >
                  <span>
                    {part.type}
                    <span className="ml-1.5 text-white/25">{valueLabel(part)}</span>
                  </span>
                  <span>{eng(dc.currents[part.id] || 0, "A")}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <p className="rounded-lg border border-ember/25 bg-ember/[0.06] px-3 py-2 text-[12px] text-ember/90">
          {dc.error}
        </p>
      )}
    </div>
  );
}