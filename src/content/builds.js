import { BUILDS_BASICS } from "./builds-basics";
import { BUILDS_SIGNALS } from "./builds-signals";

/** In the order you should build them: nothing here assumes the next one. */
export const BUILDS = [...BUILDS_BASICS, ...BUILDS_SIGNALS];

export const getBuild = (id) => BUILDS.find((build) => build.id === id) || null;

export const BUILD_LEVELS = [
  { id: "beginner", label: "Start here", blurb: "No tools beyond a meter and a breadboard." },
  { id: "intermediate", label: "Once one thing works", blurb: "You can read a pinout and follow a loop." },
  { id: "advanced", label: "Bench confidence", blurb: "Soldering, a logic analyser, and a datasheet." },
];

/** "45 minutes" is three quarters of an hour, not forty-five. */
const toHours = (time) => {
  const value = parseFloat(time);
  return /hour/i.test(time) ? value : value / 60;
};

export const BUILD_STATS = {
  count: BUILDS.length,
  steps: BUILDS.reduce((n, build) => n + build.steps.length, 0),
  hours: Math.round(BUILDS.reduce((n, build) => n + toHours(build.time), 0)),
};