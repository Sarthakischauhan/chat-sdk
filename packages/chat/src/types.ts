export type {
  ChatMessage,
  ChatMessagePart,
  ChatRole,
  ChatStatus,
  ChatThread,
  EditMessageInput,
} from "@sarchauhan/adapter";

import type { ChatAdapter as BaseChatAdapter, SendMessageInput as BaseSendMessageInput } from "@sarchauhan/adapter";
import type { UiSdkTools } from "./integrations";

export type SendMessageInput = BaseSendMessageInput & { uiTools?: UiSdkTools };
export type ChatAdapter = Omit<BaseChatAdapter, "sendMessage"> & {
  sendMessage: (input: SendMessageInput) => ReturnType<BaseChatAdapter["sendMessage"]>;
};
