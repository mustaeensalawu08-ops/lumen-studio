// Browser-side helpers for persisting chats via /api/conversations.
import type { ChatMessages } from '@/lib/ai-hook'

export type ConversationSummary = {
  id: string
  title: string
  updatedAt: string
}

export type ConversationDetail = ConversationSummary & {
  messages: ChatMessages
}

const CLIENT_ID_KEY = 'lumen:client-id'

// Anonymous per-browser id that scopes a visitor's chat history.
export function getClientId(): string {
  let id = localStorage.getItem(CLIENT_ID_KEY)
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(CLIENT_ID_KEY, id)
  }
  return id
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'x-client-id': getClientId(),
      ...init.headers,
    },
  })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (res.status === 204 ? undefined : await res.json()) as T
}

export const listConversations = (q = '') =>
  request<Array<ConversationSummary>>(
    `/api/conversations/?q=${encodeURIComponent(q)}`,
  )

export const getConversation = (id: string) =>
  request<ConversationDetail>(`/api/conversations/${id}`)

export const saveConversation = (
  id: string,
  title: string,
  messages: ChatMessages,
) =>
  request<ConversationSummary>(`/api/conversations/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ title, messages }),
  })

export const deleteConversation = (id: string) =>
  request<void>(`/api/conversations/${id}`, { method: 'DELETE' })

// Derive a sidebar title from the first thing the user said.
export function titleFromMessages(messages: ChatMessages): string {
  const first = messages.find((m) => m.role === 'user')
  const text =
    first?.parts
      .map((p) => (p.type === 'text' ? p.content : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim() ?? ''
  if (!text) return 'New chat'
  return text.length > 60 ? `${text.slice(0, 57).trimEnd()}…` : text
}

export const renameConversation = (id: string, title: string) =>
  request<ConversationSummary>(`/api/conversations/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ title }),
  })

export function exportConversation(title: string, messages: ChatMessages) {
  const text =
    `# ${title}\n\n` +
    messages
      .map(
        (m) =>
          `## ${m.role === 'user' ? 'You' : 'Lumen Studio'}\n\n` +
          m.parts
            .map((p) =>
              p.type === 'text'
                ? p.content
                : p.type === 'image'
                  ? '[Attached image]'
                  : '',
            )
            .filter(Boolean)
            .join('\n\n'),
      )
      .join('\n\n')
  const url = URL.createObjectURL(
    new Blob([text], { type: 'text/markdown;charset=utf-8' }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = `${title.replace(/[^a-z0-9 -]/gi, '').slice(0, 60) || 'conversation'}.md`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
