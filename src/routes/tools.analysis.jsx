import { createFileRoute } from "@tanstack/react-router";
import { Sigma } from "lucide-react";
import ToolPage from "@/components/tools/ToolPage";
import AnalysisKit from "@/components/tools/AnalysisKit";
import BenchMath from "@/components/tools/BenchMath";

export const Route = createFileRoute("/tools/analysis")({
  head: () => ({
    meta: [
      { title: "Circuit analysis — Foundry" },
      {
        name: "description",
        content:
          "Loaded dividers, series and parallel, RC and RL time constants, impedance and resonance, regulator heat, trace width and battery life.",
      },
    ],
  }),
  component: AnalysisPage,
});

function AnalysisPage() {
  return (
    <ToolPage
      kicker="maths"
      title="Circuit analysis"
      blurb="The arithmetic that decides whether a circuit works: what a load does to a divider, when a filter turns over, how hot a regulator runs, how wide a trace has to be."
      icon={Sigma}
    >
      <div className="grid gap-4">
        <AnalysisKit />
        <BenchMath />
      </div>
    </ToolPage>
  );
}