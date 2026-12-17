import { ALL_LESSONS } from "@/content/courses";
import { LABS } from "@/content/labs";
import { CTF } from "@/content/ctf";
import { DRILLS } from "@/content/drills";
import { SOPS } from "@/content/sops";
import { ENCYCLOPEDIA } from "@/content/encyclopedia";
import { COMPENDIUM } from "@/content/compendium";
import { CHEATSHEET } from "@/content/cheatsheet";
import { FOUNDATION_LESSONS } from "@/content/foundations";
import { ALL_PROBLEMS } from "@/content/practice";
import { PRIVACY_SEARCH } from "@/content/privacy";
import { QUIZ_SETS } from "@/content/quizzes";
import { FLASHCARDS } from "@/content/flashcards";
import { DRILL_CARDS } from "@/content/flashcards-extra";
import { SEARCH_PAGES } from "@/lib/searchPages";

// Accents would otherwise make "thevenin" miss "Thévenin" and "Kocher" miss
// "Kocher's" — strip them for matching only.
function plain(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function strip(value) {
  return plain(value)
    .replace(/```[\s\S]*?```/g, (block) => block.replace(/```\w*/g, " "))
    .replace(/::widget\s+[a-z0-9-:,]+::/g, " ")
    .replace(/\[\[(\d+)\]\]/g, " ")
    .replace(/[`*_>#|]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

let cache = null;

function build() {
  const items = [];

  ALL_LESSONS.forEach((l) =>
    items.push({
      key: `lesson-${l.id}`,
      label: l.title,
      sub: `${l.courseTitle} · lesson`,
      type: "lesson",
      to: "/lessons/$lessonId",
      params: { lessonId: l.id },
      hay: strip(`${l.title} ${l.summary} ${l.courseTitle} ${l.body}`),
      text: strip(l.body),
    })
  );

  LABS.forEach((l) =>
    items.push({
      key: `lab-${l.id}`,
      label: l.title,
      sub: `lab bench · ${l.difficulty}`,
      type: "lab",
      to: "/labs/$labId",
      params: { labId: l.id },
      hay: strip(`${l.title} ${l.blurb} ${(l.objectives || []).join(" ")} ${(l.steps || []).join(" ")}`),
      text: strip(`${l.blurb} ${(l.steps || []).join(" ")}`),
    })
  );

  CTF.forEach((c) =>
    items.push({
      key: `ctf-${c.id}`,
      label: c.title,
      sub: `ctf · ${c.category} · ${c.points} pts`,
      type: "ctf",
      to: "/ctf/$challengeId",
      params: { challengeId: c.id },
      hay: strip(`${c.title} ${c.brief} ${c.prompt || ""} ${c.category}`),
      text: strip(`${c.brief} ${c.prompt || ""}`),
    })
  );

  DRILLS.forEach((d) =>
    items.push({
      key: `drill-${d.id}`,
      label: d.title,
      sub: "timed drill",
      type: "drill",
      to: "/drills/$drillId",
      params: { drillId: d.id },
      hay: strip(`${d.title} ${d.blurb || ""} ${d.desc || ""} ${(d.steps || []).join(" ")}`),
      text: strip(`${d.blurb || ""} ${d.desc || ""}`),
    })
  );

  SOPS.forEach((s) =>
    items.push({
      key: `sop-${s.id}`,
      label: `${s.tool}: ${s.variant}`,
      sub: "tool procedure",
      type: "sop",
      to: "/sops/$sopId",
      params: { sopId: s.id },
      hay: strip(`${s.tool} ${s.variant} ${s.purpose} ${(s.steps || []).map((x) => `${x.title || ""} ${x.body || ""}`).join(" ")}`),
      text: strip(`${s.purpose} ${(s.steps || []).map((x) => x.body || "").join(" ")}`),
    })
  );

  ENCYCLOPEDIA.forEach((e) =>
    items.push({
      key: `enc-${e.id}`,
      label: e.title,
      sub: `encyclopedia · ${e.category}`,
      type: "article",
      to: "/encyclopedia/$entryId",
      params: { entryId: e.id },
      hay: strip(`${e.title} ${e.dek} ${(e.tags || []).join(" ")} ${e.body || ""}`),
      text: strip(`${e.dek} ${e.body || ""}`),
    })
  );

  COMPENDIUM.forEach((e) =>
    items.push({
      key: `term-${e.id}`,
      label: e.term,
      sub: `glossary · ${e.category}`,
      type: "term",
      to: "/compendium",
      params: {},
      hay: strip(`${e.term} ${e.body} ${(e.tags || []).join(" ")}`),
      text: strip(e.body),
    })
  );

  CHEATSHEET.forEach((g) =>
    g.items.forEach((it) =>
      items.push({
        key: `cmd-${g.title}-${it.cmd}`,
        label: it.cmd,
        sub: `cheat sheet · ${g.title}`,
        type: "command",
        to: "/cheatsheet",
        params: {},
        hay: strip(`${it.cmd} ${it.note} ${g.title}`),
        text: strip(it.note),
      })
    )
  );

  FOUNDATION_LESSONS.forEach((l) =>
    items.push({
      key: `foundation-${l.id}`,
      label: l.title,
      sub: `foundations · ${l.subjectTitle}`,
      type: "foundation",
      to: "/foundations/$subjectId/$lessonId",
      params: { subjectId: l.subjectId, lessonId: l.id },
      hay: strip(
        `${l.title} ${l.summary} ${l.body} ${(l.essential || []).join(" ")} ${l.subjectTitle}`
      ),
      text: strip(`${l.summary} ${l.body}`),
    })
  );

  ALL_PROBLEMS.forEach((p) =>
    items.push({
      key: `problem-${p.id}`,
      label: p.title,
      sub: `practice · ${p.level} · ${p.kind}`,
      type: "problem",
      to: "/practice",
      params: {},
      hay: strip(`${p.title} ${p.prompt} ${p.hint || ""} ${p.solution}`),
      text: strip(p.prompt),
    })
  );

  QUIZ_SETS.forEach((s) =>
    items.push({
      key: `quiz-${s.id}`,
      label: s.title,
      sub: `quiz · ${s.track} · ${s.questions.length} questions`,
      type: "quiz",
      to: "/quizzes/$quizId",
      params: { quizId: s.id },
      hay: strip(`${s.title} ${s.blurb} ${s.questions.map((q) => q.prompt).join(" ")}`),
      text: strip(`${s.blurb} ${s.questions.map((q) => q.prompt).join(" ")}`),
    })
  );

  FLASHCARDS.forEach((c) =>
    items.push({
      key: `card-${c.id}`,
      label: c.front,
      sub: `flashcard · ${c.category}`,
      type: "card",
      to: "/flashcards",
      params: {},
      hay: strip(`${c.front} ${c.back} ${(c.tags || []).join(" ")}`),
      text: strip(c.back),
    })
  );

  DRILL_CARDS.forEach((c) =>
    items.push({
      key: `card-${c.id}`,
      label: c.front,
      sub: `flashcard · ${c.category}`,
      type: "card",
      to: "/flashcards",
      params: {},
      hay: strip(`${c.front} ${c.back} ${(c.tags || []).join(" ")}`),
      text: strip(c.back),
    })
  );

  PRIVACY_SEARCH.forEach((p) =>
    items.push({
      key: `privacy-${p.id}`,
      label: p.title,
      sub: p.sub,
      type: "guide",
      to: "/privacy",
      params: {},
      hay: strip(`${p.title} ${p.sub} ${p.body}`),
      text: strip(p.body),
    })
  );

  SEARCH_PAGES.forEach((p) =>
    items.push({
      key: `page-${p.to}`,
      label: p.label,
      sub: p.sub,
      type: "page",
      to: p.to,
      params: {},
      hay: strip(`${p.label} ${p.sub} ${p.hay}`),
      text: strip(p.hay),
    })
  );

  return items;
}

export function getSearchIndex() {
  if (!cache) cache = build();
  return cache;
}

export const SEARCH_TYPES = [
  { id: "lesson", label: "Lessons" },
  { id: "foundation", label: "Foundations" },
  { id: "problem", label: "Practice" },
  { id: "lab", label: "Labs" },
  { id: "ctf", label: "CTF" },
  { id: "drill", label: "Drills" },
  { id: "sop", label: "SOPs" },
  { id: "article", label: "Encyclopedia" },
  { id: "term", label: "Glossary" },
  { id: "command", label: "Cheat sheet" },
  { id: "quiz", label: "Quizzes" },
  { id: "card", label: "Flashcards" },
  { id: "guide", label: "Privacy" },
  { id: "page", label: "Pages" },
];

export function snippet(item, query, radius = 90) {
  const q = query.trim().toLowerCase();
  if (!q) return item.text.slice(0, radius * 2);
  const at = item.text.indexOf(q.split(/\s+/)[0]);
  if (at === -1) return item.text.slice(0, radius * 2);
  const start = Math.max(0, at - radius);
  return `${start > 0 ? "…" : ""}${item.text.slice(start, at + radius + q.length)}…`;
}

/** Every token must appear somewhere in the item; title matches rank first. */
export function searchContent(query, type) {
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!tokens.length) return [];

  const pool = getSearchIndex().filter((i) => !type || i.type === type);
  const titleHits = [];
  const bodyHits = [];

  for (const item of pool) {
    const inTitle = tokens.every((t) => item.label.toLowerCase().includes(t));
    const inAll = tokens.every((t) => item.hay.includes(t));
    if (inTitle) titleHits.push(item);
    else if (inAll) bodyHits.push(item);
  }

  return [...titleHits, ...bodyHits];
}