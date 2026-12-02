"use client";

import type { ReactNode } from "react";
import type { AgentWidgetPart } from "@sarchauhan/protocol";
import type { ChatWidgetComponent } from "./components/Widget/widget.context";

export const JSON_RENDER_WIDGET = "json-render";

export function createJsonRenderPart(id: string, spec: unknown): AgentWidgetPart {
  return { type: "widget", id, name: JSON_RENDER_WIDGET, props: { spec } };
}

/** The host supplies its catalog validator and json-render providers/renderer. */
export function createJsonRenderWidget<Spec>(options: {
  parseSpec: (input: unknown) => Spec | undefined;
  render: (spec: Spec) => ReactNode;
}): ChatWidgetComponent {
  return function JsonRenderWidget({ props }) {
    const spec = options.parseSpec(props.spec);
    if (spec === undefined) {
      return <p role="status">This view could not be displayed.</p>;
    }

    return <>{options.render(spec)}</>;
  };
}

export type UiActionRequest = {
  steps: Array<{ ref: string; action: string; args?: unknown[] }>;
};

/** Adapt a browser-side UI SDK agent bridge to a chat transport. */
export function createUiSdkTools<Snapshot, Result>(bridge: {
  snapshot: () => Snapshot;
  act: (request: UiActionRequest, options?: { signal?: AbortSignal }) => Result;
}) {
  return {
    ui_snapshot: () => bridge.snapshot(),
    ui_act: (request: UiActionRequest, signal?: AbortSignal) => bridge.act(request, signal ? { signal } : undefined),
  };
}

export type UiSdkTools = ReturnType<typeof createUiSdkTools<unknown, unknown>>;
