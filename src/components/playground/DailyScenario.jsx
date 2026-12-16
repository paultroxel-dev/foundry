import { CalendarDays } from "lucide-react";
import { useState } from "react";
import PageHead from "@/components/playground/PageHead";
import { Option, Verdict, useStored } from "@/components/playground/kit";
import { BANK, dayNumber, scenarioFor } from "@/components/playground/dailyBank";

const EMPTY = { last: null, streak: 0, best: 0, pick: null };

export default function DailyScenario() {
  const day = dayNumber();
  const scenario = scenarioFor(day);
  const [state, save] = useStored("foundry.daily.v1", EMPTY);
  const [pick, setPick] = useState(null);

  const answeredToday = state.last === day;
  const shown = answeredToday ? state.pick : pick;
  const correct = shown === scenario.answer;

  const choose = (i) => {
    if (answeredToday || pick !== null) return;
    setPick(i);
    const yesterday = state.last === day - 1;
    const streak = yesterday ? state.streak + 1 : 1;
    save({ last: day, streak, best: Math.max(state.best, streak), pick: i });
  };

  const label = new Date(day * 86400000).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });

  return (
    <PageHead
      kicker="one a day"
      title="Today's bench question"
      blurb="One scenario, chosen by the date, the same for everyone who opens it today. Answer it and come back tomorrow; the streak is the only scoreboard here."
      icon={CalendarDays}
      right={
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.12em] text-white/30">
          <span>streak {state.streak}</span>
          <span>best {state.best}</span>
        </div>
      }
    >
      <div className="mx-auto grid max-w-3xl gap-3">
        <div className="rounded-2xl border border-white/[0.08] bg-panel/40 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-mint/60">{label}</p>
            <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
              scenario {(day % BANK.length) + 1} of {BANK.length}
            </p>
          </div>

          <h2 className="mt-2.5 font-heading text-[19px] font-medium leading-snug tracking-tight text-foreground sm:text-[22px]">
            {scenario.prompt}
          </h2>

          <div className="mt-4 grid gap-1.5">
            {scenario.options.map((option, i) => (
              <Option
                key={option}
                onClick={() => choose(i)}
                state={
                  shown === null
                    ? "idle"
                    : i === scenario.answer
                      ? "correct"
                      : i === shown
                        ? "wrong"
                        : "muted"
                }
              >
                {option}
              </Option>
            ))}
          </div>
        </div>

        {shown !== null ? (
          <>
            <Verdict pass={correct}>
              {correct ? "Right. " : "Not this time. "}
              {scenario.why}
            </Verdict>
            <p className="text-center font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
              {answeredToday ? "that is today done · the next one lands at midnight UTC" : "one question a day, nothing to catch up on"}
            </p>
          </>
        ) : (
          <p className="text-center font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/25">
            no timer · no partial credit · the explanation is the point
          </p>
        )}
      </div>
    </PageHead>
  );
}