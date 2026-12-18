"use client";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { ArrowRight, BookOpen, PanelLeft } from "lucide-react";
import type { ChatAdapter } from "../../types";
import { ThemeProvider, useTheme, type ChatTheme } from "../../theme/theme.context";
import { ChatContextProvider, useMessages, useThread } from "../Chat/chat.context";
import { useStickToBottom } from "../../lib/use-stick-to-bottom";
import { Message } from "../Message/message";
import {
  createWidgetRegistry,
  WidgetProvider,
  type ChatWidgetInput,
  type WidgetResponse,
} from "../Widget/widget.context";
import { CommandPalette } from "./command-palette";
import { CustomizeDialog } from "./customize-dialog";
import { InspectorPanel } from "./inspector-panel";
import { WorkspaceComposer } from "./workspace-composer";
import { WorkspaceSidebar } from "./workspace-sidebar";
import { WorkspaceTopbar } from "./workspace-topbar";
import type {
  AgentMode,
  ContextGauge,
  InspectorData,
  InspectorTab,
  SlashCommand,
  UsageBreakdown,
  WorkspaceBanner,
  WorkspaceCommand,
  WorkspaceFooterCard,
  WorkspaceInfo,
  WorkspaceNavItem,
  WorkspacePreferences,
  WorkspaceThread,
  WorkspaceUser,
} from "./types";

export type AgentWorkspaceProps = {
  adapter: ChatAdapter;
  className?: string;
  style?: CSSProperties;
  defaultThreadId?: string;
  defaultProvider?: string;
  registryUrl?: string;
  widgets?: ChatWidgetInput;
  theme?: ChatTheme;
  defaultTheme?: ChatTheme;
  onThemeChange?: (theme: ChatTheme) => void;
  /** Custom brand mark in top-left of sidebar. */
  brand?: ReactNode;
  /** Optional rich thread list (falls back to adapter threads). */
  threads?: WorkspaceThread[];
  /** Controlled active thread ID. */
  activeThreadId?: string;
  onSelectThread?: (threadId: string) => void;
  onNewChat?: () => void;
  onForkThread?: (threadId: string) => void;
  /** Custom primary nav items under "New Chat" (never includes Automations). */
  navItems?: WorkspaceNavItem[];
  sectionLabel?: string;
  user?: WorkspaceUser | null;
  workspace?: WorkspaceInfo | null;
  defaultModel?: string;
  context?: ContextGauge | null;
  usage?: UsageBreakdown | null;
  statusLabel?: string;
  /** Optional subtle card above the centered empty-state composer. */
  banner?: WorkspaceBanner | null;
  /** Optional contextual card below the centered empty-state composer. */
  footerCard?: WorkspaceFooterCard | null;
  /** Inspector drawer data (changes, plan, artifacts, files). */
  inspector?: InspectorData;
  defaultInspectorOpen?: boolean;
  defaultInspectorTab?: InspectorTab;
  defaultSidebarOpen?: boolean;
  showModelSelector?: boolean;
  showAttachments?: boolean;
  attachmentAccept?: string;
  placeholder?: string;
  inputLabel?: string;
  modes?: AgentMode[];
  defaultMode?: string;
  onModeChange?: (modeId: string) => void;
  slashCommands?: SlashCommand[];
  commands?: WorkspaceCommand[];
};

const DEFAULT_MODES: AgentMode[] = [
  { id: "build", label: "Build", description: "Edit files and run commands" },
  { id: "plan", label: "Plan", description: "Design a step-by-step plan first" },
  { id: "ask", label: "Ask", description: "Read-only exploration and answers" },
];

function WorkspaceShell(props: Omit<AgentWorkspaceProps, "adapter" | "defaultThreadId" | "defaultProvider" | "registryUrl" | "theme" | "defaultTheme" | "onThemeChange">) {
  const {
    className,
    style,
    widgets,
    brand,
    threads: propThreads,
    activeThreadId: controlledThreadId,
    onSelectThread,
    onNewChat,
    onForkThread,
    navItems,
    sectionLabel,
    user,
    workspace,
    defaultModel,
    context,
    usage,
    statusLabel,
    banner,
    footerCard,
    inspector,
    defaultInspectorOpen = false,
    defaultInspectorTab = "changes",
    defaultSidebarOpen = true,
    showModelSelector = true,
    showAttachments = true,
    attachmentAccept,
    placeholder = "Ask to build, fix bugs, explore",
    inputLabel,
    modes = DEFAULT_MODES,
    defaultMode = "build",
    onModeChange,
    slashCommands,
    commands: extraCommands = [],
  } = props;

  const { sendMessage, isSending, status, messages, stopResponse } = useMessages();
  const {
    threads: adapterThreads,
    activeThreadId: adapterThreadId,
    selectThread,
    createThread,
  } = useThread();
  const { resolvedTheme, setTheme } = useTheme();

  const [sidebarOpen, setSidebarOpen] = useState(defaultSidebarOpen);
  const [inspectorOpen, setInspectorOpen] = useState(defaultInspectorOpen);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>(defaultInspectorTab);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);
  const [activeMode, setActiveMode] = useState(defaultMode);
  const [preferences, setPreferences] = useState<WorkspacePreferences>({
    showUsage: true,
    compactTools: false,
  });

  const registry = useMemo(() => createWidgetRegistry(widgets), [widgets]);
  const messagesRef = useRef<HTMLDivElement>(null);

  const threads = useMemo<WorkspaceThread[]>(
    () =>
      propThreads ??
      adapterThreads.map((t) => ({
        id: t.id,
        title: t.title,
        status: t.id === adapterThreadId ? "active" : "idle",
      })),
    [propThreads, adapterThreads, adapterThreadId],
  );

  const currentThreadId = controlledThreadId ?? adapterThreadId ?? "";
  const currentThread = threads.find((t) => t.id === currentThreadId);
  const hasMessages = messages.length > 0;

  const { scrollToBottom } = useStickToBottom(messagesRef, {
    resetKey: `${currentThreadId}:${hasMessages ? "loaded" : "empty"}`,
  });

  useLayoutEffect(() => {
    if (status === "submitted") scrollToBottom();
  }, [status, scrollToBottom]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey)) return;
      const key = event.key.toLowerCase();
      if (key === "b") {
        event.preventDefault();
        setSidebarOpen((open) => !open);
      } else if (key === "i") {
        event.preventDefault();
        setInspectorOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleNewChat = useCallback(() => {
    if (onNewChat) onNewChat();
    else void createThread();
  }, [onNewChat, createThread]);

  const handleSelectThread = useCallback(
    (threadId: string) => {
      if (onSelectThread) onSelectThread(threadId);
      else void selectThread(threadId);
    },
    [onSelectThread, selectThread],
  );

  const handleTogglePin = useCallback((threadId: string) => {
    setPinnedIds((prev) =>
      prev.includes(threadId) ? prev.filter((id) => id !== threadId) : [...prev, threadId],
    );
  }, []);

  const handleModeChange = useCallback(
    (modeId: string) => {
      setActiveMode(modeId);
      onModeChange?.(modeId);
    },
    [onModeChange],
  );

  const respondToWidget = useCallback(
    async (response: WidgetResponse) => {
      const text =
        response.label ??
        response.actionId ??
        (typeof response.value === "string" ? response.value : JSON.stringify(response.value));
      if (!text.trim()) return;
      await sendMessage({ text });
    },
    [sendMessage],
  );

  const inspectorBadge =
    (inspector?.changes?.length ?? 0) +
    (inspector?.artifacts?.length ?? 0);

  const paletteCommands = useMemo<WorkspaceCommand[]>(
    () => [
      { id: "new-chat", label: "New Chat", section: "Workspace", onSelect: handleNewChat },
      {
        id: "toggle-sidebar",
        label: sidebarOpen ? "Collapse sidebar" : "Expand sidebar",
        section: "View",
        shortcut: "⌘B",
        onSelect: () => setSidebarOpen((v) => !v),
      },
      {
        id: "toggle-inspector",
        label: inspectorOpen ? "Hide inspector" : "Show inspector",
        section: "View",
        shortcut: "⌘I",
        onSelect: () => setInspectorOpen((v) => !v),
      },
      {
        id: "toggle-theme",
        label: resolvedTheme === "dark" ? "Switch to light theme" : "Switch to dark theme",
        section: "Appearance",
        onSelect: () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
      },
      {
        id: "customize",
        label: "Open Customize settings",
        section: "Preferences",
        onSelect: () => setCustomizeOpen(true),
      },
      ...extraCommands,
    ],
    [handleNewChat, sidebarOpen, inspectorOpen, resolvedTheme, setTheme, extraCommands],
  );

  return (
    <WidgetProvider
      widgets={registry}
      respondToWidget={respondToWidget}
      disabled={isSending}
    >
      <div
        className={["chat-root chat-ws-root", className].filter(Boolean).join(" ")}
        style={style}
        data-theme={resolvedTheme}
        data-compact-tools={preferences.compactTools || undefined}
        data-hide-usage={!preferences.showUsage || undefined}
      >
        {sidebarOpen ? (
          <WorkspaceSidebar
            brand={brand}
            threads={threads}
            activeThreadId={hasMessages ? currentThreadId : ""}
            pinnedIds={pinnedIds}
            navItems={navItems}
            sectionLabel={sectionLabel}
            user={user}
            onNewChat={handleNewChat}
            onSelectThread={handleSelectThread}
            onTogglePin={handleTogglePin}
            onOpenSearch={() => setPaletteOpen(true)}
            onOpenCustomize={() => setCustomizeOpen(true)}
            onToggleCollapse={() => setSidebarOpen(false)}
          />
        ) : null}

        <div className="chat-ws-main">
          {hasMessages ? (
            <>
              <WorkspaceTopbar
                sidebarOpen={sidebarOpen}
                onOpenSidebar={() => setSidebarOpen(true)}
                workspace={workspace}
                title={currentThread?.title || "Active session"}
                statusLabel={statusLabel}
                context={context}
                usage={usage}
                busy={isSending}
                canFork={Boolean(onForkThread && currentThreadId)}
                inspectorOpen={inspectorOpen}
                inspectorBadge={inspectorBadge}
                onFork={onForkThread && currentThreadId ? () => onForkThread(currentThreadId) : undefined}
                onStop={stopResponse}
                onToggleInspector={() => setInspectorOpen((v) => !v)}
              />

              <div className="chat-ws-body">
                <div className="chat-ws-conversation">
                  <div className="chat-messages chat-ws-messages" ref={messagesRef}>
                    <Message />
                  </div>
                  <div className="chat-ws-composer-dock">
                    <WorkspaceComposer
                      placeholder={placeholder}
                      inputLabel={inputLabel}
                      showModelSelector={showModelSelector}
                      showAttachments={showAttachments}
                      attachmentAccept={attachmentAccept}
                      modes={modes}
                      activeMode={activeMode}
                      onModeChange={handleModeChange}
                      slashCommands={slashCommands}
                    />
                  </div>
                </div>

                <InspectorPanel
                  open={inspectorOpen}
                  onClose={() => setInspectorOpen(false)}
                  data={inspector}
                  activeTab={inspectorTab}
                  onTabChange={setInspectorTab}
                />
              </div>
            </>
          ) : (
            <div className="chat-ws-empty-canvas">
              {!sidebarOpen ? (
                <div className="chat-ws-empty-corner">
                  <button
                    type="button"
                    className="chat-ws-icon-btn"
                    aria-label="Open sidebar"
                    title="Open sidebar (⌘B)"
                    onClick={() => setSidebarOpen(true)}
                  >
                    <PanelLeft size={16} strokeWidth={1.75} />
                  </button>
                </div>
              ) : null}

              <div className="chat-ws-empty-column">
                {banner ? (
                  <button
                    type="button"
                    className="chat-ws-banner-card"
                    onClick={banner.onClick}
                  >
                    <span className="chat-ws-banner-copy">
                      {banner.icon ? <span aria-hidden="true">{banner.icon}</span> : null}
                      <span>{banner.label}</span>
                    </span>
                    <span className="chat-ws-banner-action">
                      {banner.actionLabel ? <span>{banner.actionLabel}</span> : null}
                      <ArrowRight size={15} aria-hidden="true" />
                    </span>
                  </button>
                ) : null}

                <WorkspaceComposer
                  centered
                  placeholder={placeholder}
                  inputLabel={inputLabel}
                  showModelSelector={showModelSelector}
                  showAttachments={showAttachments}
                  attachmentAccept={attachmentAccept}
                  modes={modes}
                  activeMode={activeMode}
                  onModeChange={handleModeChange}
                  slashCommands={slashCommands}
                />

                {footerCard ? (
                  <div className="chat-ws-footer-card">
                    <span className="chat-ws-footer-card-icon" aria-hidden="true">
                      {footerCard.icon ?? <BookOpen size={17} strokeWidth={1.75} />}
                    </span>
                    <div className="chat-ws-footer-card-copy">
                      <strong>{footerCard.title}</strong>
                      <span>{footerCard.description}</span>
                    </div>
                    {footerCard.actionLabel ? (
                      <button
                        type="button"
                        className="chat-ws-footer-card-btn"
                        onClick={footerCard.onClick}
                      >
                        {footerCard.actionLabel}
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
          )}
        </div>

        <CommandPalette
          open={paletteOpen}
          onOpenChange={setPaletteOpen}
          threads={threads}
          commands={paletteCommands}
          onSelectThread={handleSelectThread}
        />

        <CustomizeDialog
          open={customizeOpen}
          onOpenChange={setCustomizeOpen}
          workspace={workspace}
          defaultModel={defaultModel}
          preferences={preferences}
          onPreferencesChange={setPreferences}
          pinnedCount={pinnedIds.length}
          onClearPins={() => setPinnedIds([])}
        />
      </div>
    </WidgetProvider>
  );
}

export function AgentWorkspace({
  adapter,
  defaultThreadId,
  defaultProvider,
  registryUrl,
  theme,
  defaultTheme = "light",
  onThemeChange,
  ...rest
}: AgentWorkspaceProps) {
  return (
    <ThemeProvider
      theme={theme}
      defaultTheme={defaultTheme}
      onThemeChange={onThemeChange}
    >
      <ChatContextProvider
        adapter={adapter}
        defaultThreadId={defaultThreadId}
        defaultProvider={defaultProvider}
        registryUrl={registryUrl}
      >
        <WorkspaceShell {...rest} />
      </ChatContextProvider>
    </ThemeProvider>
  );
}
