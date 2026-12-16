import { createFileRoute } from "@tanstack/react-router";
import PatchBay from "@/components/playground/PatchBay";

export const Route = createFileRoute("/playground_/patch")({
  head: () => ({
    meta: [
      { title: "Patch bay — Foundry" },
      {
        name: "description",
        content:
          "Build a signal chain from source to converter, move the stages, and watch the waveform and the noise budget change at every hop.",
      },
    ],
  }),
  component: PatchBay,
});