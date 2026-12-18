"use client";
import {
  Check,
  Clock,
  ExternalLink,
  GitBranch,
  GitMerge,
  GitPullRequest,
  GitPullRequestClosed,
  GitPullRequestDraft,
  LoaderCircle,
  X,
} from "lucide-react";
import { safeResultUrl } from "./compute";
import { formatDuration } from "./format";
import type { PrCheckStatus, PullRequestStatus, PullRequestWidgetProps } from "./types";

function PrStatusIcon({ status }: { status: PullRequestStatus }) {
  if (status === "merged") return <GitMerge size={14} />;
  if (status === "closed") return <GitPullRequestClosed size={14} />;
  if (status === "draft") return <GitPullRequestDraft size={14} />;
  return <GitPullRequest size={14} />;
}

function CheckGlyph({ status }: { status: PrCheckStatus }) {
  if (status === "passed") return <Check size={12} />;
  if (status === "failed") return <X size={12} />;
  if (status === "running") return <LoaderCircle size={12} className="chat-spin" />;
  return <Clock size={12} />;
}

export function PullRequestWidget({
  title,
  number,
  url,
  status = "open",
  headBranch,
  baseBranch = "main",
  additions,
  deletions,
  changedFiles,
  checks = [],
  className = "",
}: PullRequestWidgetProps) {
  const safeUrl = safeResultUrl(url);
  const passedChecks = checks.filter((c) => c.status === "passed").length;

  return (
    <section
      className={["chat-prebuilt chat-pr-card", className].filter(Boolean).join(" ")}
      data-status={status}
      aria-label={number ? `Pull request #${number}: ${title}` : `Pull request: ${title}`}
    >
      <div className="chat-pr-head">
        <span className="chat-pr-badge" data-status={status}>
          <PrStatusIcon status={status} />
          {status}
        </span>
        <div className="chat-pr-title-wrap">
          {safeUrl ? (
            <a className="chat-pr-title" href={safeUrl} target="_blank" rel="noopener noreferrer">
              {title}
              {typeof number === "number" ? <span className="chat-pr-number"> #{number}</span> : null}
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          ) : (
            <span className="chat-pr-title">
              {title}
              {typeof number === "number" ? <span className="chat-pr-number"> #{number}</span> : null}
            </span>
          )}
          <div className="chat-pr-meta">
            {headBranch ? (
              <span className="chat-pr-branches">
                <GitBranch size={11} aria-hidden="true" />
                <code>{headBranch}</code>
                <span aria-hidden="true">→</span>
                <code>{baseBranch}</code>
              </span>
            ) : null}
            {typeof changedFiles === "number" ? (
              <span>{changedFiles} {changedFiles === 1 ? "file" : "files"}</span>
            ) : null}
            {typeof additions === "number" || typeof deletions === "number" ? (
              <span className="chat-pr-diff">
                <span className="chat-diff-add-count">+{additions ?? 0}</span>{" "}
                <span className="chat-diff-remove-count">−{deletions ?? 0}</span>
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {checks.length > 0 ? (
        <div className="chat-pr-checks">
          <div className="chat-pr-checks-head">
            <span>Checks</span>
            <span>{passedChecks}/{checks.length} passing</span>
          </div>
          <ul className="chat-pr-checks-list">
            {checks.map((check) => {
              const checkUrl = safeResultUrl(check.url);
              return (
                <li key={check.name} className="chat-pr-check" data-status={check.status}>
                  <span className="chat-pr-check-glyph" aria-hidden="true">
                    <CheckGlyph status={check.status} />
                  </span>
                  {checkUrl ? (
                    <a href={checkUrl} target="_blank" rel="noopener noreferrer">{check.name}</a>
                  ) : (
                    <span>{check.name}</span>
                  )}
                  {typeof check.durationMs === "number" ? (
                    <span className="chat-pr-check-time">{formatDuration(check.durationMs)}</span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
