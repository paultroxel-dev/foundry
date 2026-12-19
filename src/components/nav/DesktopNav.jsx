import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { NAV_GROUPS, groupIsActive } from "@/components/nav/navData";
import { cn } from "@/lib/utils";

function Row({ item, onNavigate }) {
  return (
    <Link
      to={item.to}
      params={item.params}
      search={item.search}
      hash={item.hash}
      onClick={onNavigate}
      className="group flex h-14 items-center gap-3 rounded-[10px] px-3 transition-colors hover:bg-white/[0.05]"
    >
      <item.icon className="h-5 w-5 shrink-0 text-white/35 transition-colors group-hover:text-mint" />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[14px] font-medium leading-tight text-foreground">{item.label}</span>
        <span className="truncate text-[12.5px] leading-tight text-muted-foreground">{item.hint}</span>
      </span>
    </Link>
  );
}

export default function DesktopNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(null);
  const panelRef = useRef(null);

  // A navigation is a dismissal.
  useEffect(() => {
    setOpen(null);
  }, [pathname]);

  // Escape closes; the arrow keys walk the rows of an open panel.
  useEffect(() => {
    if (!open) return;
    const onKey = (event) => {
      if (event.key === "Escape") {
        setOpen(null);
        return;
      }
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      const links = Array.from(panelRef.current?.querySelectorAll("a") || []);
      if (!links.length) return;
      event.preventDefault();
      const at = links.indexOf(document.activeElement);
      const step = event.key === "ArrowDown" ? 1 : -1;
      links[(at + step + links.length) % links.length].focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const group = NAV_GROUPS.find((g) => g.id === open);

  return (
    <>
      <nav className="ml-6 hidden items-stretch gap-1 lg:flex">
        {NAV_GROUPS.map((g) => {
          const active = groupIsActive(g, pathname);
          const isOpen = open === g.id;
          return (
            <button
              key={g.id}
              onClick={() => setOpen(isOpen ? null : g.id)}
              onMouseEnter={() => {
                if (open && !isOpen) setOpen(g.id);
              }}
              aria-expanded={isOpen}
              aria-haspopup="true"
              className={cn(
                "relative px-3.5 text-[14px] font-medium tracking-wide transition-colors",
                active || isOpen ? "text-mint" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {g.label}
              {(active || isOpen) && (
                <span className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-mint" />
              )}
            </button>
          );
        })}
      </nav>

      {group && (
        <>
          <div
            onClick={() => setOpen(null)}
            className="fixed inset-x-0 bottom-0 top-16 z-30 hidden bg-black/40 lg:block"
          />
          <div
            ref={panelRef}
            className="animate-menu-in fixed inset-x-0 top-16 z-40 hidden border-b border-white/[0.08] bg-ink/95 backdrop-blur-xl lg:block"
          >
            <div className="mx-auto max-w-[1440px] px-10 py-8">
              <div className="grid grid-cols-3 gap-10">
                {group.columns.map((column) => (
                  <div key={column.label} className="min-w-0">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/35">
                      {column.label}
                    </p>
                    <div className="mt-2 grid gap-0.5">
                      {column.items.map((item) => (
                        <Row
                          key={`${item.to}-${item.label}`}
                          item={item}
                          onNavigate={() => setOpen(null)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {group.footer && (
                <div className="mt-5 flex justify-end border-t border-white/[0.07] pt-3">
                  <Link
                    to={group.footer.to}
                    onClick={() => setOpen(null)}
                    className="group flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-mint/80 transition-colors hover:text-mint"
                  >
                    {group.footer.label}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              )}

            </div>
          </div>
        </>
      )}
    </>
  );
}