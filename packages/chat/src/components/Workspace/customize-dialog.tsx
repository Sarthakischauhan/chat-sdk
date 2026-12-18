"use client";
import { useEffect } from "react";
import { Monitor, Moon, Sun, X } from "lucide-react";
import { useTheme, type ChatTheme } from "../../theme/theme.context";
import type { WorkspaceInfo, WorkspacePreferences } from "./types";

const THEME_OPTIONS: Array<{ value: ChatTheme; label: string; icon: typeof Sun }> = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export function CustomizeDialog({
  open,
  onOpenChange,
  workspace,
  defaultModel,
  preferences,
  onPreferencesChange,
  pinnedCount = 0,
  onClearPins,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspace?: WorkspaceInfo | null;
  defaultModel?: string;
  preferences: WorkspacePreferences;
  onPreferencesChange: (next: WorkspacePreferences) => void;
  pinnedCount?: number;
  onClearPins?: () => void;
}) {
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div
      className="chat-ws-modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onOpenChange(false);
      }}
    >
      <div
        className="chat-ws-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="chat-ws-customize-title"
      >
        <header className="chat-ws-dialog-head">
          <div>
            <h2 id="chat-ws-customize-title">Customize</h2>
            <p>Workspace preferences and keyboard shortcuts.</p>
          </div>
          <button
            type="button"
            className="chat-ws-icon-btn"
            aria-label="Close customize dialog"
            onClick={() => onOpenChange(false)}
          >
            <X size={16} />
          </button>
        </header>

        <div className="chat-ws-dialog-body">
          {workspace ? (
            <section className="chat-ws-dialog-section">
              <h3>Workspace</h3>
              <dl className="chat-ws-kv-list">
                <div>
                  <dt>Repository</dt>
                  <dd title={workspace.path}>{workspace.display || workspace.name}</dd>
                </div>
                {workspace.branch ? (
                  <div>
                    <dt>Branch</dt>
                    <dd>{workspace.branch}</dd>
                  </div>
                ) : null}
                {defaultModel ? (
                  <div>
                    <dt>Default model</dt>
                    <dd>{defaultModel}</dd>
                  </div>
                ) : null}
              </dl>
            </section>
          ) : null}

          <section className="chat-ws-dialog-section">
            <h3>Appearance</h3>
            <div className="chat-ws-segmented" role="radiogroup" aria-label="Theme">
              {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={theme === value}
                  data-active={theme === value || undefined}
                  onClick={() => setTheme(value)}
                >
                  <Icon size={13} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="chat-ws-dialog-section">
            <h3>Display</h3>
            <label className="chat-ws-toggle-row">
              <span>
                <strong>Show token usage</strong>
                <small>Display token totals beneath assistant replies.</small>
              </span>
              <input
                type="checkbox"
                checked={preferences.showUsage}
                onChange={(event) =>
                  onPreferencesChange({ ...preferences, showUsage: event.target.checked })
                }
              />
            </label>
            <label className="chat-ws-toggle-row">
              <span>
                <strong>Compact tool rows</strong>
                <small>Use tighter vertical spacing for file reads and searches.</small>
              </span>
              <input
                type="checkbox"
                checked={preferences.compactTools}
                onChange={(event) =>
                  onPreferencesChange({ ...preferences, compactTools: event.target.checked })
                }
              />
            </label>
          </section>

          {onClearPins ? (
            <section className="chat-ws-dialog-section">
              <h3>Threads</h3>
              <div className="chat-ws-action-row">
                <span>
                  <strong>Pinned threads</strong>
                  <small>
                    {pinnedCount > 0 ? `${pinnedCount} pinned in this workspace.` : "No pinned threads."}
                  </small>
                </span>
                <button
                  type="button"
                  className="chat-ws-btn-outline"
                  disabled={pinnedCount === 0}
                  onClick={onClearPins}
                >
                  Clear pins
                </button>
              </div>
            </section>
          ) : null}

          <section className="chat-ws-dialog-section">
            <h3>Shortcuts</h3>
            <div className="chat-ws-shortcut-row">
              <span>Command palette &amp; thread search</span>
              <kbd>⌘ K</kbd>
            </div>
            <div className="chat-ws-shortcut-row">
              <span>Toggle sidebar</span>
              <kbd>⌘ B</kbd>
            </div>
            <div className="chat-ws-shortcut-row">
              <span>Toggle inspector</span>
              <kbd>⌘ I</kbd>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
