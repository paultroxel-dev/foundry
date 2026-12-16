import { createFileRoute } from "@tanstack/react-router";
import { Calculator } from "lucide-react";
import ToolPage from "@/components/tools/ToolPage";
import UnitConverter from "@/components/tools/UnitConverter";

export const Route = createFileRoute("/tools/units")({
  head: () => ({
    meta: [
      { title: "Unit conversion — Foundry" },
      {
        name: "description",
        content:
          "Volts, amps, ohms, farads, henries, hertz, joules, mAh, degrees and decibels, converted in one place.",
      },
    ],
  }),
  component: UnitsPage,
});

function UnitsPage() {
  return (
    <ToolPage
      kicker="units"
      title="Unit conversion"
      blurb="Everything on the bench is the same number with a different prefix. Convert it once, in engineering notation, and stop losing decades in your head."
      icon={Calculator}
    >
      <UnitConverter />
    </ToolPage>
  );
}