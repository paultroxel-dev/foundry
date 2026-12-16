import { createFileRoute } from "@tanstack/react-router";
import PartsBin from "@/components/playground/PartsBin";

export const Route = createFileRoute("/playground_/parts")({
  head: () => ({
    meta: [
      { title: "Parts bin — Foundry" },
      {
        name: "description",
        content:
          "Three hardware specs and a bin of parts. Choose a regulator, an inductor, a capacitor and find out which number breaks.",
      },
    ],
  }),
  component: PartsBin,
});