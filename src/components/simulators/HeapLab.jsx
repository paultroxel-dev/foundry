import { useState } from "react";
import SimShell, { Readout } from "./SimShell";

const INITIAL = [
  { id: 1, size: 0x18, inuse: true, fwd: null, corrupt: false },
  { id: 2, size: 0x18, inuse: true, fwd: null, corrupt: false },
  { id: 3, size: 0x18, inuse: true, fwd: null, corrupt: false },
];

export default function HeapLab() {
  const [chunks, setChunks] = useState(INITIAL);
  const [log, setLog] = useState([
    "three chunks allocated, 16 bytes of user data each, 8 byte headers",
  ]);
  const [served, setServed] = useState(null);

  const say = (msg) => setLog((l) => [msg, ...l].slice(0, 5));

  const alloc = () => {
    const freeIdx = chunks.findIndex((c) => !c.inuse);
    if (freeIdx >= 0) {
      const target = chunks[freeIdx];
      const address = target.fwd && target.fwd !== "0x00000000" ? target.fwd : `chunk ${target.id}`;
      setChunks((prev) =>
        prev.map((c, i) => (i === freeIdx ? { ...c, inuse: true, fwd: null } : c))
      );
      setServed(address);
      say(`malloc(16) served from the free list and returned ${address}`);
      return;
    }
    setChunks((prev) => [
      ...prev,
      { id: prev.length + 1, size: 0x18, inuse: true, fwd: null, corrupt: false },
    ]);
    setServed(null);
    say(`malloc(16) carved a new chunk, header at the top of the heap`);
  };

  const free = (id) => {
    const idx = chunks.findIndex((c) => c.id === id);
    const next = chunks[idx + 1];
    setChunks((prev) =>
      prev.map((c) => (c.id === id ? { ...c, inuse: false, fwd: "0x00000000" } : c))
    );
    if (next?.corrupt) {
      say(
        `free(chunk ${id}) walked into chunk ${next.id}, whose size field is 0x${next.size
          .toString(16)
          .toUpperCase()} — the allocator now believes the heap extends past its region`
      );
    } else {
      say(`free(chunk ${id}) pushed it onto the free list, links written into its first 16 bytes`);
    }
  };

  const overflow = (id) => {
    const idx = chunks.findIndex((c) => c.id === id);
    const next = chunks[idx + 1];
    if (!next) {
      say(`chunk ${id} is the last chunk — an overflow here walks off the heap entirely`);
      return;
    }
    setChunks((prev) =>
      prev.map((c) =>
        c.id === next.id ? { ...c, size: 0x31, corrupt: true } : c
      )
    );
    say(
      `24 bytes written into a 16 byte buffer · chunk ${next.id} size field 0x18 -> 0x31, in-use flag cleared`
    );
  };

  const poison = () => {
    const idx = chunks.findIndex((c) => !c.inuse);
    if (idx < 0) {
      say("no free chunk to write into · free one first, then the link is yours to overwrite");
      return;
    }
    setChunks((prev) => prev.map((c, i) => (i === idx ? { ...c, fwd: "0x41414141" } : c)));
    say(
      `forward pointer of chunk ${chunks[idx].id} overwritten with 0x41414141 · the next malloc will return it`
    );
  };

  return (
    <SimShell
      subtitle="simulator · heap chunks and tcache"
      title="Header metadata is your data"
      onReset={() => {
        setChunks(INITIAL);
        setLog(["three chunks allocated, 16 bytes of user data each, 8 byte headers"]);
        setServed(null);
      }}
      footer={
        <span>
          Free a chunk and its first sixteen bytes become the free list links. Write past the end of
          the one before it and you own those links.
        </span>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
        <div>
          <div className="rounded-xl border border-white/[0.07] bg-[#07080c] p-4">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">
              heap region · chunk headers
            </p>
            <div className="mt-3 grid gap-2">
              {chunks.map((c) => (
                <div
                  key={c.id}
                  className={`rounded-lg border px-3 py-2 ${
                    c.corrupt
                      ? "border-ember/40 bg-ember/[0.07]"
                      : c.inuse
                      ? "border-white/[0.09] bg-white/[0.02]"
                      : "border-amber/30 bg-amber/[0.06]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-white/75">
                      chunk {c.id} · size 0x{c.size.toString(16).toUpperCase().padStart(2, "0")}
                      {c.corrupt && <span className="ml-2 text-ember">corrupt</span>}
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-white/35">
                      {c.inuse ? "in use" : "free"}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[9.5px] text-white/30">
                      {c.inuse ? "user data" : `fwd ${c.fwd}`}
                    </span>
                    <div className="ml-auto flex gap-1.5">
                      {c.inuse ? (
                        <>
                          <button
                            onClick={() => free(c.id)}
                            className="rounded border border-white/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-white/45 hover:border-amber/40 hover:text-amber"
                          >
                            free
                          </button>
                          <button
                            onClick={() => overflow(c.id)}
                            className="rounded border border-white/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-white/45 hover:border-ember/40 hover:text-ember"
                          >
                            +24 bytes
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={poison}
                          className="rounded border border-white/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-white/45 hover:border-violet/40 hover:text-violet"
                        >
                          poison fwd
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <button
                onClick={alloc}
                className="rounded-full bg-mint px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink hover:bg-mint/85"
              >
                malloc(16)
              </button>
              <span className="font-mono text-[9.5px] text-white/25">
                {chunks.filter((c) => c.inuse).length} in use ·{" "}
                {chunks.filter((c) => !c.inuse).length} free
              </span>
            </div>
          </div>
        </div>

        <div className="grid content-start gap-2">
          <Readout
            label="last allocation returned"
            value={served || "—"}
            accent={served && served.startsWith("0x") ? "text-ember" : "text-foreground"}
          />
          <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">
              allocator log
            </p>
            <div className="mt-1.5 grid gap-1.5">
              {log.map((l, i) => (
                <p
                  key={`${i}-${l.slice(0, 12)}`}
                  className={`font-mono text-[10px] leading-relaxed ${
                    i === 0 ? "text-white/65" : "text-white/30"
                  }`}
                >
                  {l}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SimShell>
  );
}