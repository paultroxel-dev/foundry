import { createFileRoute } from "@tanstack/react-router";
import { Percent } from "lucide-react";
import ToolPage from "@/components/tools/ToolPage";
import ToleranceForge from "@/components/tools/ToleranceForge";

export const Route = createFileRoute("/tools/tolerance")({
  head: () => ({
    meta: [
      { title: "Tolerance spread — Foundry" },
      {
        name: "description",
        content:
          "Run a Monte Carlo on a divider, an amplifier gain, an RC corner or an LED current: see the spread, the worst case and the yield against your spec.",
      },
    ],
  }),
  component: TolerancePage,
});

function TolerancePage() {
  return (
    <ToolPage
      kicker="tolerance"
      title="Tolerance spread"
      blurb="Every real part is off its nominal. Run three thousand builds and see how far the output actually moves, and how many of them still meet the spec."
      icon={Percent}
    >
      <ToleranceForge />
    </ToolPage>
  );
}