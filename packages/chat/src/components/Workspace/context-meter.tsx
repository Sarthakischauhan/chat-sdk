"use client";
import type { ContextGauge, UsageBreakdown } from "./types";

export function formatTokenCount(value: number) {
  const scaled = (n: number, unit: string) =>
    `${Number.isInteger(Math.round(n * 10) / 10) ? Math.round(n) : (Math.round(n * 10) / 10).toFixed(1)}${unit}`;
  if (value >= 1_000_000) return scaled(value / 1_000_000, "m");
  if (value >= 1000) return scaled(value / 1000, "k");
  return String(value);
}

export type ContextLevel = "low" | "warning" | "critical";

export function contextLevel(fraction: number): ContextLevel {
  if (fraction > 0.85) return "critical";
  if (fraction >= 0.6) return "warning";
  return "low";
}

const RADIUS = 6;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function ContextMeter({
  context,
  usage,
  className = "",
}: {
  context: ContextGauge | null | undefined;
  usage?: UsageBreakdown | null;
  className?: string;
}) {
  if (!context?.limit) return null;
  const fraction = Math.min(1, Math.max(0, context.used / context.limit));
  const tone = contextLevel(fraction);
  const summary = `${formatTokenCount(context.used)} / ${formatTokenCount(context.limit)}`;
  const rows: Array<[string, number | undefined]> = [
    ["Input", usage?.input],
    ["Output", usage?.output],
    ["Reasoning", usage?.reasoning],
  ];

  return (
    <div
      className={["chat-ws-context", className].filter(Boolean).join(" ")}
      data-level={tone}
      tabIndex={0}
      aria-label={`Context ${Math.round(fraction * 100)}% full, ${summary} tokens`}
    >
      <svg className="chat-ws-context-ring" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r={RADIUS} className="chat-ws-context-track" />
        <circle
          cx="8"
          cy="8"
          r={RADIUS}
          className="chat-ws-context-fill"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - fraction)}
        />
      </svg>
      <span className="chat-ws-context-text">{summary}</span>
      <div className="chat-ws-context-popover" role="tooltip">
        <div className="chat-ws-context-popover-head">
          <span className="chat-ws-context-percent">{Math.round(fraction * 100)}% full</span>
          <span className="chat-ws-context-total">{summary}</span>
        </div>
        <div className="chat-ws-context-bar" aria-hidden="true">
          <span style={{ width: `${fraction * 100}%` }} />
        </div>
        {rows.some(([, value]) => value !== undefined) ? (
          <dl className="chat-ws-context-rows">
            {rows.map(([label, value]) =>
              value === undefined ? null : (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{formatTokenCount(value)}</dd>
                </div>
              ),
            )}
          </dl>
        ) : null}
      </div>
    </div>
  );
}
