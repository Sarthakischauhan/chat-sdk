import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  AgentWorkspace,
  BrowserPreviewWidget,
  ChangesetWidget,
  ContextMeter,
  FileTreeWidget,
  PlanWidget,
  PullRequestWidget,
  TestResultsWidget,
  contextLevel,
  formatTokenCount,
} from "../dist/index.mjs";

const emptyAdapter = {
  sendMessage: async function* () {},
};

test("PlanWidget renders progress bar and step statuses", () => {
  const html = renderToStaticMarkup(
    createElement(PlanWidget, {
      title: "Refactor auth",
      steps: [
        { id: "1", title: "Audit middleware", status: "completed", durationMs: 800 },
        { id: "2", title: "Add JWT verifier", status: "in_progress" },
        { id: "3", title: "Write tests", status: "pending" },
      ],
    }),
  );
  assert.match(html, /Refactor auth/);
  assert.match(html, /1\/3 done/);
  assert.match(html, /data-status="completed"/);
  assert.match(html, /data-status="in_progress"/);
  assert.match(html, /aria-valuenow="33"/);
});

test("ChangesetWidget summarizes file additions, deletions, and safe PR link", () => {
  const html = renderToStaticMarkup(
    createElement(ChangesetWidget, {
      branch: "feat/workspace",
      prUrl: "https://github.com/Sarthakischauhan/chat-sdk/pull/48",
      files: [
        {
          path: "src/app.tsx",
          status: "modified",
          before: "const a = 1;\n",
          after: "const a = 2;\nconst b = 3;\n",
        },
        {
          path: "src/new.ts",
          status: "added",
          additions: 12,
          deletions: 0,
        },
      ],
    }),
  );
  assert.match(html, /2 files/);
  assert.match(html, /feat\/workspace/);
  assert.match(html, /Open PR/);
  assert.match(html, /src\/app\.tsx/);
  assert.match(html, /src\/new\.ts/);
});

test("TestResultsWidget shows passed/failed counts and failure details", () => {
  const html = renderToStaticMarkup(
    createElement(TestResultsWidget, {
      command: "npm test",
      cases: [
        { name: "parses tokens", suite: "lexer", status: "passed", durationMs: 12 },
        {
          name: "rejects bad header",
          suite: "auth",
          status: "failed",
          file: "auth.test.ts",
          line: 42,
          error: "Expected 401, got 200",
        },
      ],
    }),
  );
  assert.match(html, /npm test/);
  assert.match(html, /1 passed/);
  assert.match(html, /1 failed/);
  assert.match(html, /Expected 401, got 200/);
  assert.match(html, /auth\.test\.ts:42/);
});

test("PullRequestWidget renders status, branches, checks, and rejects unsafe URLs", () => {
  const html = renderToStaticMarkup(
    createElement(PullRequestWidget, {
      title: "Add coding agent workspace UI",
      number: 48,
      url: "javascript:alert(1)",
      status: "open",
      headBranch: "feat/workspace",
      baseBranch: "main",
      additions: 410,
      deletions: 24,
      changedFiles: 9,
      checks: [
        { name: "typecheck", status: "passed", durationMs: 2100 },
        { name: "unit-tests", status: "running" },
      ],
    }),
  );
  assert.match(html, /Add coding agent workspace UI/);
  assert.match(html, /#48/);
  assert.match(html, /feat\/workspace/);
  assert.match(html, /1\/2 passing/);
  assert.doesNotMatch(html, /javascript:/);
});

test("BrowserPreviewWidget sandboxes valid http(s) URLs and blocks unsafe schemes", () => {
  const safeHtml = renderToStaticMarkup(
    createElement(BrowserPreviewWidget, {
      url: "https://localhost:3000/preview",
      title: "App preview",
      consoleLogs: [{ level: "error", text: "Unhandled rejection" }],
    }),
  );
  assert.match(safeHtml, /sandbox="allow-scripts allow-forms"/);
  assert.match(safeHtml, /https:\/\/localhost:3000\/preview/);

  const unsafeHtml = renderToStaticMarkup(
    createElement(BrowserPreviewWidget, {
      url: "javascript:alert(1)",
    }),
  );
  assert.match(unsafeHtml, /not a valid http\(s\) address/);
  assert.doesNotMatch(unsafeHtml, /<iframe/);
});

test("FileTreeWidget renders nested directories and git status markers", () => {
  const html = renderToStaticMarkup(
    createElement(FileTreeWidget, {
      root: "packages/chat",
      nodes: [
        {
          name: "src",
          path: "src",
          kind: "directory",
          children: [
            { name: "index.ts", path: "src/index.ts", kind: "file", status: "modified" },
            { name: "workspace.css", path: "src/workspace.css", kind: "file", status: "added" },
          ],
        },
      ],
    }),
  );
  assert.match(html, /packages\/chat/);
  assert.match(html, /index\.ts/);
  assert.match(html, /workspace\.css/);
  assert.match(html, /data-status="modified"/);
  assert.match(html, /data-status="added"/);
});

test("ContextMeter formats token counts and threshold levels", () => {
  assert.equal(formatTokenCount(92200), "92.2k");
  assert.equal(formatTokenCount(128000), "128k");
  assert.equal(formatTokenCount(1048576), "1m");
  assert.equal(contextLevel(0.4), "low");
  assert.equal(contextLevel(0.7), "warning");
  assert.equal(contextLevel(0.92), "critical");

  const html = renderToStaticMarkup(
    createElement(ContextMeter, {
      context: { used: 140000, limit: 200000 },
      usage: { input: 110000, output: 20000, reasoning: 10000 },
    }),
  );
  assert.match(html, /140k \/ 200k/);
  assert.match(html, /data-level="warning"/);
  assert.match(html, /70% full/);
});

test("AgentWorkspace renders clean screenshot-style shell without Automations", () => {
  const html = renderToStaticMarkup(
    createElement(AgentWorkspace, {
      adapter: emptyAdapter,
      defaultTheme: "light",
      threads: [
        {
          id: "t1",
          title: "feat: bench Harbor v1",
          status: "unread",
          gitStatus: "pr-open",
          environment: "cloud",
          relativeTime: "2mo",
        },
      ],
      user: { name: "Sarthak Chauhan" },
      banner: { label: "Connected to Symphony · main" },
      footerCard: {
        title: "Symphony Learn",
        description: "Learn patterns for building software with AI",
        actionLabel: "Start Learning",
      },
    }),
  );
  assert.match(html, /New Chat/);
  assert.match(html, /Origin/);
  assert.match(html, /Customize/);
  assert.match(html, /feat: bench Harbor v1/);
  assert.match(html, /Connected to Symphony/);
  assert.match(html, /Symphony Learn/);
  assert.match(html, /Sarthak Chauhan/);
  assert.doesNotMatch(html, /Automations/i);
});
