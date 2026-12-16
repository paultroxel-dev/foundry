import { createFileRoute } from "@tanstack/react-router";
import { Waves } from "lucide-react";
import ToolPage from "@/components/tools/ToolPage";
import FilterForge from "@/components/tools/FilterForge";

export const Route = createFileRoute("/tools/filter")({
  head: () => ({
    meta: [
      { title: "Filter design bench — Foundry" },
      {
        name: "description",
        content:
          "Design RC, RL, RLC and Sallen-Key filters and read the Bode plot: corner frequency, Q, slope, phase, and the attenuation at any frequency you drag to.",
      },
    ],
  }),
  component: FilterPage,
});

function FilterPage() {
  return (
    <ToolPage
      kicker="filters"
      title="Filter design bench"
      blurb="Pick a topology, turn the values, and watch the response move. Drag across the plot to read the attenuation and phase at any frequency before you commit to a part."
      icon={Waves}
    >
      <FilterForge />
    </ToolPage>
  );
}