"use client";
import {
  CheckCircle2,
  Circle,
  ListChecks,
  LoaderCircle,
  MinusCircle,
  XCircle,
} from "lucide-react";
import { formatDuration } from "./format";
import { ToolFrame } from "./tool-frame";
import type { PlanStepStatus, PlanWidgetProps } from "./types";

function StepGlyph({ status }: { status: PlanStepStatus }) {
  if (status === "completed") return <CheckCircle2 size={14} className="chat-plan-glyph-done" />;
  if (status === "in_progress") return <LoaderCircle size={14} className="chat-plan-glyph-active" />;
  if (status === "failed") return <XCircle size={14} className="chat-plan-glyph-failed" />;
  if (status === "skipped") return <MinusCircle size={14} className="chat-plan-glyph-skipped" />;
  return <Circle size={14} className="chat-plan-glyph-pending" />;
}

export function PlanWidget({
  title = "Execution plan",
  steps = [],
  defaultOpen = true,
  state,
  ...props
}: PlanWidgetProps) {
  const total = steps.length;
  const completed = steps.filter((step) => step.status === "completed").length;
  const failed = steps.filter((step) => step.status === "failed").length;
  const running = steps.some((step) => step.status === "in_progress");
  const derivedState =
    state ?? (failed > 0 ? "error" : running ? "running" : "complete");
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <ToolFrame
      {...props}
      icon={ListChecks}
      label="Plan"
      activeLabel="Planning"
      title={title}
      state={derivedState}
      defaultOpen={defaultOpen}
      meta={total > 0 ? `${completed}/${total} done` : "0 steps"}
      className={["chat-plan-widget", props.className].filter(Boolean).join(" ")}
    >
      {total > 0 ? (
        <div className="chat-plan-body">
          <div className="chat-plan-progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${pct}%` }} />
          </div>
          <ol className="chat-plan-list">
            {steps.map((step, index) => (
              <li
                key={step.id ?? `${step.title}-${index}`}
                className="chat-plan-step"
                data-status={step.status}
              >
                <span className="chat-plan-glyph" aria-hidden="true">
                  <StepGlyph status={step.status} />
                </span>
                <div className="chat-plan-copy">
                  <span className="chat-plan-title">{step.title}</span>
                  {step.detail ? <span className="chat-plan-detail">{step.detail}</span> : null}
                </div>
                {typeof step.durationMs === "number" ? (
                  <span className="chat-plan-duration">{formatDuration(step.durationMs)}</span>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <p className="chat-widget-empty">No plan steps yet.</p>
      )}
    </ToolFrame>
  );
}
