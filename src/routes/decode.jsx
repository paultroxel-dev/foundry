import { createFileRoute } from "@tanstack/react-router";
import BusDecoder from "@/components/playground/BusDecoder";

export const Route = createFileRoute("/decode")({
  head: () => ({
    meta: [
      { title: "Capture decoder — Foundry" },
      {
        name: "description",
        content:
          "Decode real I2C, SPI and UART frames by hand: device address, register pointer and the value on the wire.",
      },
    ],
  }),
  component: BusDecoder,
});