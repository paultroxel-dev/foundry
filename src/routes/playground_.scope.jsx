import { createFileRoute } from "@tanstack/react-router";
import LyingScope from "@/components/playground/LyingScope";

export const Route = createFileRoute("/playground_/scope")({
  head: () => ({
    meta: [
      { title: "The lying instrument — Foundry" },
      {
        name: "description",
        content:
          "Six scope readings that are wrong because of a setting, not a fault. Name the mistake behind each one.",
      },
    ],
  }),
  component: LyingScope,
});