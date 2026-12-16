import { createFileRoute } from "@tanstack/react-router";
import Calculators from "@/components/playground/Calculators";

export const Route = createFileRoute("/calculators")({
  head: () => ({
    meta: [
      { title: "Calculator bench — Foundry" },
      {
        name: "description",
        content:
          "Dividers, RC time constants, I2C pull-ups and load budgets, with the schematic updating as you type.",
      },
    ],
  }),
  component: Calculators,
});