const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

/** A true cross-section: proportions follow the entered dimensions. */
export default function StackupSection({ mode, w, h, t, er, s, b }) {
  const diff = mode === "differential";
  const strip = mode === "stripline";
  const base = strip ? b : h;
  const hPx = strip ? 96 : 84;
  const scale = hPx / base;
  const wPx = clamp(w * scale, 5, 300);
  const tPx = clamp(t * scale * 3, 3, 11);
  const sPx = clamp(s * scale, 4, 220);
  const planeTop = strip ? 92 : 190;
  const planeBottom = strip ? 188 : 190;
  const dielectricTop = strip ? 100 : 190 - hPx;
  const dielectricBottom = strip ? 180 : 190;
  const traceY = strip ? (dielectricTop + dielectricBottom) / 2 - tPx / 2 : dielectricTop - tPx;
  const center = 300;
  const traceX = diff ? center - sPx / 2 - wPx : center - wPx / 2;
  const secondX = center + sPx / 2;

  return (
    <svg viewBox="0 0 600 250" className="w-full">
      <defs>
        <pattern id="copperHatch" width="6" height="6" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="6" stroke="#5eead4" strokeOpacity="0.28" strokeWidth="2" />
        </pattern>
        <marker id="dimArrow" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0,0 L8,4 L0,8 z" fill="rgba(255,255,255,0.45)" />
        </marker>
      </defs>

      <rect x="80" y={dielectricTop} width="440" height={dielectricBottom - dielectricTop} fill="rgba(94,234,212,0.045)" stroke="rgba(94,234,212,0.22)" strokeWidth="1" />
      <text x="92" y={dielectricTop + 16} fontSize="10" fill="rgba(255,255,255,0.3)" fontFamily="ui-monospace, monospace">
        εr {er.toFixed(2)}
      </text>

      {!strip ? (
        <>
          <rect x="80" y={planeBottom} width="440" height="14" fill="rgba(94,234,212,0.1)" stroke="rgba(94,234,212,0.4)" strokeWidth="1" />
          <rect x="80" y={planeBottom} width="440" height="14" fill="url(#copperHatch)" />
          <text x="92" y={planeBottom + 11} fontSize="9" fill="rgba(94,234,212,0.8)" fontFamily="ui-monospace, monospace">
            GND
          </text>
        </>
      ) : (
        [planeTop, planeBottom].map((y) => (
          <g key={`plane-${y}`}>
            <rect x="80" y={y} width="440" height="14" fill="rgba(94,234,212,0.1)" stroke="rgba(94,234,212,0.4)" strokeWidth="1" />
            <rect x="80" y={y} width="440" height="14" fill="url(#copperHatch)" />
            <text x="92" y={y + 11} fontSize="9" fill="rgba(94,234,212,0.8)" fontFamily="ui-monospace, monospace">
              GND
            </text>
          </g>
        ))
      )}

      {[0, 1, 2].map((i) => {
        const spread = 26 + i * 34;
        return (
          <g key={`field-${i}`} stroke="rgba(94,234,212,0.16)" fill="none" strokeDasharray="3 4">
            <path d={`M${traceX + wPx / 2 + 3},${traceY + tPx} Q${center},${traceY + tPx + spread} ${center},${planeBottom}`} />
            {diff ? <path d={`M${secondX + wPx / 2 + 3},${traceY + tPx} Q${center + 20},${traceY + tPx + spread} ${center + 20},${planeBottom}`} /> : null}
            {strip ? <path d={`M${center},${traceY} Q${center},${traceY - spread} ${center},${planeTop + 14}`} /> : null}
          </g>
        );
      })}

      <rect x={traceX} y={traceY} width={wPx} height={tPx} rx="1" fill="#5eead4" fillOpacity="0.75" stroke="#5eead4" strokeWidth="1" />
      {diff ? <rect x={secondX} y={traceY} width={wPx} height={tPx} rx="1" fill="#5eead4" fillOpacity="0.75" stroke="#5eead4" strokeWidth="1" /> : null}

      <g stroke="rgba(255,255,255,0.45)" strokeWidth="1">
        <line x1={traceX} y1={traceY - 22} x2={traceX + wPx} y2={traceY - 22} markerStart="url(#dimArrow)" markerEnd="url(#dimArrow)" />
        <line x1={traceX} y1={traceY - 28} x2={traceX} y2={traceY - 6} />
        <line x1={traceX + wPx} y1={traceY - 28} x2={traceX + wPx} y2={traceY - 6} />

        {strip ? (
          <line x1={470} y1={planeTop} x2={470} y2={planeBottom} markerStart="url(#dimArrow)" markerEnd="url(#dimArrow)" />
        ) : (
          <line x1={470} y1={dielectricTop} x2={470} y2={planeBottom} markerStart="url(#dimArrow)" markerEnd="url(#dimArrow)" />
        )}

        <line x1={traceX + wPx + 6} y1={traceY} x2={traceX + wPx + 6} y2={traceY + tPx} />
      </g>

      <text x={traceX + wPx / 2} y={traceY - 28} textAnchor="middle" fontSize="10" fill="rgba(255,255,255,0.6)" fontFamily="ui-monospace, monospace">
        w {w.toFixed(3)} mm
      </text>
      <text x={480} y={(strip ? (planeTop + planeBottom) / 2 : (dielectricTop + planeBottom) / 2)} fontSize="10" fill="rgba(255,255,255,0.6)" fontFamily="ui-monospace, monospace">
        {strip ? "b" : "h"} {(strip ? b : h).toFixed(3)} mm
      </text>
      <text x={traceX + wPx + 12} y={traceY + tPx / 2 + 3} fontSize="9" fill="rgba(255,255,255,0.4)" fontFamily="ui-monospace, monospace">
        t {t.toFixed(3)}
      </text>

      {diff ? (
        <>
          <line x1={traceX + wPx} y1={traceY - 44} x2={secondX} y2={traceY - 44} markerStart="url(#dimArrow)" markerEnd="url(#dimArrow)" stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
          <text x={center} y={traceY - 50} textAnchor="middle" fontSize="10" fill="rgba(255,255,255,0.6)" fontFamily="ui-monospace, monospace">
            s {s.toFixed(3)} mm
          </text>
        </>
      ) : null}

      <line x1="70" y1={traceY - 12} x2="560" y2={traceY - 12} stroke="rgba(255,255,255,0.06)" strokeDasharray="2 5" />
      <text x="80" y="236" fontSize="9" fill="rgba(255,255,255,0.22)" fontFamily="ui-monospace, monospace">
        {strip ? "symmetric stripline" : diff ? "edge-coupled microstrip" : "microstrip"} · copper thickness exaggerated
      </text>
    </svg>
  );
}