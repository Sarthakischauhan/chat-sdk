import {
  AgentWorkspace,
  BrowserPreviewWidget,
  ChangesetWidget,
  FileTreeWidget,
  PlanWidget,
  PullRequestWidget,
  TestResultsWidget,
  useTheme,
  type InspectorData,
  type WorkspaceThread,
} from "@sarchauhan/chat";
import type { Meta, StoryObj } from "@storybook/react";
import { createScriptedAdapter, noRegistryUrl } from "../mocks/adapter";

const meta: Meta = {
  title: "Workspace/Coding Agent",
  parameters: {
    chatSurface: false,
    layout: "fullscreen",
  },
};

export default meta;

const DEMO_THREADS: WorkspaceThread[] = [
  { id: "1", title: "feat: bench Harbor harness runner", status: "unread", gitStatus: "pr-open", environment: "cloud", relativeTime: "2mo" },
  { id: "2", title: "fix: personalities config loader", status: "unread", gitStatus: "pr-open", environment: "cloud", relativeTime: "2mo" },
  { id: "3", title: "amend #92: Jev per-agent state", status: "unread", gitStatus: "pr-open", environment: "cloud", relativeTime: "2mo" },
  { id: "4", title: "feat: bench Harbor v1", status: "idle", gitStatus: "branch", environment: "cloud", relativeTime: "2mo" },
  { id: "5", title: "fix(jev): honour offline cache", status: "unread", gitStatus: "pr-open", environment: "cloud", relativeTime: "2mo" },
  { id: "6", title: "refactor(harness): split runner", status: "unread", gitStatus: "pr-open", environment: "cloud", relativeTime: "2mo" },
  { id: "7", title: "chore(tui): LOC-driven diff view", status: "unread", gitStatus: "conflict", environment: "cloud", relativeTime: "2mo" },
  { id: "8", title: "PR86: fix CI + GPU runner", status: "unread", gitStatus: "merged", environment: "cloud", relativeTime: "3mo" },
  { id: "9", title: "PR80: Codex OAuth refresh", status: "unread", gitStatus: "merged", environment: "cloud", relativeTime: "3mo" },
];

const DEMO_INSPECTOR: InspectorData = {
  root: "packages/chat",
  plan: [
    { id: "1", title: "Audit Symphony web and chat-sdk", status: "completed", durationMs: 1400 },
    { id: "2", title: "Implement workspace shell without Automations", status: "completed", durationMs: 3200 },
    { id: "3", title: "Add coding agent widgets", status: "in_progress", detail: "Plan, Changeset, TestResults, PR, Browser, FileTree" },
    { id: "4", title: "Run full test suite and typecheck", status: "pending" },
  ],
  changes: [
    {
      path: "packages/chat/src/components/Workspace/agent-workspace.tsx",
      status: "added",
      additions: 280,
      deletions: 0,
      before: "",
      after: "export function AgentWorkspace(props: AgentWorkspaceProps) {\n  return <WorkspaceShell {...props} />;\n}\n",
    },
    {
      path: "packages/chat/src/widgets/registry.tsx",
      status: "modified",
      additions: 142,
      deletions: 4,
      before: "  approval: { name: \"approval\", component: Approval, shell: false },\n};",
      after: "  approval: { name: \"approval\", component: Approval, shell: false },\n  plan: { name: \"plan\", component: Plan, shell: false },\n};",
    },
  ],
  files: [
    {
      name: "src",
      path: "src",
      kind: "directory",
      children: [
        {
          name: "components",
          path: "src/components",
          kind: "directory",
          children: [
            { name: "Workspace", path: "src/components/Workspace", kind: "directory", status: "added" },
          ],
        },
        { name: "workspace.css", path: "src/workspace.css", kind: "file", status: "added" },
        { name: "index.ts", path: "src/index.ts", kind: "file", status: "modified" },
      ],
    },
  ],
  artifacts: [
    {
      id: "art-1",
      filename: "benchmark-summary.json",
      mediaType: "application/json",
      content: JSON.stringify({ passRate: 0.96, avgDurationMs: 1420, tests: 96 }, null, 2),
    },
  ],
};

const emptyAdapter = {
  sendMessage: async function* () {},
};

const workspaceAdapter = createScriptedAdapter((text) => [
  {
    wait: 200,
    parts: [
      { type: "text", state: "done", text: `Working on: "${text}". Here is my execution plan and verification:` },
      {
        type: "widget",
        name: "plan",
        id: "w-plan",
        props: {
          title: "Implementation plan",
          steps: DEMO_INSPECTOR.plan,
        },
      },
      {
        type: "widget",
        name: "changeset",
        id: "w-changeset",
        props: {
          title: "Workspace changes",
          branch: "feat/coding-agent-workspace-ui",
          files: DEMO_INSPECTOR.changes,
        },
      },
      {
        type: "widget",
        name: "test-results",
        id: "w-tests",
        props: {
          command: "npm test",
          durationMs: 1480,
          cases: [
            { name: "renders PlanWidget with progress bar", suite: "workspace", status: "passed", durationMs: 12 },
            { name: "renders ChangesetWidget diffs", suite: "workspace", status: "passed", durationMs: 18 },
            { name: "omits Automations from sidebar", suite: "workspace", status: "passed", durationMs: 9 },
          ],
        },
      },
      {
        type: "widget",
        name: "pull-request",
        id: "w-pr",
        props: {
          title: "feat(chat): coding agent workspace shell and widgets",
          number: 48,
          url: "https://github.com/Sarthakischauhan/chat-sdk/pull/48",
          status: "open",
          headBranch: "feat/coding-agent-workspace-ui",
          baseBranch: "main",
          additions: 940,
          deletions: 18,
          changedFiles: 14,
          checks: [
            { name: "build & typecheck", status: "passed", durationMs: 4200 },
            { name: "unit tests", status: "passed", durationMs: 1600 },
          ],
        },
      },
    ],
  },
]);

const StoryWorkspace = (props: React.ComponentProps<typeof AgentWorkspace>) => {
  const { theme } = useTheme();
  return <AgentWorkspace {...props} theme={theme} />;
};

export const EmptyWorkspace: StoryObj = {
  name: "New Chat (Screenshot Layout)",
  render: () => (
    <div style={{ height: "100vh", width: "100%" }}>
      <StoryWorkspace
        adapter={emptyAdapter}
        registryUrl={noRegistryUrl}
        threads={DEMO_THREADS}
        workspace={{ name: "symphony", branch: "main", display: "~/projects/symphony" }}
        user={{ name: "Sarthak Chauhan" }}
        placeholder="Ask to build, fix bugs, explore"
        banner={{ label: "Connected to Symphony · main", actionLabel: "Cloud Agents" }}
        footerCard={{
          title: "Symphony Learn",
          description: "Learn the foundations and practical patterns for building software with AI",
          actionLabel: "Start Learning",
        }}
        inspector={DEMO_INSPECTOR}
      />
    </div>
  ),
};

export const InteractiveWorkspace: StoryObj = {
  name: "Interactive Workspace + Inspector",
  render: () => (
    <div style={{ height: "100vh", width: "100%" }}>
      <StoryWorkspace
        adapter={workspaceAdapter}
        registryUrl={noRegistryUrl}
        threads={DEMO_THREADS}
        workspace={{ name: "symphony", branch: "feat/coding-agent-workspace-ui" }}
        user={{ name: "Sarthak Chauhan", subtitle: "symphony · main" }}
        context={{ used: 68_400, limit: 200_000 }}
        usage={{ input: 52_000, output: 11_400, reasoning: 5_000 }}
        inspector={DEMO_INSPECTOR}
        defaultInspectorOpen
      />
    </div>
  ),
};

export const CodingAgentWidgetsShowcase: StoryObj = {
  name: "Coding Agent Widgets",
  render: () => (
    <div style={{ padding: 24, maxWidth: 720, margin: "0 auto", display: "flex", flexDirection: "column", gap: 18 }}>
      <PlanWidget title="Release checklist" steps={DEMO_INSPECTOR.plan ?? []} />
      <ChangesetWidget branch="feat/workspace" files={DEMO_INSPECTOR.changes ?? []} />
      <TestResultsWidget
        command="npm test"
        durationMs={1240}
        cases={[
          { name: "renders sidebar without automations", suite: "workspace", status: "passed", durationMs: 11 },
          { name: "blocks unsafe iframe urls", suite: "security", status: "passed", durationMs: 7 },
          { name: "handles flaky network retry", suite: "adapter", status: "failed", file: "adapter.test.ts", line: 88, error: "AssertionError: expected 200 to equal 503" },
        ]}
      />
      <PullRequestWidget
        title="feat(chat): coding agent workspace shell and widgets"
        number={48}
        url="https://github.com/Sarthakischauhan/chat-sdk/pull/48"
        status="open"
        headBranch="feat/coding-agent-workspace-ui"
        baseBranch="main"
        additions={940}
        deletions={18}
        changedFiles={14}
        checks={[
          { name: "typecheck", status: "passed", durationMs: 3100 },
          { name: "unit-tests", status: "passed", durationMs: 1400 },
        ]}
      />
      <FileTreeWidget root="packages/chat" nodes={DEMO_INSPECTOR.files ?? []} />
      <BrowserPreviewWidget
        url="https://example.com"
        title="Sandbox preview"
        height={240}
        consoleLogs={[{ level: "log", text: "App mounted in 42ms" }]}
      />
    </div>
  ),
};
