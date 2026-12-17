import { useMemo } from "react";
import Markdown from "@/components/Markdown";
import { getWidget } from "./widgets";
import { lessonWidgets } from "@/content/lesson-widgets";

const DIRECTIVE = /^::widget\s+([a-z0-9-:,]+)::$/gm;

function split(body) {
  const parts = [];
  let last = 0;
  let m;
  DIRECTIVE.lastIndex = 0;
  while ((m = DIRECTIVE.exec(body)) !== null) {
    if (m.index > last) parts.push({ type: "md", text: body.slice(last, m.index) });
    parts.push({ type: "widget", name: m[1] });
    last = m.index + m[0].length;
  }
  if (last < body.length) parts.push({ type: "md", text: body.slice(last) });
  return parts;
}

export default function LessonBody({ body, lessonId, subjectId }) {
  const parts = useMemo(() => split(body || ""), [body]);
  const extras = useMemo(() => lessonWidgets(lessonId, subjectId), [lessonId, subjectId]);

  return (
    <>
      {parts.map((p, i) => {
        if (p.type === "widget") {
          const Widget = getWidget(p.name);
          if (!Widget) return null;
          return <Widget key={`w-${p.name}-${i}`} name={p.name} />;
        }
        if (!p.text.trim()) return null;
        return <Markdown key={`md-${i}`}>{p.text}</Markdown>;
      })}

      {extras.length > 0 && (
        <section className="mt-10">
          <p className="flex items-center gap-2 border-b border-white/[0.07] pb-3 font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/30">
            interactive · try it before you move on
          </p>
          {extras.map((e, i) => {
            const Widget = getWidget(e.w);
            if (!Widget) return null;
            return <Widget key={`x-${e.w}-${i}`} {...e.props} />;
          })}
        </section>
      )}
    </>
  );
}