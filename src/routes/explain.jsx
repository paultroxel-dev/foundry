import { createFileRoute } from "@tanstack/react-router";
import ExplainBack from "@/components/playground/ExplainBack";

export const Route = createFileRoute("/explain")({
  head: () => ({
    meta: [
      { title: "Explain it back — Foundry" },
      {
        name: "description",
        content:
          "Write a concept in your own words and get back the gap you missed, plus what to study next.",
      },
    ],
  }),
  component: ExplainBack,
});