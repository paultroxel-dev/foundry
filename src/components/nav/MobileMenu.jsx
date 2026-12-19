import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { NAV_GROUPS, groupForPath } from "@/components/nav/navData";
import { cn } from "@/lib/utils";

export default function MobileMenu({ onNavigate }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  // One row open at a time, defaulting to the group that owns this page.
  const [open, setOpen] = useState(() => groupForPath(pathname));

  return (
    <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-white/[0.06] bg-ink px-4 pb-8 pt-2 lg:hidden">
      {NAV_GROUPS.map((group) => {
        const isOpen = open === group.id;
        return (
          <div key={group.id} className="border-b border-white/[0.05] last:border-0">
            <button
              onClick={() => setOpen(isOpen ? null : group.id)}
              aria-expanded={isOpen}
              className="flex h-14 w-full items-center gap-3 px-2 text-[17px] font-medium text-foreground/85"
            >
              {group.label}
              <ChevronDown
                className={cn(
                  "ml-auto h-4 w-4 text-white/30 transition-transform duration-200",
                  isOpen && "rotate-180"
                )}
              />
            </button>

            {isOpen && (
              <div className="pb-3">
                {group.columns.map((column) => (
                  <div key={column.label} className="mb-2 last:mb-0">
                    <p className="px-2 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-white/35">
                      {column.label}
                    </p>
                    {column.items.map((item) => (
                      <Link
                        key={`${item.to}-${item.label}`}
                        to={item.to}
                        params={item.params}
                        search={item.search}
                        hash={item.hash}
                        onClick={onNavigate}
                        className="flex min-h-[52px] items-center gap-3 rounded-lg px-2 active:bg-white/[0.05]"
                      >
                        <item.icon className="h-4 w-4 shrink-0 text-white/30" />
                        <span className="flex min-w-0 flex-col gap-0.5">
                          <span className="text-[14px] leading-tight text-foreground/90">
                            {item.label}
                          </span>
                          <span className="truncate text-[12px] leading-tight text-muted-foreground">
                            {item.hint}
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>
                ))}
                {group.footer && (
                  <Link
                    to={group.footer.to}
                    onClick={onNavigate}
                    className="mt-1 flex h-11 items-center px-2 font-mono text-[10px] uppercase tracking-[0.14em] text-mint/80"
                  >
                    {group.footer.label} →
                  </Link>
                  )}
              </div>
            )}
          </div>
        );
      })}

      <Link
        to="/progress"
        onClick={onNavigate}
        className="mt-4 flex items-center gap-3 rounded-lg bg-mint/10 px-3 py-2.5 text-sm text-mint"
      >
        My progress
      </Link>
    </div>
  );
}