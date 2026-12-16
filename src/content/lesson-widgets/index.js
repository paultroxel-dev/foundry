import { FOUNDATIONS_A_WIDGETS } from "./foundations-a";
import { FOUNDATIONS_B_WIDGETS } from "./foundations-b";
import { COURSE_WIDGETS } from "./courses";
import { AI_WIDGETS } from "./ai";

const MAP = {
  ...FOUNDATIONS_A_WIDGETS,
  ...FOUNDATIONS_B_WIDGETS,
  ...COURSE_WIDGETS,
  ...AI_WIDGETS,
};

// One entry per lesson becomes up to three widgets, in a fixed order, so a
// lesson never shows two sliders in a row and always gets at least two things
// to touch. Physics lessons are keyed "physics:<lesson>" where ids collide.
export function lessonWidgets(lessonId, subjectId) {
  if (!lessonId) return [];
  const spec = (subjectId && MAP[`${subjectId}:${lessonId}`]) || MAP[lessonId];
  if (!spec) return [];

  const out = [];
  if (spec.model) {
    out.push({
      w: "model",
      props: {
        model: spec.model,
        ...(spec.mp ? { params: spec.mp } : {}),
        ...(spec.mt ? { title: spec.mt } : {}),
        ...(spec.mh ? { hint: spec.mh } : {}),
      },
    });
  }
  if (spec.match) {
    out.push({ w: "match", props: { pairs: spec.match, prompt: spec.prompt } });
  }
  if (spec.order) {
    out.push({ w: "order", props: { steps: spec.order, prompt: spec.prompt } });
  }
  if (spec.ask) {
    out.push({ w: "ask", props: spec.ask });
  }
  return out;
}

export function hasLessonWidgets(lessonId, subjectId) {
  return lessonWidgets(lessonId, subjectId).length > 0;
}