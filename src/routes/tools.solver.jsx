import { createFileRoute } from "@tanstack/react-router";
import { ScanLine } from "lucide-react";
import ToolPage from "@/components/tools/ToolPage";
import ProblemSolver from "@/components/tools/ProblemSolver";

export const Route = createFileRoute("/tools/solver")({
  head: () => ({
    meta: [
      { title: "Circuit problem solver — Foundry" },
      {
        name: "description",
        content:
          "Photograph a circuit analysis problem and get the circuit transcribed, the method named, and every line of working shown step by step.",
      },
    ],
  }),
  component: SolverPage,
});

function SolverPage() {
  return (
    <ToolPage
      kicker="solver"
      title="Circuit problem solver"
      blurb="A photo of the schematic, the values and the question is enough. The solver reads the circuit back to you first, so you can catch a misread value before you trust the answer, then works it line by line."
      icon={ScanLine}
    >
      <ProblemSolver />
    </ToolPage>
  );
}