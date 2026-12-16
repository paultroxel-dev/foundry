import { createFileRoute } from "@tanstack/react-router";
import TraceHunt from "@/components/playground/TraceHunt";

export const Route = createFileRoute("/trace-hunt")({
  head: () => ({
    meta: [
      { title: "Trace hunt — Foundry" },
      {
        name: "description",
        content:
          "Sixteen power-trace samples, one carrying the key byte. Find the leakage point the model would use.",
      },
    ],
  }),
  component: TraceHunt,
});