import {
  BookMarked,
  BookOpen,
  Camera,
  CircuitBoard,
  ClipboardCheck,
  ClipboardList,
  Code2,
  Compass,
  Cpu,
  Dumbbell,
  FileSearch,
  Flag,
  FlaskConical,
  Gamepad2,
  GraduationCap,
  Hammer,
  Layers,
  Library,
  ListChecks,
  MessagesSquare,
  Mic,
  Rss,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Terminal,
  Wrench,
} from "lucide-react";

// Five groups, three columns max, no column longer than five rows.
//
// House rule (directive A, 2026-12-18): every destination gets exactly ONE
// door in this menu. Anything that used to appear twice — /judge, the
// engineering-software course, /labs — now lives in the group that owns it,
// and other pages link to it as body copy instead. Courses are first-class:
// the six curriculum tracks are one tap from the Courses group, and every
// course is reachable from the track anchor it belongs to.
export const NAV_GROUPS = [
  {
    id: "courses",
    label: "Courses",
    icon: GraduationCap,
    columns: [
      {
        label: "Start here",
        items: [
          { to: "/learn", label: "Curriculum", hint: "Every course, in order", icon: GraduationCap },
          { to: "/next", label: "Next up", hint: "Your next lesson", icon: Compass },
          { to: "/focus", label: "Focus mode", hint: "One lesson, no chrome", icon: Target },
          { to: "/syllabus", label: "Syllabus map", hint: "Mapped to your course", icon: BookOpen },
        ],
      },
      {
        label: "By track",
        items: [
          {
            to: "/learn",
            hash: "foundations",
            label: "Foundations",
            hint: "Maths, physics, EE, signals",
            icon: Layers,
          },
          {
            to: "/learn",
            hash: "physical",
            label: "Physical",
            hint: "Board-level hardware",
            icon: CircuitBoard,
          },
          {
            to: "/learn",
            hash: "firmware",
            label: "Firmware",
            hint: "Reversing what nobody meant you to read",
            icon: Cpu,
          },
        ],
      },
      {
        label: "By track, continued",
        items: [
          {
            to: "/learn",
            hash: "analysis",
            label: "Analysis",
            hint: "Side channel, faults, crypto",
            icon: ShieldCheck,
          },
          {
            to: "/learn",
            hash: "programming",
            label: "Programming",
            hint: "Linux CLI, C, the languages",
            icon: Code2,
          },
          {
            to: "/learn",
            hash: "craft",
            label: "Craft",
            hint: "AI, engineering software, career",
            icon: Sparkles,
          },
        ],
      },
    ],
  },
  {
    id: "practice",
    label: "Practice",
    icon: FlaskConical,
    columns: [
      {
        label: "Drill",
        items: [
          { to: "/drills", label: "Drills", hint: "Timed, repeatable reps", icon: Dumbbell },
          {
            to: "/practice",
            label: "Practice problems",
            hint: "Worked and unsolved sets",
            icon: ListChecks,
          },
          {
            to: "/problem-sets",
            label: "Problem sets",
            hint: "Chapter problems, worked",
            icon: ClipboardList,
          },
          { to: "/flashcards", label: "Flashcards", hint: "Recall on a schedule", icon: Sparkles },
          { to: "/games", label: "Games", hint: "Scored simulations", icon: Gamepad2 },
        ],
      },
      {
        label: "Assess",
        items: [
          {
            to: "/quizzes",
            label: "Quizzes & exams",
            hint: "Graded, with explanations",
            icon: ListChecks,
          },
          {
            to: "/checkpoints",
            label: "Checkpoints",
            hint: "Course-end assessment",
            icon: ClipboardCheck,
          },
          { to: "/capstone", label: "Capstone", hint: "One job, end to end", icon: ClipboardList },
          { to: "/mastery", label: "Mastery", hint: "Weakest first, with a plan", icon: Target },
        ],
      },
      {
        label: "Code & compete",
        items: [
          {
            to: "/judge",
            label: "Programming gym",
            hint: "Type it whole, get graded",
            icon: Terminal,
          },
          { to: "/ctf", label: "CTF arena", hint: "Puzzles and walkthroughs", icon: Flag },
          { to: "/playground", label: "Playground", hint: "Ten more ways in", icon: Sparkles },
        ],
      },
    ],
  },
  {
    id: "bench",
    label: "Bench",
    icon: Wrench,
    columns: [
      {
        label: "Hands-on",
        items: [
          {
            to: "/labs",
            label: "Lab bench",
            hint: "Simulators and hardware",
            icon: FlaskConical,
          },
          { to: "/projects", label: "Projects", hint: "The build ladder, in order", icon: Hammer },
          { to: "/builds", label: "Bench builds", hint: "Step by step, at your bench", icon: Wrench },
          {
            to: "/worksheets",
            label: "Lab worksheets",
            hint: "Code a lab, write it up",
            icon: ClipboardList,
          },
        ],
      },
      {
        label: "Instruments",
        items: [
          {
            to: "/tools",
            label: "Electronics tools",
            hint: "Parts, circuits, meters",
            icon: CircuitBoard,
          },
          { to: "/kit", label: "Bench kit", hint: "Instruments and setup", icon: Cpu },
          {
            to: "/required-hardware",
            label: "Required hardware",
            hint: "Every instrument, by category",
            icon: Layers,
          },
        ],
      },
      {
        label: "Logbook",
        items: [
          { to: "/sops", label: "Tool SOPs", hint: "Step by step", icon: Wrench },
          { to: "/bench-log", label: "Bench log", hint: "Your own measurements", icon: ClipboardList },
          { to: "/lab-photos", label: "Bench photos", hint: "Real setups, close up", icon: Camera },
        ],
      },
    ],
  },
  {
    id: "reference",
    label: "Reference",
    icon: Library,
    columns: [
      {
        label: "Look it up",
        items: [
          { to: "/encyclopedia", label: "Encyclopedia", hint: "Concepts, in depth", icon: BookOpen },
          { to: "/compendium", label: "Glossary", hint: "One definition each", icon: Library },
          { to: "/cheatsheet", label: "Cheat sheet", hint: "Commands that copy", icon: Terminal },
          { to: "/search", label: "Search", hint: "Full text, everywhere", icon: Search },
        ],
      },
      {
        label: "Elsewhere",
        items: [
          { to: "/works-cited", label: "Works cited", hint: "Every reference, aggregated", icon: BookMarked },
          { to: "/newsfeed", label: "The wire", hint: "New research, live", icon: Rss },
          { to: "/community", label: "Community", hint: "Feeds, meetups, hubs", icon: Compass },
          { to: "/further-education", label: "Further education", hint: "Courses, books, lectures", icon: Compass },
          { to: "/privacy", label: "Privacy & security", hint: "OS, VPNs, hygiene", icon: ShieldCheck },
        ],
      },
    ],
  },
  {
    id: "career",
    label: "Career",
    icon: BookMarked,
    columns: [
      {
        label: "Career",
        items: [
          { to: "/career", label: "Career", hint: "Paths, roles, portfolio", icon: BookMarked },
          {
            to: "/courses/$courseId",
            params: { courseId: "career" },
            label: "Career & craft",
            hint: "Resume, portfolio, GitHub",
            icon: GraduationCap,
          },
          { to: "/interview", label: "Interview prep", hint: "Generic to the hardest", icon: MessagesSquare },
          { to: "/mock-interview", label: "Mock interview", hint: "Scored, with a rubric", icon: Mic },
          {
            to: "/resume-grader",
            label: "Resume grader",
            hint: "Screened against the level",
            icon: FileSearch,
          },
        ],
      },
    ],
  },
];

export function groupIsActive(group, pathname) {
  return group.columns.some((c) =>
    c.items.some((i) => {
      // A parameterised destination ("/courses/$courseId") is active on the
      // family of URLs it matches, not on its literal template.
      if (i.to.includes("$")) {
        const prefix = i.to.split("$")[0].replace(/\/$/, "");
        return pathname === prefix || pathname.startsWith(prefix + "/");
      }
      return pathname === i.to || pathname.startsWith(i.to + "/");
    })
  );
}

/** The group that owns the current page, for the mobile sheet's default row. */
export function groupForPath(pathname) {
  const match = NAV_GROUPS.find((g) => groupIsActive(g, pathname));
  return match ? match.id : NAV_GROUPS[0].id;
}
