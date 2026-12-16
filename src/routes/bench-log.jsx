import { createFileRoute } from "@tanstack/react-router";
import BenchEntryForm from "@/components/bench/BenchEntryForm";
import BenchEntryList from "@/components/bench/BenchEntryList";
import ExampleEntry from "@/components/bench/ExampleEntry";

export const Route = createFileRoute("/bench-log")({
  head: () => ({
    meta: [
      { title: "Bench log — Foundry" },
      {
        name: "description",
        content:
          "A dated notebook for the devices on your bench: pinouts, tool settings, measurements and photos, kept per device.",
      },
    ],
  }),
  component: BenchLogPage,
});

function BenchLogPage() {
  return (
    <div className="mx-auto max-w-[1000px] px-5 pb-24 pt-14 lg:px-10">
      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-amber/80">bench log</p>
      <h1 className="mt-4 max-w-2xl font-heading text-[clamp(2rem,4vw,3rem)] font-medium leading-[1.03] tracking-[-0.03em] text-foreground">
        The notebook you will read in six months.
      </h1>
      <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-muted-foreground">
        One entry per device session: what it was, what tool you used, the pinout you derived, the
        numbers you measured. Photos are stored privately and opened through a short-lived link.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_420px]">
        <div className="grid content-start gap-6">
          <ExampleEntry />
          <BenchEntryList />
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <BenchEntryForm />
        </div>
      </div>
    </div>
  );
}