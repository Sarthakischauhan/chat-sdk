"use client";
import { useState } from "react";
import {
  ExternalLink,
  Globe,
  Monitor,
  RotateCw,
  Smartphone,
  Tablet,
  Terminal,
} from "lucide-react";
import { safeResultUrl } from "./compute";
import type { BrowserPreviewWidgetProps } from "./types";

const VIEWPORT_WIDTHS = {
  desktop: "100%",
  tablet: "768px",
  mobile: "390px",
} as const;

export function BrowserPreviewWidget({
  url,
  title = "Live preview",
  viewport: initialViewport = "desktop",
  consoleLogs = [],
  height = 380,
  className = "",
}: BrowserPreviewWidgetProps) {
  const safeUrl = safeResultUrl(url);
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">(initialViewport);
  const [reloadKey, setReloadKey] = useState(0);
  const [showConsole, setShowConsole] = useState(false);

  const errorCount = consoleLogs.filter((entry) => entry.level === "error").length;

  return (
    <section
      className={["chat-prebuilt chat-browser-card", className].filter(Boolean).join(" ")}
      aria-label={title}
    >
      <header className="chat-browser-bar">
        <div className="chat-browser-url" title={url}>
          <Globe size={13} aria-hidden="true" />
          <span>{url}</span>
        </div>
        <div className="chat-browser-controls">
          <div className="chat-browser-viewports" role="group" aria-label="Viewport size">
            <button
              type="button"
              aria-label="Desktop viewport"
              aria-pressed={viewport === "desktop"}
              onClick={() => setViewport("desktop")}
            >
              <Monitor size={13} />
            </button>
            <button
              type="button"
              aria-label="Tablet viewport"
              aria-pressed={viewport === "tablet"}
              onClick={() => setViewport("tablet")}
            >
              <Tablet size={13} />
            </button>
            <button
              type="button"
              aria-label="Mobile viewport"
              aria-pressed={viewport === "mobile"}
              onClick={() => setViewport("mobile")}
            >
              <Smartphone size={13} />
            </button>
          </div>
          {consoleLogs.length > 0 ? (
            <button
              type="button"
              className="chat-browser-console-btn"
              aria-pressed={showConsole}
              data-has-errors={errorCount > 0 || undefined}
              onClick={() => setShowConsole((open) => !open)}
            >
              <Terminal size={12} />
              <span>{consoleLogs.length}</span>
            </button>
          ) : null}
          {safeUrl ? (
            <>
              <button
                type="button"
                aria-label="Reload preview"
                onClick={() => setReloadKey((n) => n + 1)}
              >
                <RotateCw size={13} />
              </button>
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open preview in new tab"
              >
                <ExternalLink size={13} />
              </a>
            </>
          ) : null}
        </div>
      </header>

      <div className="chat-browser-stage" style={{ height }}>
        {safeUrl ? (
          <iframe
            key={reloadKey}
            src={safeUrl}
            title={title}
            sandbox="allow-scripts allow-forms"
            referrerPolicy="no-referrer"
            className="chat-browser-frame"
            style={{ width: VIEWPORT_WIDTHS[viewport] }}
          />
        ) : (
          <p className="chat-widget-empty">Preview URL is not a valid http(s) address.</p>
        )}
      </div>

      {showConsole && consoleLogs.length > 0 ? (
        <div className="chat-browser-console" role="log" aria-label="Console output">
          {consoleLogs.map((entry, index) => (
            <div key={index} className="chat-browser-log" data-level={entry.level}>
              <span className="chat-browser-log-level">{entry.level}</span>
              <code>{entry.text}</code>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
