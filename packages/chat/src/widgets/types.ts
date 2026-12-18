export type WidgetState =
  "running" | "complete" | "error" | "denied" | "approval";
/** Counts reported by the harness (Symphony `summary`); null means "not applicable". */
export type ToolSummary = {
  lines?: number | null;
  matches?: number | null;
  added?: number | null;
  removed?: number | null;
  /** 1-based file line where a patch's old_str matched (`summary.start_line`). */
  startLine?: number | null;
};
/** Timing and exit metadata from tool_execution_started/completed. All optional for old sessions. */
export type ToolRunInfo = {
  /** ISO timestamp from `started_at`; drives the live elapsed counter while running. */
  startedAt?: string;
  /** `duration_ms` from tool_execution_completed. */
  durationMs?: number | null;
  /** `exit_code` from tool_execution_completed. */
  exitCode?: number | null;
};
export type ToolWidgetProps = ToolRunInfo & {
  state?: WidgetState;
  error?: string;
  className?: string;
  summary?: ToolSummary;
};
export type TerminalStream = "stdout" | "stderr";
export type TerminalChunk = { stream: TerminalStream; text: string };
export type TerminalWidgetProps = ToolWidgetProps & {
  command: string;
  /** Streamed `tool_execution_output` deltas in arrival order. */
  chunks?: TerminalChunk[];
  /** Final result text, used when no chunks were streamed (older sessions). */
  output?: string;
  maxLines?: number;
};
export type ApprovalWidgetProps = {
  question: string;
  toolName?: string;
  target?: string;
  detail?: string;
  bytes?: number | null;
  /** Answer labels exactly as sent by the harness, e.g. Deny / Always allow / Allow once. */
  choices: string[];
  defaultChoice?: string;
  disabled?: boolean;
  onAnswer?: (choice: string) => void | Promise<void>;
  className?: string;
};
export type ReadFileWidgetProps = ToolWidgetProps & {
  path: string;
  content?: string;
  startLine?: number;
  language?: string;
  maxLines?: number;
};
export type PatchWidgetProps = ToolWidgetProps & {
  path?: string;
  diff?: string;
  before?: string;
  after?: string;
  /** File line of the first `before` line, so a before/after diff shows file line numbers. Default 1. */
  startLine?: number;
  maxLines?: number;
};
export type SearchResult = {
  path: string;
  line?: number;
  text?: string;
  title?: string;
  url?: string;
};
export type SearchWidgetProps = ToolWidgetProps & {
  query: string;
  results?: SearchResult[];
  total?: number;
  maxResults?: number;
};
export type QuestionOption = {
  label: string;
  value: string;
  description?: string;
  recommended?: boolean;
};
export type QuestionAnswer = { values: string[]; text?: string };
/** A settled or open `ask_user` call. Choices render only while it is open. */
export type AskedWidgetProps = {
  question: string;
  answer?: string;
  choices?: string[];
  state?: WidgetState;
  error?: string;
  className?: string;
};
export type QuestionWidgetProps = {
  prompt: string;
  description?: string;
  options?: Array<string | QuestionOption>;
  multiple?: boolean;
  allowCustom?: boolean;
  disabled?: boolean;
  onSubmit?: (answer: QuestionAnswer) => void | Promise<void>;
  className?: string;
};

/** A cited web page. Only HTTP(S) URLs become links; snippets render as plain text. */
export type WebSearchResult = {
  url: string;
  title?: string;
  snippet?: string;
};
export type WebSearchWidgetProps = ToolWidgetProps & {
  query: string;
  results?: WebSearchResult[];
  total?: number;
  maxResults?: number;
  defaultOpen?: boolean;
};

export type PlanStepStatus = "pending" | "in_progress" | "completed" | "failed" | "skipped";
export type PlanStep = {
  id?: string;
  title: string;
  status: PlanStepStatus;
  detail?: string;
  durationMs?: number | null;
};
export type PlanWidgetProps = ToolWidgetProps & {
  title?: string;
  steps: PlanStep[];
  defaultOpen?: boolean;
};

export type ChangesetFileStatus = "added" | "modified" | "deleted" | "renamed";
export type ChangesetFile = {
  path: string;
  previousPath?: string;
  status?: ChangesetFileStatus;
  additions?: number;
  deletions?: number;
  diff?: string;
  before?: string;
  after?: string;
};
export type ChangesetWidgetProps = ToolWidgetProps & {
  title?: string;
  files: ChangesetFile[];
  branch?: string;
  prUrl?: string;
  onSelectFile?: (file: ChangesetFile) => void;
  defaultOpen?: boolean;
};

export type TestCaseStatus = "passed" | "failed" | "skipped" | "running";
export type TestCase = {
  name: string;
  suite?: string;
  status: TestCaseStatus;
  durationMs?: number | null;
  error?: string;
  file?: string;
  line?: number;
};
export type TestResultsWidgetProps = ToolWidgetProps & {
  title?: string;
  command?: string;
  cases?: TestCase[];
  passed?: number;
  failed?: number;
  skipped?: number;
  defaultOpen?: boolean;
};

export type PrCheckStatus = "passed" | "failed" | "running" | "pending";
export type PrCheck = {
  name: string;
  status: PrCheckStatus;
  url?: string;
  durationMs?: number | null;
};
export type PullRequestStatus = "open" | "merged" | "draft" | "closed";
export type PullRequestWidgetProps = {
  title: string;
  number?: number;
  url?: string;
  status?: PullRequestStatus;
  headBranch?: string;
  baseBranch?: string;
  additions?: number;
  deletions?: number;
  changedFiles?: number;
  checks?: PrCheck[];
  className?: string;
};

export type BrowserConsoleEntry = {
  level: "log" | "warn" | "error";
  text: string;
};
export type BrowserPreviewWidgetProps = {
  url: string;
  title?: string;
  viewport?: "desktop" | "tablet" | "mobile";
  consoleLogs?: BrowserConsoleEntry[];
  height?: number;
  className?: string;
};

export type FileTreeNodeStatus = "added" | "modified" | "deleted" | "untracked";
export type FileTreeNode = {
  name: string;
  path: string;
  kind: "file" | "directory";
  status?: FileTreeNodeStatus;
  size?: number;
  children?: FileTreeNode[];
};
export type FileTreeWidgetProps = {
  root?: string;
  nodes: FileTreeNode[];
  selectedPath?: string;
  onSelectFile?: (node: FileTreeNode) => void;
  defaultExpandedDepth?: number;
  className?: string;
};
