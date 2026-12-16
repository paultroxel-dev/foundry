import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import DesktopNav from "@/components/nav/DesktopNav";
import MobileMenu from "@/components/nav/MobileMenu";
import CommandPalette from "@/components/search/CommandPalette";
import ComfortMenu from "@/components/ComfortMenu";
import AccountButton from "@/components/sync/AccountButton";
import ProgressSync from "@/components/sync/ProgressSync";
import BookmarkRecorder from "@/components/layout/BookmarkRecorder";

function Mark() {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
      <path
        d="M16 2.5 27.5 9v14L16 29.5 4.5 23V9z"
        fill="none"
        stroke="url(#mg)"
        strokeWidth="1.4"
      />
      <path d="M11 12h10M11 16h10M11 20h6" stroke="#5eead4" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
      <circle cx="23.5" cy="20" r="1.7" fill="#fbbf24" />
      <defs>
        <linearGradient id="mg" x1="4" y1="2" x2="28" y2="30">
          <stop stopColor="#5eead4" stopOpacity="0.9" />
          <stop offset="1" stopColor="#5eead4" stopOpacity="0.15" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function SiteLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-ink">
      <ProgressSync />
      <BookmarkRecorder />
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0 grid-lines opacity-60" />
        <div className="absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-mint/[0.055] blur-[130px]" />
      </div>

      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-ink/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-6 px-5 lg:px-10">
          <Link to="/" className="flex items-center gap-2.5">
            <Mark />
            <span className="font-heading text-[15px] font-medium uppercase tracking-[0.22em] text-foreground">
              Foundry
            </span>
          </Link>

          <DesktopNav />

          <div className="ml-auto flex items-center gap-2">
            <CommandPalette />
            <ComfortMenu />
            <AccountButton />
            <Link
              to="/progress"
              className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-[13px] text-foreground/85 transition-colors hover:border-mint/40 hover:text-foreground sm:flex"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-mint animate-pulse-soft" />
              My progress
            </Link>
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded-full border border-white/10 p-2 text-foreground/80 lg:hidden"
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && <MobileMenu onNavigate={() => setMobileOpen(false)} />}
      </header>

      <main className="relative z-10">{children}</main>

      <footer className="relative z-10 mt-24 border-t border-white/[0.06] bg-ink/60">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 py-12 lg:flex-row lg:items-start lg:justify-between lg:px-10">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <Mark />
              <span className="font-heading text-[13px] uppercase tracking-[0.22em]">Foundry</span>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
              A hardware and embedded security academy. Logic gates to power traces, buffers to
              boot chains. Everything runs in the browser, nothing is gated.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">Study</p>
              <div className="mt-3 grid gap-2 text-[13px] text-muted-foreground">
                <Link to="/next" className="hover:text-foreground">Next up</Link>
                <Link to="/learn" className="hover:text-foreground">Curriculum</Link>
                <Link to="/foundations" className="hover:text-foreground">Foundations</Link>
                <Link to="/encyclopedia" className="hover:text-foreground">Encyclopedia</Link>
                <Link to="/compendium" className="hover:text-foreground">Glossary</Link>
                <Link to="/further-education" className="hover:text-foreground">Further education</Link>
                <Link to="/privacy" className="hover:text-foreground">Digital privacy</Link>
                <Link to="/drills" className="hover:text-foreground">Drills</Link>
                <Link to="/practice" className="hover:text-foreground">Practice</Link>
                <Link to="/quizzes" className="hover:text-foreground">Quizzes & exams</Link>
              </div>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">Practice</p>
              <div className="mt-3 grid gap-2 text-[13px] text-muted-foreground">
                <Link to="/labs" className="hover:text-foreground">Lab bench</Link>
                <Link to="/playground" className="hover:text-foreground">Playground</Link>
                <Link to="/kit" className="hover:text-foreground">Bench kit</Link>
                <Link to="/sops" className="hover:text-foreground">Tool SOPs</Link>
                <Link to="/cheatsheet" className="hover:text-foreground">Cheat sheet</Link>
                <Link to="/ctf" className="hover:text-foreground">CTF arena</Link>
                <Link to="/bench-log" className="hover:text-foreground">Bench log</Link>
                <Link to="/flashcards" className="hover:text-foreground">Flashcards</Link>
                <Link to="/progress" className="hover:text-foreground">Progress</Link>
              </div>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">Access</p>
              <div className="mt-3 grid gap-2 text-[13px] text-muted-foreground">
                <span>Read-aloud on every lesson</span>
                <span>Keyboard-first controls</span>
                <span>No login required</span>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-white/[0.05] py-5 text-center font-mono text-[11px] text-white/25">
          Foundry · built for people who want to know how the silicon actually works
        </div>
      </footer>
    </div>
  );
}