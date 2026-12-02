"use client";

import { JSONUIProvider, Renderer } from "@json-render/react";
import { createAgent } from "@ui-sdk/react/agent";
import type { ComponentProps } from "react";
import { createJsonRenderWidget, createUiSdkTools } from "./integrations";

type RenderSpec = NonNullable<ComponentProps<typeof Renderer>["spec"]>;
type ProviderOptions = Omit<ComponentProps<typeof JSONUIProvider>, "children">;

/** Registers a host catalog's renderer and gives each generated widget its own state. */
export function createGeneratedView({
  parseSpec,
  ...provider
}: ProviderOptions & { parseSpec: (input: unknown) => RenderSpec | undefined }) {
  return createJsonRenderWidget({
    parseSpec,
    render: (spec) => (
      <JSONUIProvider {...provider}>
        <Renderer spec={spec} registry={provider.registry} />
      </JSONUIProvider>
    ),
  });
}

/** Create a bridge in the browser. The host explicitly allows each resolved action. */
export function createBrowserUiTools(options: {
  allow: NonNullable<NonNullable<Parameters<typeof createAgent>[0]>["allow"]>;
}) {
  const bridge = createAgent(options);
  return createUiSdkTools(bridge);
}
