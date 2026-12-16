import { createFileRoute } from "@tanstack/react-router";
import TeardownBench from "@/components/playground/TeardownBench";

export const Route = createFileRoute("/playground_/teardown")({
  head: () => ({
    meta: [
      { title: "Teardown bench — Foundry" },
      {
        name: "description",
        content:
          "A bare board with no labels: name every part, read what it does, and learn what to probe first on a teardown.",
      },
    ],
  }),
  component: TeardownBench,
});