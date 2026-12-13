import {
  fetchServerSentEvents,
  useChat,
  createChatClientOptions,
} from '@tanstack/ai-react'
import { getClientId } from './conversations'
import { DEFAULT_MODEL } from './chat-options'
import type { ChatModel } from './chat-options'
import type { InferChatMessages } from '@tanstack/ai-react'

const defaultChatOptions = createChatClientOptions({
  connection: fetchServerSentEvents('/api/chat', () => ({
    headers: { 'x-client-id': getClientId() },
  })),
})

export type ChatMessages = InferChatMessages<typeof defaultChatOptions>

// One chat client per conversation; remount (via `key`) to switch threads.
export const useAIChat = (
  id: string,
  initialMessages: ChatMessages = [],
  model: ChatModel = DEFAULT_MODEL,
) => {
  return useChat({
    ...defaultChatOptions,
    id,
    initialMessages,
    body: { model },
  })
}
