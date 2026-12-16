import { useEffect, useState } from "react";

// Reading comfort, stored in this browser only. Nothing here changes what the
// site says; it changes how much it moves, how wide the lines are, and how big
// the type is, because attention is part of the interface.
const KEY = "foundry.comfort.v1";
const DEFAULTS = { calm: false, wide: false, large: false };

function read() {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) || "null");
    return raw ? { ...DEFAULTS, ...raw } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

export function useComfort() {
  const [settings, setSettings] = useState(DEFAULTS);

  useEffect(() => {
    setSettings(read());
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("comfort-calm", settings.calm);
    root.classList.toggle("comfort-wide", settings.wide);
    root.classList.toggle("comfort-large", settings.large);
  }, [settings]);

  const toggle = (key) =>
    setSettings((s) => {
      const next = { ...s, [key]: !s[key] };
      try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* storage full or blocked: the classes still apply for this visit */
      }
      return next;
    });

  const active = Object.values(settings).filter(Boolean).length;

  return { settings, toggle, active };
}