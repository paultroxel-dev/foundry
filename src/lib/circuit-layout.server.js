const boxSchema = {
  type: "object",
  properties: Object.fromEntries(["x", "y", "width", "height"].map((key) => [key, { type: "number" }])),
  required: ["x", "y", "width", "height"],
};
const clamp = (n, low, high, fallback = low) => Number.isFinite(Number(n)) ? Math.max(low, Math.min(high, Number(n))) : fallback;
const cleanBox = (b, fallback) => {
  if (!b || !(b.width > 0) || !(b.height > 0)) return fallback;
  const x = clamp(b.x, 0, 999), y = clamp(b.y, 0, 999);
  return { x, y, width: clamp(b.width, 1, 1000 - x), height: clamp(b.height, 1, 1000 - y) };
};
export const parseCircuitResponse = (raw) => typeof raw === "string" ? JSON.parse(raw.replace(/^```(?:json)?\s*|\s*```$/g, "")) : raw;

/** Locate the photograph once, separately from the mathematical reasoning. */
export async function locateCircuit(file_uri, method) {
  const { invokeLLM } = await import("@/lib/llm.server");
  const raw = await invokeLLM({
    model: "gemini-3-1-pro-preview", // renamed in the Venice catalog; 404s otherwise
    file_urls: [file_uri],
    prompt: [
      "You are locating features on an image, NOT solving a circuit. Inspect the attached full photograph carefully.",
      "All coordinates use ONE frame: the ENTIRE original image is 1000 units wide and 1000 units tall; origin at its upper-left. Do not use coordinates relative to the circuit crop. Do not assume the circuit fills the image.",
      "crop: remove the problem prose above/below the schematic, but KEEP THE FULL IMAGE WIDTH (x=0, width=1000). Locate the top and bottom of the COMPLETE schematic including ALL component values, terminal names, source polarities, ground symbols and wire ends. Never cut any printed component label. If uncertain, retain more of the image.",
      "anchors: locate each relevant physical node, component value and bounded mesh ONCE. Give each a unique short id. Reuse names already printed; name unlabeled nodes A, B, C and the reference GND consistently. Do not put node dots on resistor bodies or unconnected crossings.",
      "kind node: x,y is the actual wire junction or terminal. Put the point exactly where the wire meets the terminal, and on the corner itself where two wires turn; not the middle of a wire and not the centre of a component body. kind loop: x,y is the center of the EMPTY mesh interior, rx,ry keep the ellipse INSIDE its surrounding wires, not on components. kind label: x,y is the component body or source this annotation refers to.",
      "text_x,text_y is a clear spot NEAR that anchor for its short green label, without covering printed text or wires. Separate the label location from the exact target location. The renderer draws a leader between them.",
      "For every component, printed_value is its exact original printed value with unit. value_box bounds ONLY those printed value characters, NOT the reference name, equals sign or symbol. For R1 = ?, bound ONLY the question mark. The value box is at the actual printed text, NOT on the wire or resistor body. Inspect the original glyph baselines and bounding edges carefully. If you cannot confidently locate the value, return value_box null rather than a guessed box.",
      "Keep all coordinates in the full-image frame. Check every anchor against the original image a second time, especially vertical offsets caused by problem prose above the circuit. Do not invent coordinates for unreadable or absent features. At most 24 anchors.",
      `Requested analysis: ${method || "any"}. Include bounded mesh interiors when appropriate, named i1, i2, etc.`,
      "If this is not a readable schematic, return the whole-image crop and an empty anchors array.",
    ].join("\n"),
    response_json_schema: {
      type: "object",
      properties: {
        crop: boxSchema,
        anchors: { type: "array", items: { type: "object", properties: {
          id: { type: "string" }, kind: { type: "string", enum: ["node", "loop", "label"] }, text: { type: "string" },
          x: { type: "number" }, y: { type: "number" }, rx: { type: "number" }, ry: { type: "number" },
          text_x: { type: "number" }, text_y: { type: "number" }, printed_value: { type: "string" },
          value_box: { anyOf: [boxSchema, { type: "null" }] },
        }, required: ["id", "kind", "text", "x", "y", "text_x", "text_y", "printed_value", "value_box"] } },
      }, required: ["crop", "anchors"],
    },
  });
  const result = parseCircuitResponse(raw);
  const seen = new Set();
  const anchors = (result.anchors || []).slice(0, 24).filter((a) => a.id && !seen.has(a.id) && seen.add(a.id)).map((a) => ({
    id: String(a.id).slice(0, 40), kind: ["node", "loop", "label"].includes(a.kind) ? a.kind : "label", text: String(a.text || "").slice(0, 24),
    x: clamp(a.x, 0, 1000), y: clamp(a.y, 0, 1000), rx: clamp(a.rx, 1, 450, 50), ry: clamp(a.ry, 1, 450, 50),
    text_x: clamp(a.text_x, 0, 1000, a.x), text_y: clamp(a.text_y, 0, 1000, a.y),
    printed_value: String(a.printed_value || "").slice(0, 40), value_box: cleanBox(a.value_box, null),
  }));
  return { crop: cleanBox(result.crop, { x: 0, y: 0, width: 1000, height: 1000 }), anchors };
}