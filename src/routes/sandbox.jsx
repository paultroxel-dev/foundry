import { createFileRoute } from "@tanstack/react-router";
import Sandbox from "@/components/playground/Sandbox";

export const Route = createFileRoute("/sandbox")({
  head: () => ({
    meta: [
      { title: "Free-form workbench — Foundry" },
      {
        name: "description",
        content:
          "A parts tray, one series loop and a live readout: build any circuit, watch the current, and save what you built.",
      },
    ],
  }),
  component: Sandbox,
});