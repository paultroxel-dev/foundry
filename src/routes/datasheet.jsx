import { createFileRoute } from "@tanstack/react-router";
import TimingExplorer from "@/components/playground/TimingExplorer";

export const Route = createFileRoute("/datasheet")({
  head: () => ({
    meta: [
      { title: "Datasheet explorer — Foundry" },
      {
        name: "description",
        content:
          "Move setup, hold and the clock period until the timing breaks, and read which failure mode you just caused.",
      },
    ],
  }),
  component: TimingExplorer,
});