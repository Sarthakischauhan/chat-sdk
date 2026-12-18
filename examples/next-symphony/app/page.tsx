"use client";

import {
  AgentWorkspace,
  ProviderId,
  type WorkspaceThread,
} from "@sarchauhan/chat";
import { createSymphonyAdapter } from "@/lib/symphony/adapter";
import { exampleWidgets } from "@/components/chat-widgets";

const SAMPLE_THREADS: WorkspaceThread[] = [
  {
    id: "thread-harbor",
    title: "feat: bench Harbor harness runner",
    status: "unread",
    gitStatus: "pr-open",
    environment: "cloud",
    relativeTime: "2h",
    branch: "feat/bench-harbor",
  },
  {
    id: "thread-personalities",
    title: "fix: personalities config loader",
    status: "unread",
    gitStatus: "merged",
    environment: "cloud",
    relativeTime: "1d",
    branch: "fix/personalities",
  },
  {
    id: "thread-tui-loc",
    title: "chore(tui): LOC-driven diff layout",
    status: "unread",
    gitStatus: "conflict",
    environment: "cloud",
    relativeTime: "4d",
    branch: "chore/tui-loc",
  },
  {
    id: "thread-oauth",
    title: "PR80: Codex OAuth token refresh",
    status: "idle",
    gitStatus: "merged",
    environment: "local",
    relativeTime: "2w",
    branch: "feat/codex-oauth",
  },
];

export default function Page() {
  return (
    <main className="chat-app-shell">
      <AgentWorkspace
        adapter={createSymphonyAdapter()}
        defaultProvider={ProviderId.SYMPHONY}
        widgets={exampleWidgets}
        defaultTheme="light"
        className="chat-app-frame"
        threads={SAMPLE_THREADS}
        workspace={{ name: "symphony", branch: "main", display: "~/projects/symphony" }}
        user={{ name: "Sarthak Chauhan", subtitle: "symphony · main" }}
        placeholder="Ask Symphony to build, fix bugs, explore"
        banner={{
          label: "Connected to Symphony · main",
          actionLabel: "Switch branch",
        }}
        footerCard={{
          title: "Symphony Workspace",
          description: "Inspect diffs, run test suites, and preview artifacts side by side",
          actionLabel: "Explore",
        }}
        context={{ used: 42_400, limit: 200_000 }}
        usage={{ input: 34_200, output: 6_100, reasoning: 2_100 }}
      />
    </main>
  );
}
