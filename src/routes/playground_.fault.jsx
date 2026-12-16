import { createFileRoute } from "@tanstack/react-router";
import FaultInjection from "@/components/playground/FaultInjection";

export const Route = createFileRoute("/playground_/fault")({
  head: () => ({
    meta: [
      { title: "Fault injection — Foundry" },
      {
        name: "description",
        content:
          "Aim a clock or voltage glitch at a secure boot, find the window where the check is skipped, then turn on the countermeasure.",
      },
    ],
  }),
  component: FaultInjection,
});