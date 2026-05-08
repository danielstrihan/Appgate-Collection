"use client";

import { DUNNING_STAGES, type DunningStage } from "@/lib/dunning";
import { Lock } from "lucide-react";

type Props = {
  current: DunningStage;
  oldestDays: number;
  selectedKey: string; // "stage-auto" | "reminder" | a stage.key
  onPickStage: (stageKey: string) => void;
};

// Visual states: past (dim), current (bold sky), future (uniform slate), selected (slate-900 / amber for write-off)
function pillClass(stage: DunningStage, state: "past" | "current" | "future" | "selected"): string {
  if (state === "past") return "bg-slate-100 text-slate-400 border-slate-200";
  if (state === "current") return "bg-sky-100 text-sky-900 border-sky-400 font-semibold ring-1 ring-sky-400";
  if (state === "selected") {
    if (stage.key === "write-off-review") return "bg-amber-100 text-amber-900 border-amber-400 ring-1 ring-amber-400";
    return "bg-slate-900 text-white border-slate-900";
  }
  // future, not selected: uniform neutral, except write-off keeps amber tint to flag internal-only
  if (stage.key === "write-off-review") return "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100";
  return "bg-white text-slate-700 border-slate-300 hover:bg-slate-100";
}

export function DunningStepper({ current, oldestDays, selectedKey, onPickStage }: Props) {
  const selectedStage = (() => {
    if (selectedKey === "stage-auto" || selectedKey === "reminder") return current;
    return DUNNING_STAGES.find((s) => s.key === selectedKey) ?? current;
  })();

  const futureAfterCurrent = DUNNING_STAGES.filter((s) => s.order > current.order);
  const nextStage = futureAfterCurrent[0];

  // Days remaining until a stage's recommended dayOffset, given current oldestDays.
  const daysUntil = (s: DunningStage) => Math.max(0, s.dayOffset - oldestDays);

  let hint = "";
  if (selectedKey === "stage-auto") {
    if (nextStage) {
      const d = daysUntil(nextStage);
      hint = `Auto picks the wording for ${current.label}. Next: ${nextStage.label} in ~${d} day${d === 1 ? "" : "s"} (recommended at ~${nextStage.dayOffset}d past due).`;
    } else {
      hint = `Auto picks the wording for ${current.label}. This is the final stage in the playbook.`;
    }
  } else if (selectedKey === "reminder") {
    hint = `Standard reminder tone — neutral wording, no escalation. Stays at ${current.label}.`;
  } else if (selectedStage.key === "write-off-review") {
    hint = `Internal finance-only request to review ${current.label.toLowerCase()} accounts for write-off. Not sent to the customer.`;
  } else {
    const d = daysUntil(selectedStage);
    hint = `Escalate to ${selectedStage.label} (recommended at ~${selectedStage.dayOffset}d past due, ~${d} day${d === 1 ? "" : "s"} from now).`;
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2.5">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Dunning playbook</span>
        <span className="text-[11px] text-slate-500">You are at <span className="font-semibold text-slate-700">{current.label}</span> · {oldestDays}d past due</span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {DUNNING_STAGES.map((s, i) => {
          let state: "past" | "current" | "future" | "selected" = "future";
          if (s.order < current.order) state = "past";
          else if (s.order === current.order) state = "current";
          if (
            s.key === selectedStage.key &&
            selectedKey !== "stage-auto" &&
            selectedKey !== "reminder" &&
            s.order !== current.order
          ) {
            state = "selected";
          }
          const clickable = s.order > current.order;
          const cls = `inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] transition ${pillClass(s, state)} ${clickable ? "cursor-pointer" : "cursor-default"}`;
          const showDays = state === "future" || state === "selected";
          const d = showDays ? daysUntil(s) : 0;
          const inner = (
            <>
              {s.key === "write-off-review" && <Lock className="h-3 w-3" />}
              <span>{s.label}</span>
              {state === "current" && <span className="ml-0.5 text-[10px] font-normal opacity-70">(now)</span>}
              {showDays && (
                <span className="ml-0.5 text-[10px] font-normal opacity-70">
                  +{d}d
                </span>
              )}
            </>
          );
          return (
            <span key={s.key} className="flex items-center">
              {clickable ? (
                <button
                  type="button"
                  onClick={() => onPickStage(s.key)}
                  className={cls}
                  title={`Recommended at ~${s.dayOffset}d past due · ${s.phase} · ${s.tone}`}
                >
                  {inner}
                </button>
              ) : (
                <span className={cls} title={`Day ~${s.dayOffset} · ${s.phase}`}>
                  {inner}
                </span>
              )}
              {i < DUNNING_STAGES.length - 1 && <span className="mx-0.5 text-slate-300">›</span>}
            </span>
          );
        })}
      </div>
      <p className="mt-2 text-[11.5px] leading-snug text-slate-600">{hint}</p>
    </div>
  );
}
