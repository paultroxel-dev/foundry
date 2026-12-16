import { createFileRoute } from "@tanstack/react-router";
import { CircuitBoard } from "lucide-react";
import ToolPage from "@/components/tools/ToolPage";
import CircuitStudio from "@/components/tools/CircuitStudio";

export const Route = createFileRoute("/tools/circuit")({
  head: () => ({
    meta: [
      { title: "Schematic and instruments — Foundry" },
      {
        name: "description",
        content:
          "Build a circuit on the grid, solve it, then read node voltages on the multimeter and watch every node on the oscilloscope.",
      },
    ],
  }),
  component: CircuitPage,
});

function CircuitPage() {
  return (
    <ToolPage
      kicker="circuits"
      title="Schematic, meter and scope"
      blurb="Place parts between dots, ground one node, and the bench answers: node voltages, part currents, and the time-domain response on the scope."
      icon={CircuitBoard}
    >
      <CircuitStudio />
    </ToolPage>
  );
}