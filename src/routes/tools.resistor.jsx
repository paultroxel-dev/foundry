import { createFileRoute } from "@tanstack/react-router";
import { Ruler } from "lucide-react";
import ToolPage from "@/components/tools/ToolPage";
import ResistorBench from "@/components/tools/ResistorBench";
import CodeDecoder from "@/components/tools/CodeDecoder";
import LedResistor from "@/components/tools/LedResistor";

export const Route = createFileRoute("/tools/resistor")({
  head: () => ({
    meta: [
      { title: "Resistors and markings — Foundry" },
      {
        name: "description",
        content:
          "Read resistor colour bands in both directions, decode SMD and capacitor markings, and size the series resistor an LED needs.",
      },
    ],
  }),
  component: Resistors,
});

function Resistors() {
  return (
    <ToolPage
      kicker="passives"
      title="Resistors, read and chosen"
      blurb="Bands are a code, not a guess. Work it in either direction, then find the part a drawer actually holds."
      icon={Ruler}
    >
      <div className="grid gap-4">
        <ResistorBench />
        <CodeDecoder />
        <LedResistor />
      </div>
    </ToolPage>
  );
}