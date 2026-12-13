import { useEffect, useRef, useState } from 'react'
import { RotateCcw, Download } from 'lucide-react'

import { Composer } from '@/components/Composer'
import { LumenMark } from '@/components/LumenMark'
import { MessageList } from '@/components/MessageList'
import { useAIChat } from '@/lib/ai-hook'
import type { ChatMessages } from '@/lib/ai-hook'
import type { ImagePart } from '@tanstack/ai'
import { CHAT_MODELS, DEFAULT_MODEL } from '@/lib/chat-options'
import type { ChatModel } from '@/lib/chat-options'
import {
  exportConversation,
  saveConversation,
  titleFromMessages,
} from '@/lib/conversations'
import type { ConversationSummary } from '@/lib/conversations'

const SUGGESTIONS = [
  {
    title: 'Build an app',
    prompt:
      'Build a polished Pomodoro timer app with work and break sessions and start, pause, and reset controls.',
  },
  {
    title: 'Make a game',
    prompt:
      'Create a playable Snake game with scoring, restart, arrow-key controls, and touch controls.',
  },
  {
    title: 'Explain a concept',
    prompt:
      'Explain how neural networks learn, using a simple everyday example.',
  },
  {
    title: 'Make a plan',
    prompt:
      'Help me make a realistic weekly plan for learning a new skill alongside a busy schedule.',
  },
]

function greeting() {
  const h = new Date().getHours()
  if (h < 5) return 'Up late?'
  if (h < 12) return 'Good morning.'
  if (h < 18) return 'Good afternoon.'
  return 'Good evening.'
}

type Props = {
  id: string
  initialMessages: ChatMessages
  title?: string
  onSaved: (summary: ConversationSummary) => void
}

export function ChatPanel({ id, initialMessages, title, onSaved }: Props) {
  const [model, setModel] = useState<ChatModel>(DEFAULT_MODEL)
  const [saveError, setSaveError] = useState(false)
  const { messages, sendMessage, isLoading, stop, error, reload, setMessages } =
    useAIChat(id, initialMessages, model)

  // Persist when a turn starts (so it shows in the sidebar right away) and
  // when it ends. Saves are chained so an older snapshot never lands last.
  const wasLoading = useRef(isLoading)
  const saveChain = useRef<Promise<unknown>>(Promise.resolve())
  useEffect(() => {
    if (wasLoading.current !== isLoading && messages.length) {
      const snapshot = messages
      saveChain.current = saveChain.current
        .then(() => saveConversation(id, titleFromMessages(snapshot), snapshot))
        .then(onSaved)
        .then(() => setSaveError(false))
        .catch(() => setSaveError(true))
    }
    wasLoading.current = isLoading
  }, [isLoading, messages, id, onSaved])

  const send = (text: string, images: ImagePart[] = []) =>
    sendMessage(
      images.length
        ? {
            content: [{ type: 'text', content: text }, ...images],
          }
        : text,
    )
  const edit = (messageId: string, text: string) => {
    const index = messages.findIndex((m) => m.id === messageId)
    if (index < 0 || isLoading) return
    const original = messages[index]
    setMessages([
      ...messages.slice(0, index),
      {
        ...original,
        parts: [
          { type: 'text', content: text },
          ...original.parts.filter((p) => p.type === 'image'),
        ],
      },
    ])
    void reload()
  }
  const empty = messages.length === 0

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-6">
        <label className="flex items-center gap-2 text-sm text-muted">
          <span className="sr-only">AI model</span>
          <select
            aria-label="AI model"
            value={model}
            onChange={(e) => setModel(e.target.value as ChatModel)}
            disabled={isLoading}
            className="max-w-60 rounded-lg border border-line bg-paper px-3 py-2 text-sm font-medium text-ink focus:outline-ember"
          >
            {CHAT_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label} · {m.detail}
              </option>
            ))}
          </select>
        </label>
        <button
          disabled={empty}
          onClick={() =>
            exportConversation(title || titleFromMessages(messages), messages)
          }
          className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs text-muted hover:bg-sand disabled:opacity-30"
          aria-label="Export current chat as Markdown"
        >
          <Download size={15} />
          <span className="hidden sm:inline">Export chat</span>
        </button>
      </div>
      {saveError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 bg-ember/10 px-4 py-2 text-sm"
        >
          Chat could not be saved.
          <button
            className="underline"
            onClick={() => {
              saveChain.current = saveChain.current
                .then(() =>
                  saveConversation(id, titleFromMessages(messages), messages),
                )
                .then(onSaved)
                .then(() => setSaveError(false))
                .catch(() => setSaveError(true))
            }}
          >
            Retry saving
          </button>
        </div>
      )}
      {empty ? (
        <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-10">
          <div className="w-full max-w-2xl">
            <div className="rise mb-10 flex flex-col items-center text-center">
              <LumenMark size={52} />
              <h1 className="mt-6 font-display text-5xl leading-[1.05] tracking-tight sm:text-6xl">
                {greeting()}
                <br />
                <span className="text-ember italic">What’s on your mind?</span>
              </h1>
              <p className="mt-4 max-w-md text-muted">
                Ask a question, explore an image, or turn an idea into an app.
                Pick a model and make it your own.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={s.title}
                  onClick={() => sendMessage(s.prompt)}
                  className="rise group rounded-2xl border border-line bg-paper/70 p-4 text-left transition hover:-translate-y-0.5 hover:border-ember/40 hover:bg-paper hover:shadow-[0_10px_30px_-15px_rgba(194,65,12,0.35)]"
                  style={{ animationDelay: `${120 + i * 60}ms` }}
                >
                  <div className="text-xs font-semibold tracking-[0.08em] text-ember uppercase">
                    {s.title}
                  </div>
                  <div className="mt-1.5 text-sm leading-snug text-ink/80 group-hover:text-ink">
                    {s.prompt}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <MessageList
          messages={messages}
          isLoading={isLoading}
          onEdit={edit}
          onRegenerate={() => reload()}
          footer={
            error && !isLoading ? (
              <div className="flex items-center justify-between gap-4 rounded-xl border border-ember/30 bg-ember/5 px-4 py-3 text-sm">
                <span>Something went wrong while generating a reply.</span>
                <button
                  onClick={() => reload()}
                  className="flex shrink-0 items-center gap-1.5 rounded-lg bg-paper px-3 py-1.5 font-medium shadow-sm hover:bg-sand"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retry
                </button>
              </div>
            ) : null
          }
        />
      )}

      <div className="bg-gradient-to-t from-cream via-cream to-cream/0 px-4 pt-2 pb-4 sm:px-6">
        <div className="mx-auto w-full max-w-3xl">
          <Composer isLoading={isLoading} onSend={send} onStop={stop} />
          <p className="mt-2 text-center text-[0.7rem] text-muted">
            Lumen Studio can make mistakes. Double-check important information.
          </p>
        </div>
      </div>
    </div>
  )
}
