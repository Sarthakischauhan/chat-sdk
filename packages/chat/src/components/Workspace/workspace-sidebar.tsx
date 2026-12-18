"use client";
import { memo, useMemo, useState, type ReactNode } from "react";
import {
  Cloud,
  Code2,
  GitBranch,
  GitMerge,
  GitPullRequest,
  GitPullRequestClosed,
  Laptop,
  ListFilter,
  PanelLeft,
  Search,
  SlidersHorizontal,
  SquarePen,
  Star,
} from "lucide-react";
import type {
  WorkspaceNavItem,
  WorkspaceThread,
  WorkspaceThreadGitStatus,
  WorkspaceUser,
} from "./types";

const INITIAL_VISIBLE = 14;

function DefaultBrandMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M10 1.75L17.2 5.9V14.1L10 18.25L2.8 14.1V5.9L10 1.75Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M10 10V18.25M10 10L17.2 5.9M10 10L2.8 5.9"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function GitStatusIcon({ status }: { status?: WorkspaceThreadGitStatus }) {
  if (!status) return null;
  if (status === "merged") return <GitMerge size={13} className="chat-ws-git-merged" aria-label="Merged" />;
  if (status === "conflict") return <GitPullRequestClosed size={13} className="chat-ws-git-conflict" aria-label="Conflict" />;
  if (status === "pr-open") return <GitPullRequest size={13} className="chat-ws-git-pr" aria-label="Pull request open" />;
  return <GitBranch size={13} className="chat-ws-git-branch" aria-label="Branch" />;
}

export function formatRelativeTime(iso?: string, fallback = "") {
  if (!iso) return fallback;
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return fallback;
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return "now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo`;
  return `${Math.floor(months / 12)}y`;
}

export type ThreadFilter = "all" | "active" | "pr" | "pinned";

export const WorkspaceSidebar = memo(function WorkspaceSidebar({
  brand,
  threads = [],
  activeThreadId,
  pinnedIds = [],
  navItems,
  user,
  onNewChat,
  onSelectThread,
  onTogglePin,
  onOpenSearch,
  onOpenCustomize,
  onToggleCollapse,
  sectionLabel = "Older",
}: {
  brand?: ReactNode;
  threads?: WorkspaceThread[];
  activeThreadId?: string;
  pinnedIds?: string[];
  navItems?: WorkspaceNavItem[];
  user?: WorkspaceUser | null;
  onNewChat: () => void;
  onSelectThread: (threadId: string) => void;
  onTogglePin?: (threadId: string) => void;
  onOpenSearch: () => void;
  onOpenCustomize: () => void;
  onToggleCollapse: () => void;
  sectionLabel?: string;
}) {
  const [filter, setFilter] = useState<ThreadFilter>("all");
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const isNewChatActive = !activeThreadId;

  const filteredThreads = useMemo(() => {
    const pinnedSet = new Set(pinnedIds);
    const list = threads.filter((thread) => {
      if (filter === "active") return thread.status === "active" || thread.status === "running" || thread.status === "unread";
      if (filter === "pr") return thread.gitStatus === "pr-open" || thread.gitStatus === "merged" || thread.gitStatus === "conflict";
      if (filter === "pinned") return pinnedSet.has(thread.id) || thread.pinned;
      return true;
    });
    return [...list].sort((a, b) => {
      const aPinned = pinnedSet.has(a.id) || a.pinned ? 1 : 0;
      const bPinned = pinnedSet.has(b.id) || b.pinned ? 1 : 0;
      return bPinned - aPinned;
    });
  }, [threads, pinnedIds, filter]);

  const visibleThreads = showAll ? filteredThreads : filteredThreads.slice(0, INITIAL_VISIBLE);
  const hasMore = filteredThreads.length > INITIAL_VISIBLE;

  const resolvedNavItems: WorkspaceNavItem[] = navItems ?? [
    {
      id: "origin",
      label: "Origin",
      icon: <Code2 size={15} strokeWidth={1.75} />,
      badge: "Early Beta",
    },
  ];

  return (
    <aside className="chat-ws-sidebar" aria-label="Workspace navigation">
      <div className="chat-ws-sidebar-top">
        <div className="chat-ws-brand">
          {brand ?? (
            <span className="chat-ws-brand-mark" aria-label="Workspace">
              <DefaultBrandMark />
            </span>
          )}
        </div>
        <div className="chat-ws-sidebar-actions">
          <button
            type="button"
            className="chat-ws-icon-btn"
            aria-label="Collapse sidebar"
            title="Toggle sidebar (⌘B)"
            onClick={onToggleCollapse}
          >
            <PanelLeft size={16} strokeWidth={1.75} />
          </button>
          <button
            type="button"
            className="chat-ws-icon-btn"
            aria-label="Search threads"
            title="Search threads (⌘K)"
            onClick={onOpenSearch}
          >
            <Search size={15} strokeWidth={1.75} />
          </button>
        </div>
      </div>

      <nav className="chat-ws-nav" aria-label="Primary">
        <button
          type="button"
          className="chat-ws-nav-item"
          data-active={isNewChatActive || undefined}
          onClick={onNewChat}
        >
          <SquarePen size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>New Chat</span>
        </button>

        {resolvedNavItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className="chat-ws-nav-item"
            data-active={item.active || undefined}
            onClick={item.onClick}
          >
            {item.icon ? <span className="chat-ws-nav-icon" aria-hidden="true">{item.icon}</span> : null}
            <span>{item.label}</span>
            {item.badge ? <span className="chat-ws-nav-badge">{item.badge}</span> : null}
          </button>
        ))}

        <button
          type="button"
          className="chat-ws-nav-item"
          onClick={onOpenCustomize}
        >
          <SlidersHorizontal size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>Customize</span>
        </button>
      </nav>

      <div className="chat-ws-threads-head">
        <span className="chat-ws-threads-label">
          {filter === "all" ? sectionLabel : filter === "pr" ? "Pull Requests" : filter === "active" ? "Active" : "Pinned"}
        </span>
        <div className="chat-ws-filter-wrap">
          <button
            type="button"
            className="chat-ws-icon-btn chat-ws-filter-btn"
            aria-label="Filter threads"
            aria-expanded={filterMenuOpen}
            data-active={filter !== "all" || undefined}
            onClick={() => setFilterMenuOpen((open) => !open)}
          >
            <ListFilter size={14} strokeWidth={1.75} />
          </button>
          {filterMenuOpen ? (
            <div className="chat-ws-filter-menu" role="menu">
              {([
                ["all", "All threads"],
                ["active", "Active"],
                ["pr", "With PR / Git"],
                ["pinned", "Pinned"],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="menuitemradio"
                  aria-checked={filter === key}
                  data-active={filter === key || undefined}
                  onClick={() => {
                    setFilter(key);
                    setFilterMenuOpen(false);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className="chat-ws-threads-scroll">
        {visibleThreads.length === 0 ? (
          <p className="chat-ws-threads-empty">No threads match this filter.</p>
        ) : (
          <ul className="chat-ws-thread-list" role="list">
            {visibleThreads.map((thread) => {
              const selected = thread.id === activeThreadId;
              const pinned = pinnedIds.includes(thread.id) || Boolean(thread.pinned);
              const time = thread.relativeTime ?? formatRelativeTime(thread.updatedAt);
              return (
                <li key={thread.id} className="chat-ws-thread-item" data-selected={selected || undefined}>
                  <button
                    type="button"
                    className="chat-ws-thread-btn"
                    aria-current={selected ? "page" : undefined}
                    title={thread.title}
                    onClick={() => onSelectThread(thread.id)}
                  >
                    <span
                      className="chat-ws-thread-dot"
                      data-status={thread.status ?? "idle"}
                      aria-hidden="true"
                    />
                    <span className="chat-ws-thread-title">{thread.title || "Untitled thread"}</span>
                    <span className="chat-ws-thread-meta">
                      <GitStatusIcon status={thread.gitStatus} />
                      {thread.environment === "cloud" ? (
                        <Cloud size={12} className="chat-ws-env-icon" aria-label="Cloud" />
                      ) : thread.environment === "local" ? (
                        <Laptop size={12} className="chat-ws-env-icon" aria-label="Local" />
                      ) : null}
                      {time ? <span className="chat-ws-thread-time">{time}</span> : null}
                    </span>
                  </button>
                  {onTogglePin ? (
                    <button
                      type="button"
                      className="chat-ws-thread-pin"
                      data-pinned={pinned || undefined}
                      aria-label={pinned ? `Unpin ${thread.title}` : `Pin ${thread.title}`}
                      aria-pressed={pinned}
                      onClick={(event) => {
                        event.stopPropagation();
                        onTogglePin(thread.id);
                      }}
                    >
                      <Star size={12} />
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
        {hasMore ? (
          <button
            type="button"
            className="chat-ws-threads-more"
            onClick={() => setShowAll((v) => !v)}
          >
            {showAll ? "Less" : "More"}
          </button>
        ) : null}
      </div>

      {user ? (
        <div className="chat-ws-sidebar-footer">
          <button
            type="button"
            className="chat-ws-user-row"
            onClick={onOpenCustomize}
            title="Workspace preferences"
          >
            <span className="chat-ws-avatar" aria-hidden="true">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt="" />
              ) : (
                user.name
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part[0]?.toUpperCase() ?? "")
                  .join("")
              )}
            </span>
            <span className="chat-ws-user-copy">
              <span className="chat-ws-user-name">{user.name}</span>
              {user.subtitle ? <span className="chat-ws-user-sub">{user.subtitle}</span> : null}
            </span>
          </button>
        </div>
      ) : null}
    </aside>
  );
});
