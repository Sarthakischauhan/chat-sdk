export { Chat } from "./components/Chat";
export { useStickToBottom, type StickToBottom, type StickToBottomOptions } from "./lib/use-stick-to-bottom";
export { ChatComposer, type ComposerCollapsedVariant } from "./components/Chat/chat";
export {
  announceableReasoning,
  orbReasoningTiming,
  reasoningText,
  type ComposerOrbState,
  type ComposerReasoning,
  type ReasoningChunk,
} from "./components/Chat/chat.orb-reasoning";
export { ChatSelect, formatContextWindow } from "./components/Chat/chat.select";
export { ProviderLogo, hasProviderLogo } from "./components/Chat/provider-logo";
export { acceptsFile } from "./components/Chat/chat.attachments";
export {
  ChatContextProvider,
  ProviderId,
  isProviderId,
  parseRegistryConfig,
  useChat,
  useComposer,
  useMessages,
  useModel,
  useThread,
  type ChatReference,
  type ComposerAttachment,
  type ComposerFile,
  type SendMessage,
} from "./components/Chat/chat.context";
export type {
  RegistryConfig,
  RegistryModel,
  RegistryProvider,
} from "./components/Chat/chat.context";
export { Message } from "./components/Message/message";
export { MessageFeedback } from "./components/Message/message.feedback";
export { MessageUsage } from "./components/Message/message.usage";
export { LoadingState, formatElapsed, formatElapsedWords } from "./components/Message/message.loading";
export { ThinkingBlock } from "./components/Message/message.thinking";
export { MessageContent } from "./components/Message/message.content";
export { ThemeProvider, useTheme, type ChatTheme } from "./theme/theme.context";
export { ThemeToggle } from "./theme/theme.toggle";
export { BaseWidget, type BaseWidgetProps } from "./components/Widget/base.widget";
export {
  useWidgets,
  WidgetProvider,
  createWidgetRegistry,
  defineWidget,
  type ChatWidgetDefinition,
  type ChatWidgetComponent,
  type ChatWidgetEntry,
  type ChatWidgetInput,
  type ChatWidgetProps,
  type ChatWidgetRegistry,
  type DefineWidgetOptions,
  type WidgetComponentProps,
  type WidgetControls,
  type WidgetResponse,
} from "./components/Widget/widget.context";
export { WidgetRenderer } from "./components/Widget/widget.renderer";
export type {
  ChatAdapter,
  ChatMessage,
  ChatMessagePart,
  ChatRole,
  ChatStatus,
  ChatThread,
  EditMessageInput,
  SendMessageInput,
} from "./types";
export { defineAdapter } from "@sarchauhan/adapter";
export type {
  AgentEvent,
  AgentMessage,
  AgentPart,
  AgentToolPart,
  AgentWidgetPart,
} from "@sarchauhan/protocol";
export {
  TextSwap,
  calibrateCheckPath,
  clearErrorShake,
  closeDropdown,
  dropdownOrigins,
  iconSwapStates,
  motion,
  motionData,
  motionRoot,
  openDropdown,
  prefersReducedMotion,
  readDurationMs,
  successCheckStates,
  swapText,
  triggerErrorShake,
  useDropdownPresence,
  type DropdownOrigin,
  type DropdownPhase,
  type IconSwapState,
  type MotionClass,
  type SuccessCheckState,
} from "./motion";
export {
  applyAgentEvent,
  createAgentMessageState,
  createWidgetData,
  normalizeAgentMessage,
  normalizeAgentParts,
  reduceAgentEvents,
} from "@sarchauhan/protocol";

export * from "./widgets/index";

export {
  createJsonRenderPart,
  createJsonRenderWidget,
  createUiSdkTools,
  JSON_RENDER_WIDGET,
  type UiActionRequest,
  type UiSdkTools,
} from "./integrations";
