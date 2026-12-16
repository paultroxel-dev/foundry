import { createFileRoute } from "@tanstack/react-router";
import RealBench from "@/components/playground/RealBench";

export const Route = createFileRoute("/playground_/measure")({
  head: () => ({
    meta: [
      { title: "Measure it for real — Foundry" },
      {
        name: "description",
        content:
          "Bench tasks with a predicted number and a tolerance: make the measurement on real hardware and type what your meter said.",
      },
    ],
  }),
  component: RealBench,
});