import type { ReactNode } from "react";
import type { AgentArtifact } from "@sarchauhan/protocol";
import type { ChangesetFile, FileTreeNode, PlanStep } from "../../widgets/types";

export type WorkspaceThreadStatus = "active" | "running" | "unread" | "idle" | "locked";
export type WorkspaceThreadGitStatus = "pr-open" | "merged" | "conflict" | "branch";
export type WorkspaceThreadEnv = "cloud" | "local";

export type WorkspaceThread = {
  id: string;
  title: string;
  updatedAt?: string;
  relativeTime?: string;
  status?: WorkspaceThreadStatus;
  gitStatus?: WorkspaceThreadGitStatus;
  environment?: WorkspaceThreadEnv;
  pinned?: boolean;
  messageCount?: number;
  branch?: string;
  snippet?: string;
};

export type WorkspaceInfo = {
  name: string;
  path?: string;
  display?: string;
  branch?: string;
};

export type ContextGauge = {
  used: number;
  limit: number;
};

export type UsageBreakdown = {
  input?: number;
  output?: number;
  reasoning?: number;
};

export type WorkspaceNavItem = {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: string;
  active?: boolean;
  onClick?: () => void;
};

export type WorkspaceBanner = {
  label: string;
  icon?: ReactNode;
  actionLabel?: string;
  onClick?: () => void;
};

export type WorkspaceFooterCard = {
  title: string;
  description: string;
  icon?: ReactNode;
  actionLabel?: string;
  onClick?: () => void;
};

export type WorkspacePreferences = {
  showUsage: boolean;
  compactTools: boolean;
};

export type WorkspaceUser = {
  name: string;
  subtitle?: string;
  avatarUrl?: string;
};

export type AgentMode = {
  id: string;
  label: string;
  description?: string;
};

export type SlashCommand = {
  name: string;
  description: string;
  insert?: string;
  onRun?: () => void;
};

export type WorkspaceCommand = {
  id: string;
  label: string;
  section?: string;
  shortcut?: string;
  onSelect: () => void;
};

export type InspectorTab = "artifacts" | "changes" | "plan" | "files";

export type InspectorData = {
  artifacts?: AgentArtifact[];
  changes?: ChangesetFile[];
  plan?: PlanStep[];
  files?: FileTreeNode[];
  root?: string;
};
