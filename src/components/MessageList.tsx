import { useEffect, useRef, useState } from 'react'
import { Check, Clock, Copy, Pencil, RotateCcw } from 'lucide-react'
import { Streamdown } from 'streamdown'

import { ChatImage } from './ChatImage'
import { LumenMark } from '@/components/LumenMark'
import { ArtifactPreview } from '@/components/ArtifactPreview'
import { extractHtmlArtifacts } from '@/lib/artifacts'
import type { ChatMessages } from '@/lib/ai-hook'

type Message = ChatMessages[number]

const TOOL_LABELS: Record<string, string> = {
  getCurrentDateTime: 'Checked the current date and time',
}

function textOf(message: Message) {
  return message.parts
    .map((p) => (p.type === 'text' ? p.content : ''))
    .join('\n\n')
    .trim()
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text).then(() => {
          setCopied(true)
          setTimeout(() => setCopied(false), 1500)
        })
      }}
      className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted transition hover:bg-ink/5 hover:text-ink"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
      {copied ? 'Copied' : 'Copy'}
    </button>
  )
}

function AssistantMessage({
  message,
  streaming,
  onRegenerate,
}: {
  message: Message
  streaming: boolean
  onRegenerate?: () => void
}) {
  const text = textOf(message)
  const artifacts = streaming ? [] : extractHtmlArtifacts(text)
  return (
    <div className="group flex gap-4">
      <div className="pt-0.5">
        <LumenMark size={26} />
      </div>
      <div className="min-w-0 flex-1">
        {message.parts.map((part, i) => {
          if (part.type === 'tool-call') {
            return (
              <div
                key={i}
                className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-line bg-sand px-3 py-1 text-xs text-muted"
              >
                <Clock className="h-3 w-3" />
                {TOOL_LABELS[part.name] ?? `Used ${part.name}`}
              </div>
            )
          }
          if (part.type === 'text' && part.content) {
            return (
              <div key={i} className="md">
                <Streamdown>{part.content}</Streamdown>
              </div>
            )
          }
          return null
        })}
        {artifacts.map((source, i) => (
          <ArtifactPreview
            key={`${message.id}-${i}`}
            source={source}
            number={i + 1}
          />
        ))}
        {text && !streaming && (
          <div className="mt-1 -ml-2 flex items-center gap-2">
            <CopyButton text={text} />
            {onRegenerate && (
              <button
                onClick={onRegenerate}
                className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted hover:bg-sand"
              >
                <RotateCcw size={13} />
                Regenerate
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function UserMessage({
  message,
  onEdit,
  disabled,
}: {
  message: Message
  onEdit: (id: string, text: string) => void
  disabled: boolean
}) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(textOf(message))
  return (
    <div className="flex flex-col items-end gap-1">
      <div className="max-w-[85%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-[0.95rem] leading-relaxed whitespace-pre-wrap text-paper">
        {message.parts.map((p, i) =>
          p.type === 'image' ? (
            <ChatImage key={i} path={p.source.value} />
          ) : null,
        )}
        {editing ? (
          <div className="min-w-52 space-y-3">
            <textarea
              aria-label="Edit message"
              className="block w-full rounded-lg bg-paper p-2 text-ink"
              rows={4}
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
            <p className="text-xs text-paper/70">
              Saving replaces all replies after this message.
            </p>
            <div className="flex gap-3 text-sm">
              <button
                disabled={!value.trim() || disabled}
                className="rounded-lg bg-ember px-3 py-1.5 disabled:opacity-40"
                onClick={() => {
                  onEdit(message.id, value.trim())
                  setEditing(false)
                }}
              >
                Save & send
              </button>
              <button
                onClick={() => {
                  setValue(textOf(message))
                  setEditing(false)
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          textOf(message)
        )}
      </div>
      {!editing && (
        <button
          disabled={disabled}
          onClick={() => setEditing(true)}
          className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted hover:bg-sand disabled:opacity-30"
        >
          <Pencil size={12} />
          Edit
        </button>
      )}
    </div>
  )
}

function Thinking() {
  return (
    <div className="flex gap-4">
      <LumenMark size={26} />
      <div
        className="flex items-center gap-1 pt-2"
        aria-label="Lumen Studio is thinking"
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-ember/70"
            style={{ animationDelay: `${i * 140}ms` }}
          />
        ))}
      </div>
    </div>
  )
}

export function MessageList({
  messages,
  isLoading,
  footer,
  onEdit,
  onRegenerate,
}: {
  messages: ChatMessages
  isLoading: boolean
  onEdit: (id: string, text: string) => void
  onRegenerate: () => void
  footer?: React.ReactNode
}) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const stickToBottom = useRef(true)

  useEffect(() => {
    const el = scrollRef.current
    if (el && stickToBottom.current) el.scrollTop = el.scrollHeight
  }, [messages, isLoading])

  const last = messages[messages.length - 1]
  const awaitingReply =
    isLoading && (!last || last.role === 'user' || !textOf(last))

  return (
    <div
      ref={scrollRef}
      onScroll={(e) => {
        const el = e.currentTarget
        stickToBottom.current =
          el.scrollHeight - el.scrollTop - el.clientHeight < 80
      }}
      className="min-h-0 flex-1 overflow-y-auto"
    >
      <div className="mx-auto w-full max-w-3xl space-y-8 px-4 pt-8 pb-10 sm:px-6">
        {messages.map((m) =>
          m.role === 'user' ? (
            <UserMessage
              key={m.id}
              message={m}
              onEdit={onEdit}
              disabled={isLoading}
            />
          ) : (
            <AssistantMessage
              key={m.id}
              message={m}
              streaming={isLoading && m === last}
              onRegenerate={!isLoading && m === last ? onRegenerate : undefined}
            />
          ),
        )}
        {awaitingReply && last?.role === 'user' && <Thinking />}
        {footer}
      </div>
    </div>
  )
}
