import { createFileRoute } from "@tanstack/react-router";
import { Signal } from "lucide-react";
import ToolPage from "@/components/tools/ToolPage";
import SignalChain from "@/components/tools/SignalChain";

export const Route = createFileRoute("/tools/signal")({
  head: () => ({
    meta: [
      { title: "Resolution budget — Foundry" },
      {
        name: "description",
        content:
          "Work out what an ADC actually resolves: LSB size, source, amplifier and converter noise, real SNR, effective number of bits, and the gain that fills the range.",
      },
    ],
  }),
  component: SignalPage,
});

function SignalPage() {
  return (
    <ToolPage
      kicker="signal chain"
      title="Resolution budget"
      blurb="You bought sixteen bits. Count how many survive the source, the amplifier and the converter itself, and see which one is costing you the rest."
      icon={Signal}
    >
      <SignalChain />
    </ToolPage>
  );
}