import { locateCircuit, parseCircuitResponse } from "@/lib/circuit-layout.server";

const strings = (value) => (Array.isArray(value) ? value : value ? [value] : []).filter(Boolean).map(String);
const text = (value, limit = 12000) => String(value || "").trim().slice(0, limit);
const stringArray = { type: "array", items: { type: "string" } };
const stepSchema = {
  type: "object",
  properties: {
    title: { type: "string" }, working: { type: "string" }, result: { type: "string" },
    emphasis: { type: "object", properties: {
      caption: { type: "string" },
      notes: { type: "array", items: { type: "object", properties: { anchor: { type: "string" }, text: { type: "string" } }, required: ["anchor", "text"] } },
      marks: { type: "array", items: { type: "object", properties: { anchor_id: { type: "string" }, text: { type: "string" } }, required: ["anchor_id", "text"] } },
      value_changes: { type: "array", items: { type: "object", properties: { anchor_id: { type: "string" }, before: { type: "string" }, after: { type: "string" } }, required: ["anchor_id", "before", "after"] } },
    }, required: ["caption", "notes", "marks", "value_changes"] },
  }, required: ["title", "working", "result", "emphasis"],
};

/** Ground coordinates first. The solver can refer to these anchors but cannot move them. */
export async function solveCircuitPhoto(data) {
  const layout = await locateCircuit(data.file_uri, data.method);
  const { invokeLLM } = await import("@/lib/llm.server");
  const raw = await invokeLLM({
    file_urls: [data.file_uri],
    prompt: [
      "You are a rigorous circuits instructor solving a photographed problem. Transcribe the actual circuit, then show every algebraic step with numbers substituted and SI units.",
      "readback: exact component references, values, connectivity, source polarities and directions. Identify anything unreadable or ambiguous instead of inventing values or connections. A crossing is not a junction unless indicated. asked: the requested quantity. method: your method and why. assumptions: only unavoidable assumptions.",
      "Use 4 to 10 steps with short prose titles, working and result. Every step follows the last and reuses established quantities. Show actual equations and intermediate substitutions on separate lines. Before reducing series or parallel components, verify their connectivity and show the equivalent-value equation. Never skip a reduction.",
      String.raw`LATEX: Use \( ... \) for inline mathematics and \[ ... \] for displayed equations in ALL written fields, including readback, working, results, notes, final answer, checks and pitfalls. Use \frac, subscripts, \Omega, \mathrm{V}, \mathrm{A}, \text and aligned environments where appropriate. Working interleaves clear explanation with display equations. Do not use Markdown code fences, dollar signs for currency, or plain ASCII math in place of LaTeX. JSON-escape every backslash correctly.`,
      "IMAGE RULES: Every picture uses the original photograph. The initial picture includes the whole problem; following steps show ONLY the cropped schematic. No schematic is redrawn or generated, and the original connectivity never changes. Explain source deactivation or equivalent circuits in words; do not pretend that the original components physically changed.",
      "The following independently measured anchor map is fixed. Coordinates are full-image units. Use these node and mesh names consistently with the photo. NEVER output coordinates or create another anchor. Each emphasis.marks entry references an existing anchor_id and a short plain-text label, at most 18 characters (Unicode units, NOT LaTeX in on-image marks). Select only anchors needed by this step. Node dots and loop circles persist automatically. Use a loop anchor for mesh currents.",
      JSON.stringify(layout),
      "emphasis.caption: one short sentence describing this operation. emphasis.notes: 1 to 3 short new facts/equations established by this step, with anchor naming the node/component and text using LaTeX. Do not repeat the initial problem statement and do not introduce future results.",
      "emphasis.value_changes: use ONLY when a displayed value at an existing component/quantity is genuinely superseded, corrected, or evaluated from a symbolic/unknown value. Reference its anchor_id, before the exact prior value, and after the replacement in short plain text with Unicode engineering units. The renderer crosses out the original printed value and writes the new value immediately beside it. Never change a resistor/source's physical value merely because you calculated its current or voltage, and never overwrite one resistor with a network equivalent. Use notes or a normal mark for those separate quantities. Empty array when nothing is replaced.",
      "answer: final quantity with unit and engineering prefix, in LaTeX. checks: 1 to 3 independent checks such as KCL/KVL residuals, power balance, units or limiting cases. pitfalls: 1 to 3 mistakes specific to this circuit. confidence: high, medium, low or unreadable.",
      data.method && data.method !== "any" ? `Use ${data.method} analysis if valid for this circuit and explain why. For mesh, explicitly choose loop-current directions using the loop anchors and write the KVL equation, even if a current is already known.` : "Choose the most reliable method for this circuit.",
      data.note ? `Student's additional information: ${data.note}` : "",
      "If not a readable circuit, explain in readback, leave steps empty, and set confidence unreadable. Never invent an answer. Keep prose fields under 120 words, except step working.",
    ].filter(Boolean).join("\n"),
    response_json_schema: { type: "object", properties: {
      readback: { type: "string" }, asked: { type: "string" }, method: { type: "string" }, assumptions: stringArray,
      steps: { type: "array", items: stepSchema }, answer: { type: "string" }, checks: stringArray, pitfalls: stringArray, confidence: { type: "string" },
    }, required: ["readback", "asked", "method", "assumptions", "steps", "answer", "checks", "pitfalls", "confidence"] },
  });
  const parsed = parseCircuitResponse(raw);
  const anchors = new Map(layout.anchors.map((anchor) => [anchor.id, anchor]));
  const steps = (parsed.steps || []).slice(0, 10).map((step) => ({
    title: text(step.title, 120), working: text(step.working), result: text(step.result, 1000),
    emphasis: {
      caption: text(step.emphasis?.caption, 300),
      notes: (step.emphasis?.notes || []).slice(0, 4).map((note) => ({ anchor: text(anchors.get(note.anchor)?.text || note.anchor, 40), text: text(note.text, 500) })),
      marks: (step.emphasis?.marks || []).slice(0, 6).filter((m) => anchors.has(m.anchor_id)).map((m) => ({ ...anchors.get(m.anchor_id), text: text(m.text, 24) || anchors.get(m.anchor_id).text })),
      value_changes: (step.emphasis?.value_changes || []).slice(0, 6).filter((m) => anchors.has(m.anchor_id) && m.after && m.before !== m.after).map((m) => ({ ...anchors.get(m.anchor_id), before: text(m.before, 40), after: text(m.after, 40) })),
    },
  })).filter((step) => step.title || step.working || step.result);
  const result = {
    readback: text(parsed.readback), asked: text(parsed.asked), method: text(parsed.method), assumptions: strings(parsed.assumptions),
    crop: layout.crop, labels: layout.anchors.filter((anchor) => anchor.kind === "node"), steps,
    answer: text(parsed.answer), checks: strings(parsed.checks), pitfalls: strings(parsed.pitfalls), confidence: text(parsed.confidence, 30).toLowerCase() || "unknown",
  };
  if (!steps.length && !result.answer && result.confidence !== "unreadable") throw new Error("The solver came back empty. Try a sharper photo.");
  return result;
}