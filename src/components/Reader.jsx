import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Square, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function toSpeechText(md) {
  return String(md || "")
    .replace(/```[\s\S]*?```/g, " . code block . ")
    .replace(/^::widget\s+[a-z0-9-:,]+::$/gm, " . interactive figure . ")
    .replace(/\[\[(\d+)\]\]/g, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*|__|\*|_/g, "")
    .replace(/^\s*[-+]\s+/gm, "")
    .replace(/\[(.*?)\]\(.*?\)/g, "$1")
    .replace(/\|/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function chunk(text) {
  const sentences = text.split(/(?<=[.!?:])\s+/);
  const out = [];
  let cur = "";
  for (const s of sentences) {
    if ((cur + " " + s).trim().length > 190 && cur) {
      out.push(cur.trim());
      cur = s;
    } else {
      cur = (cur + " " + s).trim();
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

const RATES = [0.75, 1, 1.25, 1.5, 2];

export default function Reader({ text, label = "Read this lesson aloud" }) {
  const chunks = useMemo(() => chunk(toSpeechText(text)), [text]);
  const [supported, setSupported] = useState(false);
  const [voices, setVoices] = useState([]);
  const [voiceURI, setVoiceURI] = useState("");
  const [rate, setRate] = useState(1);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [index, setIndex] = useState(0);
  const [showOptions, setShowOptions] = useState(false);
  const tokenRef = useRef(0);
  const chunksRef = useRef(chunks);
  const voicesRef = useRef(voices);
  const rateRef = useRef(rate);
  const voiceRef = useRef(voiceURI);

  chunksRef.current = chunks;
  voicesRef.current = voices;
  rateRef.current = rate;
  voiceRef.current = voiceURI;

  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    setSupported(true);
    const synth = window.speechSynthesis;
    const pick = () => {
      const v = synth.getVoices() || [];
      setVoices(v);
      if (!voiceRef.current) {
        const english = v.find((x) => /en[-_]/i.test(x.lang)) || v[0];
        if (english) setVoiceURI(english.voiceURI);
      }
    };
    pick();
    synth.addEventListener("voiceschanged", pick);
    return () => {
      synth.removeEventListener("voiceschanged", pick);
      tokenRef.current += 1;
      synth.cancel();
    };
  }, []);

  useEffect(() => {
    tokenRef.current += 1;
    if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
    setIndex(0);
  }, [text]);

  const stop = () => {
    tokenRef.current += 1;
    if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
    setIndex(0);
  };

  const play = (from = 0) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const synth = window.speechSynthesis;
    tokenRef.current += 1;
    const token = tokenRef.current;
    synth.cancel();

    const step = (i) => {
      if (token !== tokenRef.current) return;
      if (i >= chunksRef.current.length) {
        setSpeaking(false);
        setPaused(false);
        setIndex(0);
        return;
      }
      setIndex(i);
      const u = new SpeechSynthesisUtterance(chunksRef.current[i]);
      u.rate = rateRef.current;
      u.pitch = 1;
      const v = voicesRef.current.find((x) => x.voiceURI === voiceRef.current);
      if (v) u.voice = v;
      u.onend = () => {
        if (token === tokenRef.current) step(i + 1);
      };
      u.onerror = () => {
        if (token === tokenRef.current) step(i + 1);
      };
      synth.speak(u);
    };

    setSpeaking(true);
    setPaused(false);
    step(from);
  };

  const toggle = () => {
    if (!speaking) {
      play(index);
      return;
    }
    const synth = window.speechSynthesis;
    if (paused) {
      synth.resume();
      setPaused(false);
    } else {
      synth.pause();
      setPaused(true);
    }
  };

  const jump = (dir) => {
    const next = Math.max(0, Math.min(chunks.length - 1, index + dir));
    if (speaking) play(next);
    else setIndex(next);
  };

  const pct = chunks.length ? Math.round(((index + (speaking ? 1 : 0)) / chunks.length) * 100) : 0;

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-panel/60 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={toggle}
          disabled={!supported}
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors",
            supported
              ? "bg-mint text-ink hover:bg-mint/85"
              : "cursor-not-allowed bg-white/10 text-white/30"
          )}
          aria-label={speaking && !paused ? "Pause reading" : "Read aloud"}
        >
          {speaking && !paused ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>

        <div className="flex items-center gap-1">
          <button
            onClick={() => jump(-1)}
            disabled={!supported || chunks.length === 0}
            className="rounded-full p-1.5 text-white/40 hover:bg-white/[0.06] hover:text-white/80 disabled:opacity-30"
            aria-label="Previous sentence"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => jump(1)}
            disabled={!supported || chunks.length === 0}
            className="rounded-full p-1.5 text-white/40 hover:bg-white/[0.06] hover:text-white/80 disabled:opacity-30"
            aria-label="Next sentence"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            onClick={stop}
            disabled={!supported}
            className="rounded-full p-1.5 text-white/40 hover:bg-white/[0.06] hover:text-white/80 disabled:opacity-30"
            aria-label="Stop reading"
          >
            <Square className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="min-w-[140px] flex-1">
          <div className="flex items-center gap-2">
            <Volume2 className="h-3.5 w-3.5 shrink-0 text-mint/70" />
            <span className="truncate text-[12px] text-foreground/70">
              {!supported ? "Read-aloud needs a browser with speech support" : label}
            </span>
          </div>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-mint transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <button
          onClick={() => setShowOptions((v) => !v)}
          className="rounded-full border border-white/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/45 hover:text-white/80"
          aria-expanded={showOptions}
        >
          {rate}× voice
        </button>
      </div>

      {showOptions && (
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-white/[0.06] pt-4">
          <div className="flex items-center gap-1">
            {RATES.map((r) => (
              <button
                key={r}
                onClick={() => {
                  setRate(r);
                  if (speaking) play(index);
                }}
                className={cn(
                  "rounded-full px-2.5 py-1 font-mono text-[10px] transition-colors",
                  rate === r
                    ? "bg-mint/15 text-mint"
                    : "text-white/40 hover:bg-white/[0.06] hover:text-white/70"
                )}
              >
                {r}×
              </button>
            ))}
          </div>
          {voices.length > 0 && (
            <select
              value={voiceURI}
              onChange={(e) => {
                setVoiceURI(e.target.value);
                if (speaking) play(index);
              }}
              className="max-w-[240px] rounded-full border border-white/10 bg-ink px-3 py-1.5 text-[11px] text-foreground/70 outline-none"
              aria-label="Voice"
            >
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {speaking && chunks[index] && (
        <p aria-live="polite" className="mt-3 border-t border-white/[0.06] pt-3 text-[12px] leading-relaxed text-white/45">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-mint/60">
            sentence {index + 1}/{chunks.length} ·{" "}
          </span>
          {chunks[index]}
        </p>
      )}
    </div>
  );
}