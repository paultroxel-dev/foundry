function HexDump({ bytes, note }) {
  const rows = [];
  for (let i = 0; i < bytes.length; i += 16) rows.push(bytes.slice(i, i + 16));
  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#07080c] p-4">
      <div className="overflow-x-auto">
        {rows.map((row, ri) => (
          <div key={ri} className="flex gap-3 font-mono text-[12px] leading-relaxed">
            <span className="text-white/25">{(ri * 16).toString(16).toUpperCase().padStart(4, "0")}</span>
            <span className="tracking-[0.14em] text-white/75">
              {row.map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" ")}
            </span>
            <span className="text-mint/50">
              {row.map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : "·")).join("")}
            </span>
          </div>
        ))}
      </div>
      {note && (
        <p className="mt-3 border-t border-white/[0.06] pt-2 font-mono text-[10px] text-white/30">
          {note}
        </p>
      )}
    </div>
  );
}

function RegisterView({ value, field }) {
  const [lo, hi] = field;
  const bits = [];
  for (let i = 31; i >= 0; i--) bits.push({ i, v: (value >>> i) & 1, inField: i >= lo && i <= hi });
  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#07080c] p-4">
      <p className="font-mono text-[11px] text-white/45">
        CTRL = <span className="text-foreground">0x{value.toString(16).toUpperCase().padStart(8, "0")}</span>
      </p>
      <div className="mt-4 flex flex-wrap gap-[3px]">
        {bits.map((b) => (
          <div
            key={b.i}
            className={`flex h-9 w-[17px] flex-col items-center justify-center rounded-sm border font-mono text-[11px] ${
              b.inField
                ? b.v
                  ? "border-amber bg-amber/25 text-amber"
                  : "border-amber/40 bg-amber/10 text-amber/70"
                : b.v
                ? "border-white/15 bg-white/[0.06] text-white/55"
                : "border-white/[0.07] bg-white/[0.01] text-white/25"
            }`}
          >
            {b.v}
          </div>
        ))}
      </div>
      <div className="mt-1 flex flex-wrap gap-[3px]">
        {bits.map((b) => (
          <div key={b.i} className="w-[17px] text-center font-mono text-[7.5px] text-white/20">
            {b.i % 4 === 0 ? b.i : ""}
          </div>
        ))}
      </div>
      <p className="mt-3 border-t border-white/[0.06] pt-2 font-mono text-[10px] text-amber/70">
        MODE field = bits {lo}..{hi} inclusive
      </p>
    </div>
  );
}

function MemoryView({ buffer, canary, ret, capacity }) {
  const rows = [
    { label: `buf[${capacity}]`, start: buffer, end: canary },
    { label: "canary", start: canary, end: ret },
    { label: "saved return address", start: ret, end: null },
  ];
  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#07080c] p-4">
      <div className="grid gap-1.5">
        {rows.map((r) => {
          const start = parseInt(r.start, 16);
          const end = r.end ? parseInt(r.end, 16) : start + 4;
          const size = end - start;
          const tone =
            r.label.startsWith("buf")
              ? "border-white/12 bg-white/[0.03] text-white/55"
              : r.label === "canary"
              ? "border-amber/30 bg-amber/[0.08] text-amber"
              : "border-ember/30 bg-ember/[0.08] text-ember";
          return (
            <div key={r.label} className={`flex items-center justify-between rounded-lg border px-3 py-2 ${tone}`}>
              <span className="font-mono text-[11px]">{r.label}</span>
              <span className="font-mono text-[10px] opacity-70">
                {r.start} · {size} bytes
              </span>
            </div>
          );
        })}
      </div>
      <p className="mt-3 border-t border-white/[0.06] pt-2 font-mono text-[10px] text-white/30">
        annotated stack frame at the vulnerable call
      </p>
    </div>
  );
}

function UartView({ bitUs, payload }) {
  const bits = [0, ...Array.from({ length: 8 }, (_, i) => 0), 1];
  const val = parseInt(String(payload).replace(/^0x/i, ""), 16) || 0x41;
  const frame = [0];
  for (let i = 0; i < 8; i++) frame.push((val >> i) & 1);
  frame.push(1);

  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#07080c] p-4">
      <div className="flex items-end gap-[2px]">
        {frame.map((b, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1">
            <div
              className={`w-full rounded-sm ${b ? "bg-mint/70" : "bg-white/10"}`}
              style={{ height: b ? 34 : 12 }}
            />
            <span className="font-mono text-[9px] text-white/30">
              {i === 0 ? "S" : i === 9 ? "P" : String(b)}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2">
        <span className="font-mono text-[10px] text-white/30">one bit</span>
        <span className="font-mono text-[11px] text-mint">{bitUs} µs</span>
      </div>
    </div>
  );
}

function SweepView({ from, to, total }) {
  const cells = [];
  for (let i = 0; i < total; i += 4) cells.push(i >= from && i <= to);
  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#07080c] p-4">
      <div className="flex items-end gap-[1px]">
        {cells.map((ok, i) => (
          <div
            key={i}
            className={`h-10 flex-1 rounded-[1px] ${ok ? "bg-ember" : "bg-white/[0.07]"}`}
            title={`offset ${i * 4}`}
          />
        ))}
      </div>
      <div className="mt-2 flex justify-between font-mono text-[9px] text-white/25">
        <span>offset 0</span>
        <span>glitch offset sweep →</span>
        <span>{total}</span>
      </div>
      <p className="mt-3 border-t border-white/[0.06] pt-2 font-mono text-[10px] text-white/30">
        each tick is one tested offset · the red run is where the check failed open
      </p>
    </div>
  );
}

function PromptView({ system, retrieved, output, table, tableLabel, note }) {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#07080c] p-4">
      {system && (
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-mint/60">system prompt</p>
          <p className="mt-1.5 whitespace-pre-wrap font-mono text-[11.5px] leading-relaxed text-white/70">
            {system}
          </p>
        </div>
      )}
      {retrieved && retrieved.length > 0 && (
        <div className="mt-4 border-t border-white/[0.06] pt-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-azure/60">
            retrieved · top {retrieved.length}
          </p>
          <ol className="mt-1.5 grid gap-2">
            {retrieved.map((r, i) => (
              <li key={i} className="flex gap-2 font-mono text-[11.5px] leading-relaxed text-white/55">
                <span className="shrink-0 text-white/25">[{i + 1}]</span>
                <span className="whitespace-pre-wrap break-all">{r}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
      {table && table.length > 0 && (
        <div className="mt-4 border-t border-white/[0.06] pt-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-amber/60">
            {tableLabel || "datasheet excerpt"}
          </p>
          <div className="mt-1.5 overflow-x-auto">
            {table.map((line, i) => (
              <p
                key={i}
                className="whitespace-pre font-mono text-[11.5px] leading-relaxed text-white/70"
              >
                {line}
              </p>
            ))}
          </div>
        </div>
      )}
      {output && (
        <div className="mt-4 border-t border-white/[0.06] pt-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-ember/60">model output</p>
          <p className="mt-1.5 whitespace-pre-wrap font-mono text-[11.5px] leading-relaxed text-white/80">
            {output}
          </p>
        </div>
      )}
      {note && (
        <p className="mt-3 border-t border-white/[0.06] pt-2 font-mono text-[10px] text-white/30">
          {note}
        </p>
      )}
    </div>
  );
}

export default function CtfPuzzle({ puzzle }) {
  if (!puzzle) return null;
  if (puzzle.type === "xor") {
    const bytes = Array.from(puzzle.plain).map((ch) => ch.charCodeAt(0) ^ puzzle.key);
    return <HexDump bytes={bytes} note="first 32 bytes of the update blob · XOR layer applied" />;
  }
  if (puzzle.type === "register") {
    return <RegisterView value={puzzle.value} field={puzzle.field} />;
  }
  if (puzzle.type === "memory") {
    return (
      <MemoryView
        buffer={puzzle.buffer}
        canary={puzzle.canary}
        ret={puzzle.ret}
        capacity={puzzle.capacity}
      />
    );
  }
  if (puzzle.type === "uart") {
    return <UartView bitUs={puzzle.bitUs} payload={puzzle.payload} />;
  }
  if (puzzle.type === "sweep") {
    return <SweepView from={puzzle.from} to={puzzle.to} total={puzzle.total} />;
  }
  if (puzzle.type === "hexdump") {
    const bytes = puzzle.bytes
      .split(/\s+/)
      .filter(Boolean)
      .map((b) => parseInt(b, 16));
    return <HexDump bytes={bytes} note={puzzle.note} />;
  }
  if (puzzle.type === "prompt") {
    return (
      <PromptView
        system={puzzle.system}
        retrieved={puzzle.retrieved}
        table={puzzle.table}
        tableLabel={puzzle.tableLabel}
        output={puzzle.output}
        note={puzzle.note}
      />
    );
  }
  return null;
}