"use client";
import { useMemo, useState } from "react";
import { ChevronRight, ExternalLink, FileDiff, GitBranch } from "lucide-react";
import { computeDiff, computeTextDiff, safeResultUrl } from "./compute";
import { ToolFrame } from "./tool-frame";
import type { ChangesetFile, ChangesetWidgetProps } from "./types";

const STATUS_BADGE: Record<string, string> = {
  added: "A",
  modified: "M",
  deleted: "D",
  renamed: "R",
};

function fileDiffText(file: ChangesetFile) {
  if (file.diff) return file.diff;
  if (file.before !== undefined && file.after !== undefined) {
    return computeTextDiff(file.before, file.after, file.path);
  }
  return "";
}

export function ChangesetWidget({
  title = "Changed files",
  files = [],
  branch,
  prUrl,
  onSelectFile,
  defaultOpen = true,
  ...props
}: ChangesetWidgetProps) {
  const [expandedPaths, setExpandedPaths] = useState<Record<string, boolean>>({});
  const safePrUrl = safeResultUrl(prUrl);

  const computed = useMemo(
    () =>
      files.map((file) => {
        const diff = fileDiffText(file);
        const parsed = diff ? computeDiff(diff) : null;
        const additions = typeof file.additions === "number" ? file.additions : (parsed?.additions ?? 0);
        const deletions = typeof file.deletions === "number" ? file.deletions : (parsed?.deletions ?? 0);
        return { file, diff, parsed, additions, deletions };
      }),
    [files],
  );

  const totals = useMemo(
    () =>
      computed.reduce(
        (acc, item) => ({
          additions: acc.additions + item.additions,
          deletions: acc.deletions + item.deletions,
        }),
        { additions: 0, deletions: 0 },
      ),
    [computed],
  );

  const toggle = (path: string) =>
    setExpandedPaths((prev) => ({ ...prev, [path]: !prev[path] }));

  return (
    <ToolFrame
      {...props}
      icon={FileDiff}
      label="Changes"
      activeLabel="Updating changes"
      title={title}
      defaultOpen={defaultOpen}
      meta={
        <>
          <span>{files.length} {files.length === 1 ? "file" : "files"}</span>{" "}
          <span className="chat-diff-add-count">+{totals.additions}</span>{" "}
          <span className="chat-diff-remove-count">−{totals.deletions}</span>
        </>
      }
      className={["chat-changeset-widget", props.className].filter(Boolean).join(" ")}
    >
      {branch || safePrUrl ? (
        <div className="chat-changeset-bar">
          {branch ? (
            <span className="chat-changeset-branch">
              <GitBranch size={12} aria-hidden="true" />
              {branch}
            </span>
          ) : null}
          {safePrUrl ? (
            <a className="chat-changeset-link" href={safePrUrl} target="_blank" rel="noopener noreferrer">
              Open PR <ExternalLink size={11} aria-hidden="true" />
            </a>
          ) : null}
        </div>
      ) : null}
      {computed.length > 0 ? (
        <ul className="chat-changeset-list">
          {computed.map(({ file, parsed, additions, deletions }) => {
            const status = file.status ?? "modified";
            const hasDiff = Boolean(parsed && parsed.lines.length > 0);
            const open = Boolean(expandedPaths[file.path]);
            const total = Math.max(1, additions + deletions);
            const addPct = Math.round((additions / total) * 100);
            return (
              <li key={file.path} className="chat-changeset-item" data-open={open || undefined}>
                <div className="chat-changeset-row">
                  <button
                    type="button"
                    className="chat-changeset-trigger"
                    aria-expanded={hasDiff ? open : undefined}
                    onClick={() => {
                      if (hasDiff) toggle(file.path);
                      onSelectFile?.(file);
                    }}
                  >
                    <ChevronRight
                      size={12}
                      className="chat-changeset-chevron"
                      data-hidden={!hasDiff || undefined}
                      aria-hidden="true"
                    />
                    <span className="chat-changeset-status" data-status={status}>
                      {STATUS_BADGE[status] ?? "M"}
                    </span>
                    <span className="chat-changeset-path" title={file.path}>
                      {file.previousPath ? `${file.previousPath} → ${file.path}` : file.path}
                    </span>
                    <span className="chat-changeset-counts">
                      {additions > 0 ? <span className="chat-diff-add-count">+{additions}</span> : null}
                      {deletions > 0 ? <span className="chat-diff-remove-count">−{deletions}</span> : null}
                    </span>
                    <span className="chat-changeset-meter" aria-hidden="true">
                      <span className="chat-changeset-meter-add" style={{ width: `${addPct}%` }} />
                      <span className="chat-changeset-meter-del" style={{ width: `${100 - addPct}%` }} />
                    </span>
                  </button>
                </div>
                {hasDiff && open && parsed ? (
                  <div className="chat-code-preview chat-diff chat-changeset-diff" role="region" aria-label={`Diff for ${file.path}`}>
                    {parsed.lines.slice(0, 80).map((line, index) => (
                      <div className="chat-code-line" data-kind={line.kind} key={index}>
                        <span className="chat-line-number" aria-hidden="true">{line.oldLine}</span>
                        <span className="chat-line-number" aria-hidden="true">{line.newLine}</span>
                        <code>{line.text || " "}</code>
                      </div>
                    ))}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="chat-widget-empty">No changed files.</p>
      )}
    </ToolFrame>
  );
}
