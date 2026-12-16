import { createFileRoute } from "@tanstack/react-router";
import BootChain from "@/components/playground/BootChain";

export const Route = createFileRoute("/boot-chain")({
  head: () => ({
    meta: [
      { title: "Build a boot chain — Foundry" },
      {
        name: "description",
        content:
          "Order the stages of a cold boot and a secure boot chain, then watch the cascade fail where one stage is misplaced.",
      },
    ],
  }),
  component: BootChain,
});