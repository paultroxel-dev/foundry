import { createFileRoute } from "@tanstack/react-router";
import SubsystemMap from "@/components/playground/SubsystemMap";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Subsystem map — Foundry" },
      {
        name: "description",
        content:
          "The board as a clickable diagram: every subsystem links to the lab, game or reference entry that covers it.",
      },
    ],
  }),
  component: SubsystemMap,
});