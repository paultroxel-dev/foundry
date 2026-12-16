import { createFileRoute } from "@tanstack/react-router";
import DailyScenario from "@/components/playground/DailyScenario";

export const Route = createFileRoute("/playground_/daily")({
  head: () => ({
    meta: [
      { title: "Today's bench question — Foundry" },
      {
        name: "description",
        content:
          "One hardware scenario a day, the same for everyone, with the reasoning behind the answer and a streak to keep.",
      },
    ],
  }),
  component: DailyScenario,
});