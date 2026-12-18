"use client";
import { useState } from "react";
import { Check, FlaskConical, LoaderCircle, Minus, X } from "lucide-react";
import { formatDuration } from "./format";
import { ToolFrame } from "./tool-frame";
import type { TestCaseStatus, TestResultsWidgetProps } from "./types";

function CaseIcon({ status }: { status: TestCaseStatus }) {
  if (status === "passed") return <Check size={12} />;
  if (status === "failed") return <X size={12} />;
  if (status === "running") return <LoaderCircle size={12} className="chat-spin" />;
  return <Minus size={12} />;
}

export function TestResultsWidget({
  title = "Test results",
  command,
  cases = [],
  passed: passedProp,
  failed: failedProp,
  skipped: skippedProp,
  defaultOpen = true,
  state,
  ...props
}: TestResultsWidgetProps) {
  const [filter, setFilter] = useState<"all" | "failed" | "passed">("all");
  const passed = passedProp ?? cases.filter((c) => c.status === "passed").length;
  const failed = failedProp ?? cases.filter((c) => c.status === "failed").length;
  const skipped = skippedProp ?? cases.filter((c) => c.status === "skipped").length;
  const running = cases.some((c) => c.status === "running");
  const total = Math.max(1, passed + failed + skipped);
  const derivedState = state ?? (failed > 0 ? "error" : running ? "running" : "complete");

  const visibleCases = cases.filter((item) => {
    if (filter === "failed") return item.status === "failed";
    if (filter === "passed") return item.status === "passed";
    return true;
  });

  return (
    <ToolFrame
      {...props}
      icon={FlaskConical}
      label="Tested"
      activeLabel="Running tests"
      title={command || title}
      state={derivedState}
      defaultOpen={defaultOpen || failed > 0}
      showBodyOnError
      meta={
        <>
          <span className="chat-test-count-pass">{passed} passed</span>
          {failed > 0 ? <> · <span className="chat-test-count-fail">{failed} failed</span></> : null}
          {skipped > 0 ? <> · <span>{skipped} skipped</span></> : null}
        </>
      }
      className={["chat-test-widget", props.className].filter(Boolean).join(" ")}
    >
      <div className="chat-test-body">
        <div className="chat-test-bar" aria-hidden="true">
          <span className="chat-test-bar-pass" style={{ width: `${(passed / total) * 100}%` }} />
          <span className="chat-test-bar-fail" style={{ width: `${(failed / total) * 100}%` }} />
        </div>
        {cases.length > 0 ? (
          <>
            <div className="chat-test-filters" role="tablist" aria-label="Filter test cases">
              {(["all", "failed", "passed"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab}
                  className="chat-test-filter"
                  data-active={filter === tab || undefined}
                  onClick={() => setFilter(tab)}
                >
                  {tab === "all" ? `All (${cases.length})` : tab === "failed" ? `Failed (${failed})` : `Passed (${passed})`}
                </button>
              ))}
            </div>
            <ul className="chat-test-list">
              {visibleCases.map((item, index) => (
                <li key={`${item.suite ?? ""}:${item.name}:${index}`} className="chat-test-case" data-status={item.status}>
                  <div className="chat-test-case-row">
                    <span className="chat-test-case-icon" aria-hidden="true">
                      <CaseIcon status={item.status} />
                    </span>
                    <span className="chat-test-case-name">
                      {item.suite ? <span className="chat-test-suite">{item.suite} › </span> : null}
                      {item.name}
                    </span>
                    {typeof item.durationMs === "number" ? (
                      <span className="chat-test-duration">{formatDuration(item.durationMs)}</span>
                    ) : null}
                  </div>
                  {item.error ? (
                    <pre className="chat-test-error">
                      {item.file ? `${item.file}${item.line ? `:${item.line}` : ""}\n` : ""}
                      {item.error}
                    </pre>
                  ) : null}
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
    </ToolFrame>
  );
}
