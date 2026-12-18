"use client";
import type {
  ChatWidgetRegistry,
  WidgetComponentProps,
} from "../components/Widget/widget.context";
import { parseArtifact, parseSubagent } from "@sarchauhan/protocol";
import { ArtifactWidget, ArtifactsWidget } from "./artifact";
import { SubagentWidget } from "./subagent";
import { normalizeSearchResults, normalizeWebSearchResults } from "./compute";
import { PatchWidget } from "./patch";
import { QuestionWidget } from "./question";
import { AskedWidget } from "./asked";
import { ReadFileWidget } from "./read-file";
import { SearchWidget } from "./search";
import { WebSearchWidget } from "./web-search";
import { TerminalWidget } from "./terminal";
import { ApprovalWidget } from "./approval";
import { PlanWidget } from "./plan";
import { ChangesetWidget } from "./changeset";
import { TestResultsWidget } from "./test-results";
import { PullRequestWidget } from "./pull-request";
import { BrowserPreviewWidget } from "./browser-preview";
import { FileTreeWidget } from "./file-tree";
import type {
  BrowserConsoleEntry,
  ChangesetFile,
  FileTreeNode,
  PlanStep,
  PrCheck,
  QuestionOption,
  TerminalChunk,
  TestCase,
  ToolSummary,
  ToolWidgetProps,
} from "./types";
const str = (value: unknown, fallback = "") =>
  typeof value === "string" ? value : fallback;
const num = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) ? value : undefined;
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const intOrNull = (value: unknown) =>
  value === null ? null : num(value);
const summaryOf = (value: unknown): ToolSummary | undefined =>
  isRecord(value)
    ? {
        lines: intOrNull(value.lines),
        matches: intOrNull(value.matches),
        added: intOrNull(value.added),
        removed: intOrNull(value.removed),
        ...(value.startLine === undefined ? {} : { startLine: intOrNull(value.startLine) }),
      }
    : undefined;
const chunksOf = (value: unknown): TerminalChunk[] =>
  Array.isArray(value)
    ? value.flatMap((item) =>
        isRecord(item) && typeof item.text === "string"
          ? [{ stream: item.stream === "stderr" ? "stderr" as const : "stdout" as const, text: item.text }]
          : [],
      )
    : [];
const common = (props: Record<string, unknown>): ToolWidgetProps => ({
  state:
    props.state === "running" ||
    props.state === "error" ||
    props.state === "denied" ||
    props.state === "approval"
      ? props.state
      : "complete",
  error: typeof props.error === "string" ? props.error : undefined,
  summary: summaryOf(props.summary),
  startedAt: typeof props.startedAt === "string" ? props.startedAt : undefined,
  durationMs: intOrNull(props.durationMs),
  exitCode: intOrNull(props.exitCode),
});
function Read(props: WidgetComponentProps) {
  return (
    <ReadFileWidget
      {...common(props)}
      path={str(props.path, "File")}
      content={typeof props.content === "string" ? props.content : undefined}
      startLine={num(props.startLine)}
      language={str(props.language)}
    />
  );
}
function Patch(props: WidgetComponentProps) {
  return (
    <PatchWidget
      {...common(props)}
      path={str(props.path, "File changes")}
      diff={typeof props.diff === "string" ? props.diff : undefined}
      before={typeof props.before === "string" ? props.before : undefined}
      after={typeof props.after === "string" ? props.after : undefined}
      startLine={num(props.startLine)}
    />
  );
}
function Search(props: WidgetComponentProps) {
  return (
    <SearchWidget
      {...common(props)}
      query={str(props.query)}
      results={normalizeSearchResults(props.results)}
      total={num(props.total)}
    />
  );
}
function WebSearch(props: WidgetComponentProps) {
  return <WebSearchWidget {...common(props)} query={str(props.query)} results={normalizeWebSearchResults(props.results)} total={num(props.total)} maxResults={num(props.maxResults)} defaultOpen={props.defaultOpen === true} />;
}
function Question(props: WidgetComponentProps) {
  const options: QuestionOption[] = Array.isArray(props.options)
    ? props.options.flatMap((item) => {
        if (typeof item === "string") return [{ label: item, value: item }];
        if (
          !item ||
          typeof item !== "object" ||
          typeof item.label !== "string" ||
          typeof item.value !== "string"
        )
          return [];
        return [
          {
            label: item.label,
            value: item.value,
            description: str(item.description),
            recommended: item.recommended === true,
          },
        ];
      })
    : [];
  return (
    <QuestionWidget
      prompt={str(props.prompt, "Your answer")}
      description={str(props.description)}
      options={options}
      multiple={props.multiple === true}
      allowCustom={props.allowCustom === true}
      disabled={!props.widget.interactive || props.widget.disabled}
      onSubmit={async (answer) => {
        const labels = answer.values.map(
          (value) =>
            options.find((option) => option.value === value)?.label ?? value,
        );
        await props.widget.respond(
          answer,
          [...labels, answer.text].filter(Boolean).join(", "),
          "answer",
        );
      }}
    />
  );
}
function Asked(props: WidgetComponentProps) {
  const choices = Array.isArray(props.choices)
    ? props.choices.filter((choice): choice is string => typeof choice === "string")
    : [];
  const { state, error } = common(props);
  return (
    <AskedWidget
      question={str(props.question, "Question")}
      answer={typeof props.answer === "string" ? props.answer : undefined}
      choices={choices}
      state={state}
      error={error}
    />
  );
}
function Terminal(props: WidgetComponentProps) {
  return (
    <TerminalWidget
      {...common(props)}
      command={str(props.command, "command")}
      chunks={chunksOf(props.chunks)}
      output={typeof props.output === "string" ? props.output : undefined}
    />
  );
}
function Approval(props: WidgetComponentProps) {
  const choices = Array.isArray(props.choices)
    ? props.choices.filter((choice): choice is string => typeof choice === "string")
    : [];
  return (
    <ApprovalWidget
      question={str(props.question, "Allow this action?")}
      toolName={typeof props.toolName === "string" ? props.toolName : undefined}
      target={typeof props.target === "string" ? props.target : undefined}
      detail={typeof props.detail === "string" ? props.detail : undefined}
      bytes={intOrNull(props.bytes)}
      choices={choices}
      defaultChoice={typeof props.default === "string" ? props.default : undefined}
      disabled={!props.widget.interactive || props.widget.disabled}
      onAnswer={(choice) => props.widget.respond(choice, choice, "answer")}
    />
  );
}
function Artifact(props: WidgetComponentProps) {
  const artifact = parseArtifact(props.artifact ?? props);
  return artifact ? <ArtifactWidget artifact={artifact} /> : <p className="chat-widget-empty">File details are unavailable.</p>;
}
function Artifacts(props: WidgetComponentProps) {
  const artifacts = Array.isArray(props.artifacts) ? props.artifacts.flatMap((value) => {
    const artifact = parseArtifact(value); return artifact ? [artifact] : [];
  }) : [];
  return <ArtifactsWidget artifacts={artifacts} />;
}
function Subagent(props: WidgetComponentProps) {
  const subagent = parseSubagent(props.subagent ?? props);
  return subagent ? <SubagentWidget subagent={subagent} /> : <p className="chat-widget-empty">Agent details are unavailable.</p>;
}
function Plan(props: WidgetComponentProps) {
  const steps: PlanStep[] = Array.isArray(props.steps)
    ? props.steps.flatMap((item) => {
        if (!isRecord(item) || typeof item.title !== "string") return [];
        const status =
          item.status === "in_progress" ||
          item.status === "completed" ||
          item.status === "failed" ||
          item.status === "skipped"
            ? item.status
            : "pending";
        return [{
          id: typeof item.id === "string" ? item.id : undefined,
          title: item.title,
          status,
          detail: typeof item.detail === "string" ? item.detail : undefined,
          durationMs: intOrNull(item.durationMs),
        }];
      })
    : [];
  return (
    <PlanWidget
      {...common(props)}
      title={str(props.title, "Execution plan")}
      steps={steps}
      defaultOpen={props.defaultOpen !== false}
    />
  );
}
function Changeset(props: WidgetComponentProps) {
  const files: ChangesetFile[] = Array.isArray(props.files)
    ? props.files.flatMap((item) => {
        if (!isRecord(item) || typeof item.path !== "string") return [];
        const status =
          item.status === "added" ||
          item.status === "modified" ||
          item.status === "deleted" ||
          item.status === "renamed"
            ? item.status
            : undefined;
        return [{
          path: item.path,
          previousPath: typeof item.previousPath === "string" ? item.previousPath : undefined,
          status,
          additions: num(item.additions),
          deletions: num(item.deletions),
          diff: typeof item.diff === "string" ? item.diff : undefined,
          before: typeof item.before === "string" ? item.before : undefined,
          after: typeof item.after === "string" ? item.after : undefined,
        }];
      })
    : [];
  return (
    <ChangesetWidget
      {...common(props)}
      title={str(props.title, "Changed files")}
      files={files}
      branch={typeof props.branch === "string" ? props.branch : undefined}
      prUrl={typeof props.prUrl === "string" ? props.prUrl : undefined}
      defaultOpen={props.defaultOpen !== false}
    />
  );
}
function TestResults(props: WidgetComponentProps) {
  const cases: TestCase[] = Array.isArray(props.cases)
    ? props.cases.flatMap((item) => {
        if (!isRecord(item) || typeof item.name !== "string") return [];
        const status =
          item.status === "passed" ||
          item.status === "failed" ||
          item.status === "skipped" ||
          item.status === "running"
            ? item.status
            : "passed";
        return [{
          name: item.name,
          suite: typeof item.suite === "string" ? item.suite : undefined,
          status,
          durationMs: intOrNull(item.durationMs),
          error: typeof item.error === "string" ? item.error : undefined,
          file: typeof item.file === "string" ? item.file : undefined,
          line: num(item.line),
        }];
      })
    : [];
  return (
    <TestResultsWidget
      {...common(props)}
      title={str(props.title, "Test results")}
      command={typeof props.command === "string" ? props.command : undefined}
      cases={cases}
      passed={num(props.passed)}
      failed={num(props.failed)}
      skipped={num(props.skipped)}
      defaultOpen={props.defaultOpen !== false}
    />
  );
}
function PullRequest(props: WidgetComponentProps) {
  const checks: PrCheck[] = Array.isArray(props.checks)
    ? props.checks.flatMap((item) => {
        if (!isRecord(item) || typeof item.name !== "string") return [];
        const status =
          item.status === "passed" ||
          item.status === "failed" ||
          item.status === "running"
            ? item.status
            : "pending";
        return [{
          name: item.name,
          status,
          url: typeof item.url === "string" ? item.url : undefined,
          durationMs: intOrNull(item.durationMs),
        }];
      })
    : [];
  const status =
    props.status === "merged" || props.status === "draft" || props.status === "closed"
      ? props.status
      : "open";
  return (
    <PullRequestWidget
      title={str(props.title, "Pull Request")}
      number={num(props.number)}
      url={typeof props.url === "string" ? props.url : undefined}
      status={status}
      headBranch={typeof props.headBranch === "string" ? props.headBranch : undefined}
      baseBranch={typeof props.baseBranch === "string" ? props.baseBranch : undefined}
      additions={num(props.additions)}
      deletions={num(props.deletions)}
      changedFiles={num(props.changedFiles)}
      checks={checks}
    />
  );
}
function BrowserPreview(props: WidgetComponentProps) {
  const consoleLogs: BrowserConsoleEntry[] = Array.isArray(props.consoleLogs)
    ? props.consoleLogs.flatMap((item) => {
        if (!isRecord(item) || typeof item.text !== "string") return [];
        const level = item.level === "warn" || item.level === "error" ? item.level : "log";
        return [{ level, text: item.text }];
      })
    : [];
  const viewport =
    props.viewport === "tablet" || props.viewport === "mobile" ? props.viewport : "desktop";
  return (
    <BrowserPreviewWidget
      url={str(props.url)}
      title={str(props.title, "Live preview")}
      viewport={viewport}
      consoleLogs={consoleLogs}
      height={num(props.height)}
    />
  );
}
function parseTreeNodes(value: unknown): FileTreeNode[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!isRecord(item) || typeof item.name !== "string" || typeof item.path !== "string") return [];
    const kind = item.kind === "directory" ? "directory" : "file";
    const status =
      item.status === "added" ||
      item.status === "modified" ||
      item.status === "deleted" ||
      item.status === "untracked"
        ? item.status
        : undefined;
    return [{
      name: item.name,
      path: item.path,
      kind,
      status,
      size: num(item.size),
      children: kind === "directory" ? parseTreeNodes(item.children) : undefined,
    }];
  });
}
function FileTree(props: WidgetComponentProps) {
  return (
    <FileTreeWidget
      root={typeof props.root === "string" ? props.root : undefined}
      nodes={parseTreeNodes(props.nodes)}
      selectedPath={typeof props.selectedPath === "string" ? props.selectedPath : undefined}
      defaultExpandedDepth={num(props.defaultExpandedDepth)}
    />
  );
}
/** Defaults are always available; a host registry can override any name. */
export const prebuiltWidgets: ChatWidgetRegistry = {
  artifact: { name: "artifact", component: Artifact, shell: false },
  artifacts: { name: "artifacts", component: Artifacts, shell: false },
  subagent: { name: "subagent", component: Subagent, shell: false },
  "read-file": { name: "read-file", component: Read, shell: false },
  patch: { name: "patch", component: Patch, shell: false },
  search: { name: "search", component: Search, shell: false },
  "web-search": { name: "web-search", component: WebSearch, shell: false },
  question: { name: "question", component: Question, shell: false },
  asked: { name: "asked", component: Asked, shell: false },
  terminal: { name: "terminal", component: Terminal, shell: false },
  approval: { name: "approval", component: Approval, shell: false },
  plan: { name: "plan", component: Plan, shell: false },
  todo: { name: "todo", component: Plan, shell: false },
  changeset: { name: "changeset", component: Changeset, shell: false },
  "diff-summary": { name: "diff-summary", component: Changeset, shell: false },
  "test-results": { name: "test-results", component: TestResults, shell: false },
  "pull-request": { name: "pull-request", component: PullRequest, shell: false },
  "browser-preview": { name: "browser-preview", component: BrowserPreview, shell: false },
  "file-tree": { name: "file-tree", component: FileTree, shell: false },
};
