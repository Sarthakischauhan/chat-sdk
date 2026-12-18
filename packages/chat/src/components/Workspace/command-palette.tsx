"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { CornerDownLeft, MessageSquare, Search, Terminal } from "lucide-react";
import type { WorkspaceCommand, WorkspaceThread } from "./types";

type PaletteEntry =
  | { kind: "command"; command: WorkspaceCommand }
  | { kind: "thread"; thread: WorkspaceThread };

export function CommandPalette({
  open,
  onOpenChange,
  threads = [],
  commands = [],
  onSelectThread,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  threads?: WorkspaceThread[];
  commands?: WorkspaceCommand[];
  onSelectThread?: (threadId: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const close = () => {
    setQuery("");
    setActiveIndex(0);
    onOpenChange(false);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) {
          setQuery("");
          setActiveIndex(0);
          onOpenChange(false);
        } else {
          onOpenChange(true);
        }
      } else if (open && event.key === "Escape") {
        event.preventDefault();
        setQuery("");
        setActiveIndex(0);
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const entries = useMemo<PaletteEntry[]>(() => {
    const q = query.trim().toLowerCase();
    const matchedCommands: PaletteEntry[] = commands
      .filter((cmd) => !q || cmd.label.toLowerCase().includes(q) || cmd.section?.toLowerCase().includes(q))
      .map((command) => ({ kind: "command", command }));
    const matchedThreads: PaletteEntry[] = threads
      .filter(
        (thread) =>
          !q ||
          thread.title.toLowerCase().includes(q) ||
          thread.branch?.toLowerCase().includes(q) ||
          thread.snippet?.toLowerCase().includes(q),
      )
      .map((thread) => ({ kind: "thread", thread }));
    return [...matchedCommands, ...matchedThreads];
  }, [commands, threads, query]);

  if (!open) return null;

  const choose = (entry: PaletteEntry | undefined) => {
    if (!entry) return;
    close();
    if (entry.kind === "command") entry.command.onSelect();
    else onSelectThread?.(entry.thread.id);
  };

  const move = (step: number) => {
    if (!entries.length) return;
    const next = (activeIndex + step + entries.length) % entries.length;
    setActiveIndex(next);
    listRef.current?.children[next]?.scrollIntoView({ block: "nearest" });
  };

  return (
    <div
      className="chat-ws-modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div
        className="chat-ws-palette"
        role="dialog"
        aria-modal="true"
        aria-label="Command and thread search"
      >
        <label className="chat-ws-palette-search">
          <Search size={15} aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search threads or run a command…"
            aria-label="Search threads or commands"
            role="combobox"
            aria-expanded="true"
            aria-controls="chat-ws-palette-list"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                move(1);
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                move(-1);
              } else if (event.key === "Enter") {
                event.preventDefault();
                choose(entries[activeIndex]);
              }
            }}
          />
          <kbd>esc</kbd>
        </label>

        <ul className="chat-ws-palette-list" id="chat-ws-palette-list" role="listbox" ref={listRef}>
          {entries.length === 0 ? (
            <li className="chat-ws-palette-empty">No matching threads or commands</li>
          ) : (
            entries.map((entry, index) => {
              const key = entry.kind === "command" ? `cmd:${entry.command.id}` : `thread:${entry.thread.id}`;
              const active = index === activeIndex;
              return (
                <li
                  key={key}
                  role="option"
                  aria-selected={active}
                  data-active={active || undefined}
                  onMouseMove={() => setActiveIndex(index)}
                  onClick={() => choose(entry)}
                >
                  <span className="chat-ws-palette-icon" aria-hidden="true">
                    {entry.kind === "command" ? <Terminal size={14} /> : <MessageSquare size={14} />}
                  </span>
                  <span className="chat-ws-palette-copy">
                    <span className="chat-ws-palette-title">
                      {entry.kind === "command" ? entry.command.label : entry.thread.title || "Untitled thread"}
                    </span>
                    {entry.kind === "thread" && (entry.thread.snippet || entry.thread.branch) ? (
                      <span className="chat-ws-palette-meta">
                        {entry.thread.snippet ?? entry.thread.branch}
                      </span>
                    ) : entry.kind === "command" && entry.command.section ? (
                      <span className="chat-ws-palette-meta">{entry.command.section}</span>
                    ) : null}
                  </span>
                  {entry.kind === "command" && entry.command.shortcut ? (
                    <kbd className="chat-ws-palette-kbd">{entry.command.shortcut}</kbd>
                  ) : active ? (
                    <CornerDownLeft size={13} className="chat-ws-palette-enter" aria-hidden="true" />
                  ) : null}
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
