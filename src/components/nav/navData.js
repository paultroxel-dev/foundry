import {
  BookMarked,
  Code2,
  BookOpen,
  Camera,
  CircuitBoard,
  ClipboardCheck,
  ClipboardList,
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
  Workflow,
  Wrench,
} from "lucide-react";

// Five groups, three columns max, no column longer than five rows. Programming
// gets its own group: six language courses plus the judge gym for free practice. The menu is a
// way in, not an index: lists that are really filters (foundation subjects,
// course tracks, lab disciplines) live on the page that owns them, where the
// reader can see the results beside the filter.
export const NAV_GROUPS = [
  {
    id: "learn",
    label: "Learn",
    icon: GraduationCap,
    footer: { to: "/learn", label: "All courses" },
    columns: [
      {
        label: "Start here",
        items: [
          { to: "/learn", label: "Curriculum", hint: "Every course, in order", icon: GraduationCap },
          { to: "/next", label: "Next up", hint: "Your next lesson", icon: Compass },
          { to: "/focus", label: "Focus mode", hint: "One lesson, no chrome", icon: Target },
        ],
      },
      {
        label: "Supplemental learning",
        items: [
          {
            to: "/foundations",
            label: "Foundations",
            hint: "Maths, physics, EE, signals",
            icon: Layers,
          },
          {
            to: "/courses/$courseId",
            params: { courseId: "ai" },
            label: "AI for engineers",
            hint: "Prompting, agents, evaluation",
            icon: Workflow,
          },
          {
            to: "/courses/$courseId",
            params: { courseId: "software" },
            label: "Engineering software",
            hint: "CAD, MATLAB, Ghidra, SPICE",
            icon: Terminal,
          },
          { to: "/syllabus", label: "Syllabus map", hint: "Mapped to your course", icon: BookOpen },
        ],
      },
      {
        label: "Check your progress",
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
    ],
  },
  {
    id: "practice",
    label: "Practice",
    icon: FlaskConical,
    footer: { to: "/labs", label: "Lab bench" },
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
            to: "/tools",
            label: "Electronics tools",
            hint: "Parts, circuits, meters",
            icon: CircuitBoard,
          },
          { to: "/ctf", label: "CTF arena", hint: "Puzzles and walkthroughs", icon: Flag },
        ],
      },
      {
        label: "Write & grade",
        items: [
          {
            to: "/judge",
            label: "Programming gym",
            hint: "Type it whole, get graded",
            icon: Terminal,
          },
          {
            to: "/playground",
            label: "Playground",
            hint: "Ten more ways in",
            icon: Sparkles,
          },
          {
            to: "/worksheets",
            label: "Lab worksheets",
            hint: "Code a lab, write it up",
            icon: ClipboardList,
          },
        ],
      },
      {
        label: "Repetition",
        items: [
          { to: "/drills", label: "Drills", hint: "Timed, repeatable reps", icon: Dumbbell },
          {
            to: "/practice",
            label: "Practice problems",
            hint: "Worked and unsolved sets",
            icon: ListChecks,
          },
          { to: "/games", label: "Games", hint: "Scored simulations", icon: Gamepad2 },
          { to: "/flashcards", label: "Flashcards", hint: "Recall on a schedule", icon: Sparkles },
          { to: "/problem-sets", label: "Problem sets", hint: "Chapter problems, worked", icon: ListChecks },
        ],
      },
    ],
  },
  {
    id: "programming",
    label: "Programming",
    icon: Code2,
    footer: { to: "/judge", label: "Programming gym" },
    columns: [
      {
        label: "Languages",
        items: [
          {
            to: "/courses/$courseId",
            params: { courseId: "linuxcli" },
            label: "Linux CLI",
            hint: "The shell every tool assumes",
            icon: Terminal,
          },
          {
            to: "/courses/$courseId",
            params: { courseId: "c" },
            label: "C on the Metal",
            hint: "Fixed widths, pointers, masks — live",
            icon: Code2,
          },
          { to: "/learn", label: "Python", hint: "Automation and lab glue — pour queued", icon: Code2 },
          { to: "/learn", label: "C++", hint: "Modern toolchains, RAII — pour queued", icon: Code2 },
          { to: "/learn", label: "Assembly", hint: "Read what the CPU reads — pour queued", icon: Code2 },
        ],
      },
      {
        label: "More languages",
        items: [
          { to: "/learn", label: "Rust", hint: "Memory safety, on purpose — pour queued", icon: Code2 },
          {
            to: "/judge",
            label: "Programming gym",
            hint: "Free practice, all languages",
            icon: Terminal,
          },
          {
            to: "/courses/$courseId",
            params: { courseId: "software" },
            label: "Engineering software",
            hint: "CAD, MATLAB, Ghidra, SPICE",
            icon: Terminal,
          },
        ],
      },
    ],
  },
  {
    id: "reference",
    label: "Reference",
    icon: Library,
    footer: { to: "/search", label: "Search everything" },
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
        label: "At the bench",
        items: [
          { to: "/sops", label: "Tool SOPs", hint: "Step by step", icon: Wrench },
          {
            to: "/required-hardware",
            label: "Required hardware",
            hint: "Every instrument, by category",
            icon: Layers,
          },
          { to: "/kit", label: "Bench kit", hint: "Instruments and setup", icon: Cpu },
          { to: "/lab-photos", label: "Bench photos", hint: "Real setups, close up", icon: Camera },
          { to: "/bench-log", label: "Bench log", hint: "Your own measurements", icon: ClipboardList },
        ],
      },
    ],
  },
  {
    id: "beyond",
    label: "Beyond",
    icon: Compass,
    footer: { to: "/career", label: "Career & craft" },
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
            icon: BookMarked,
          },
          {
            to: "/interview",
            label: "Interview prep",
            hint: "Generic to the hardest",
            icon: MessagesSquare,
          },
          { to: "/mock-interview", label: "Mock interview", hint: "Scored, with a rubric", icon: Mic },
          { to: "/resume-grader", label: "Resume grader", hint: "Screened against the level", icon: FileSearch },
        ],
      },
      {
        label: "Elsewhere",
        items: [
          {
            to: "/further-education",
            label: "Further education",
            hint: "Courses, books, lectures",
            icon: Compass,
          },
          { to: "/community", label: "Community", hint: "Feeds, meetups, hubs", icon: Compass },
          { to: "/newsfeed", label: "The wire", hint: "New research, live", icon: Rss },
          { to: "/works-cited", label: "Works cited", hint: "Every reference, aggregated", icon: BookMarked },
          { to: "/privacy", label: "Privacy & security", hint: "OS, VPNs, hygiene", icon: ShieldCheck },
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