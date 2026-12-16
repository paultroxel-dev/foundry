import { createFileRoute } from "@tanstack/react-router";
import Diagnose from "@/components/playground/Diagnose";

export const Route = createFileRoute("/diagnose")({
  head: () => ({
    meta: [
      { title: "Diagnostic scenarios — Foundry" },
      {
        name: "description",
        content:
          "A dead board and a clock: run tests, spend minutes, and commit to the cause that explains every measurement.",
      },
    ],
  }),
  component: Diagnose,
});