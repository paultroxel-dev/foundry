import { createFileRoute } from "@tanstack/react-router";
import { Layers } from "lucide-react";
import ToolPage from "@/components/tools/ToolPage";
import ImpedanceForge from "@/components/tools/ImpedanceForge";

export const Route = createFileRoute("/tools/impedance")({
  head: () => ({
    meta: [
      { title: "Trace impedance — Foundry" },
      {
        name: "description",
        content:
          "Microstrip, stripline and edge-coupled differential pairs: solve the trace width for a target impedance, and read the delay, capacitance and inductance per millimetre.",
      },
    ],
  }),
  component: ImpedancePage,
});

function ImpedancePage() {
  return (
    <ToolPage
      kicker="pcb"
      title="Trace impedance"
      blurb="The width that lands on your target impedance, the delay it costs, and the cross-section it makes. Change the stackup and watch all three move together."
      icon={Layers}
    >
      <ImpedanceForge />
    </ToolPage>
  );
}