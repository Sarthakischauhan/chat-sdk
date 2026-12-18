"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, Square } from "lucide-react";
import { acceptsFile, ChatAttachButton, ChatAttachments } from "../Chat/chat.attachments";
import { ChatReferences } from "../Chat/chat.references";
import { ChatSelect } from "../Chat/chat.select";
import { useComposer, useMessages } from "../Chat/context";
import type { AgentMode, SlashCommand } from "./types";

const DEFAULT_SLASH_COMMANDS: SlashCommand[] = [
  { name: "plan", description: "Create a step-by-step plan before editing", insert: "/plan " },
  { name: "diff", description: "Inspect current workspace changes", insert: "/diff " },
  { name: "test", description: "Run the test suite and report failures", insert: "/test " },
  { name: "review", description: "Review the current branch for bugs", insert: "/review " },
];

export function WorkspaceComposer({
  placeholder = "Ask to build, fix bugs, explore",
  inputLabel = "Message",
  showModelSelector = true,
  showAttachments = true,
  attachmentAccept,
  modes = [],
  activeMode,
  onModeChange,
  slashCommands = DEFAULT_SLASH_COMMANDS,
  centered = false,
}: {
  placeholder?: string;
  inputLabel?: string;
  showModelSelector?: boolean;
  showAttachments?: boolean;
  attachmentAccept?: string;
  modes?: AgentMode[];
  activeMode?: string;
  onModeChange?: (modeId: string) => void;
  slashCommands?: SlashCommand[];
  centered?: boolean;
}) {
  const { input, setInput, addFiles, canSend, submitInput, disabled } = useComposer();
  const { isSending, stopResponse } = useMessages();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [slashIndex, setSlashIndex] = useState(0);

  const slashQuery = useMemo(() => {
    if (!input.startsWith("/") || input.includes(" ") || input.includes("\n")) return null;
    return input.slice(1).toLowerCase();
  }, [input]);

  const matchingCommands = useMemo(() => {
    if (slashQuery === null) return [];
    return slashCommands.filter(
      (cmd) =>
        cmd.name.toLowerCase().includes(slashQuery) ||
        cmd.description.toLowerCase().includes(slashQuery),
    );
  }, [slashCommands, slashQuery]);

  const activeSlashIndex = matchingCommands.length
    ? Math.min(slashIndex, matchingCommands.length - 1)
    : 0;

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [input]);

  const takeFiles = (list: FileList | null) => {
    const files = Array.from(list ?? []).filter((file) => acceptsFile(file, attachmentAccept));
    if (!showAttachments || disabled || files.length === 0) return false;
    void addFiles(files);
    return true;
  };

  const applySlashCommand = (cmd: SlashCommand) => {
    if (cmd.onRun) {
      setInput("");
      cmd.onRun();
    } else {
      setInput(cmd.insert ?? `/${cmd.name} `);
    }
    textareaRef.current?.focus();
  };

  return (
    <div
      className="chat-ws-composer-shell"
      data-centered={centered || undefined}
      onPaste={(event) => {
        if (takeFiles(event.clipboardData.files)) event.preventDefault();
      }}
      onDragOver={(event) => {
        if (showAttachments && event.dataTransfer.types.includes("Files")) {
          event.preventDefault();
          event.dataTransfer.dropEffect = disabled ? "none" : "copy";
        }
      }}
      onDrop={(event) => {
        if (showAttachments && event.dataTransfer.types.includes("Files")) {
          event.preventDefault();
          takeFiles(event.dataTransfer.files);
        }
      }}
    >
      {matchingCommands.length > 0 ? (
        <ul className="chat-ws-slash-menu" role="listbox" aria-label="Slash commands">
          {matchingCommands.map((cmd, index) => (
            <li
              key={cmd.name}
              role="option"
              aria-selected={index === activeSlashIndex}
              data-active={index === activeSlashIndex || undefined}
              onMouseMove={() => setSlashIndex(index)}
              onMouseDown={(event) => {
                event.preventDefault();
                applySlashCommand(cmd);
              }}
            >
              <span className="chat-ws-slash-name">/{cmd.name}</span>
              <span className="chat-ws-slash-desc">{cmd.description}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {showAttachments ? <ChatAttachments /> : null}
      <ChatReferences />

      <textarea
        ref={textareaRef}
        className="chat-ws-composer-input"
        aria-label={inputLabel}
        placeholder={placeholder}
        rows={centered ? 3 : 2}
        value={input}
        disabled={disabled}
        onChange={(event) => {
          setInput(event.target.value);
          setSlashIndex(0);
        }}
        onKeyDown={(event) => {
          if (matchingCommands.length > 0) {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setSlashIndex((i) => (i + 1) % matchingCommands.length);
              return;
            }
            if (event.key === "ArrowUp") {
              event.preventDefault();
              setSlashIndex((i) => (i - 1 + matchingCommands.length) % matchingCommands.length);
              return;
            }
            if (event.key === "Tab" || (event.key === "Enter" && !event.shiftKey)) {
              event.preventDefault();
              const chosen = matchingCommands[activeSlashIndex];
              if (chosen) applySlashCommand(chosen);
              return;
            }
          }
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            if (canSend) void submitInput();
          }
        }}
      />

      <div className="chat-ws-composer-footer">
        <div className="chat-ws-composer-controls">
          {showAttachments ? <ChatAttachButton accept={attachmentAccept} /> : null}
          {modes.length > 0 ? (
            <div className="chat-ws-mode-group" role="radiogroup" aria-label="Agent mode">
              {modes.map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  role="radio"
                  aria-checked={activeMode === mode.id}
                  data-active={activeMode === mode.id || undefined}
                  title={mode.description}
                  onClick={() => onModeChange?.(mode.id)}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          ) : null}
          {showModelSelector ? <ChatSelect /> : null}
        </div>

        <div className="chat-ws-composer-submit">
          {isSending ? (
            <button
              type="button"
              className="chat-ws-send-btn"
              data-stopping="true"
              aria-label="Stop response"
              onClick={stopResponse}
            >
              <Square size={12} fill="currentColor" />
            </button>
          ) : (
            <button
              type="button"
              className="chat-ws-send-btn"
              disabled={!canSend}
              aria-label="Send message"
              onClick={() => void submitInput()}
            >
              <ArrowUp size={15} strokeWidth={2.2} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
