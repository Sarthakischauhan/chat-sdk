"use client";

import type { ReactNode } from "react";
import type { UiSdkTools } from "../../../integrations";
import type { ChatAdapter } from "../../../types";
import { ComposerProvider } from "./composer.context";
import { MessagesProvider } from "./messages.context";
import { ModelProvider } from "./model.context";
import { ThreadProvider } from "./thread.context";
import { ProviderId } from "./types";

export type ChatContextProviderProps = {
  adapter: ChatAdapter;
  uiTools?: UiSdkTools;
  children: ReactNode;
  defaultProvider?: string;
  defaultThreadId?: string;
  registryUrl?: string;
};

export function ChatContextProvider({
  adapter,
  uiTools,
  children,
  defaultProvider = ProviderId.MOCK,
  defaultThreadId,
  registryUrl = "/api/ai/registry",
}: ChatContextProviderProps) {
  return (
    <ModelProvider defaultProvider={defaultProvider} registryUrl={registryUrl}>
      <ThreadProvider adapter={adapter} defaultThreadId={defaultThreadId}>
        <MessagesProvider adapter={adapter} uiTools={uiTools}>
          <ComposerProvider>{children}</ComposerProvider>
        </MessagesProvider>
      </ThreadProvider>
    </ModelProvider>
  );
}
