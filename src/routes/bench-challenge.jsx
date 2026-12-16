import { createFileRoute } from "@tanstack/react-router";
import BenchChallenge from "@/components/playground/BenchChallenge";

export const Route = createFileRoute("/bench-challenge")({
  head: () => ({
    meta: [
      { title: "Bench challenges — Foundry" },
      {
        name: "description",
        content:
          "Read the instrument, enter the measurement, and get told which unit or cursor you misread. Log the good ones.",
      },
    ],
  }),
  component: BenchChallenge,
});