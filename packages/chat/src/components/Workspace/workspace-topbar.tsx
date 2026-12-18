"use client";
import { memo } from "react";
import {
  Folder,
  GitBranch,
  GitFork,
  Layers,
  PanelLeft,
  Square,
} from "lucide-react";
import { ContextMeter } from "./context-meter";
import type { ContextGauge, UsageBreakdown, WorkspaceInfo } from "./types";

export const WorkspaceTopbar = memo(function WorkspaceTopbar({
  sidebarOpen,
  onOpenSidebar,
  workspace,
  title,
  statusLabel,
  context,
  usage,
  busy = false,
  canFork = false,
  inspectorOpen = false,
  inspectorBadge,
  onFork,
  onStop,
  onToggleInspector,
}: {
  sidebarOpen: boolean;
  onOpenSidebar: () => void;
  workspace?: WorkspaceInfo | null;
  title?: string;
  statusLabel?: string;
  context?: ContextGauge | null;
  usage?: UsageBreakdown | null;
  busy?: boolean;
  canFork?: boolean;
  inspectorOpen?: boolean;
  inspectorBadge?: number;
  onFork?: () => void;
  onStop?: () => void;
  onToggleInspector?: () => void;
}) {
  return (
    <header className="chat-ws-topbar">
      <div className="chat-ws-topbar-left">
        {!sidebarOpen ? (
          <button
            type="button"
            className="chat-ws-icon-btn"
            aria-label="Open sidebar"
            title="Open sidebar (⌘B)"
            onClick={onOpenSidebar}
          >
            <PanelLeft size={16} strokeWidth={1.75} />
          </button>
        ) : null}
        <div className="chat-ws-topbar-heading">
          {workspace ? (
            <span className="chat-ws-topbar-place" title={workspace.path}>
              <span>
                <Folder size={12} aria-hidden="true" />
                {workspace.name}
              </span>
              {workspace.branch ? (
                <span>
                  <GitBranch size={12} aria-hidden="true" />
                  {workspace.branch}
                </span>
              ) : null}
            </span>
          ) : null}
          {title ? <span className="chat-ws-topbar-title">{title}</span> : null}
        </div>
        {statusLabel ? <span className="chat-ws-status-pill">{statusLabel}</span> : null}
      </div>

      <div className="chat-ws-topbar-right">
        <ContextMeter context={context} usage={usage} />
        {canFork && onFork ? (
          <button type="button" className="chat-ws-topbar-btn" onClick={onFork}>
            <GitFork size={13} aria-hidden="true" />
            <span>Fork</span>
          </button>
        ) : null}
        {busy && onStop ? (
          <button type="button" className="chat-ws-topbar-btn chat-ws-topbar-stop" onClick={onStop}>
            <Square size={11} aria-hidden="true" />
            <span>Stop</span>
          </button>
        ) : null}
        {onToggleInspector ? (
          <button
            type="button"
            className="chat-ws-topbar-btn"
            aria-pressed={inspectorOpen}
            data-active={inspectorOpen || undefined}
            onClick={onToggleInspector}
          >
            <Layers size={13} aria-hidden="true" />
            <span>Inspector</span>
            {inspectorBadge && inspectorBadge > 0 ? (
              <span className="chat-ws-topbar-badge">{inspectorBadge}</span>
            ) : null}
          </button>
        ) : null}
      </div>
    </header>
  );
});
