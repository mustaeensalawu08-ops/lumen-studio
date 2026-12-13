import { useCallback, useEffect, useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Menu, SquarePen } from 'lucide-react'
import { z } from 'zod'

import { ChatPanel } from '@/components/ChatPanel'
import { LumenMark } from '@/components/LumenMark'
import { Sidebar } from '@/components/Sidebar'
import type { ChatMessages } from '@/lib/ai-hook'
import {
  deleteConversation,
  getConversation,
  listConversations,
  saveConversation,
  renameConversation,
} from '@/lib/conversations'
import type { ConversationSummary } from '@/lib/conversations'

type Thread = { id: string; messages: ChatMessages }

function copyTitle(title: string) {
  const suffix = ' (copy)'
  return `${title.slice(0, 120 - suffix.length)}${suffix}`
}

function Home() {
  const { c } = Route.useSearch()
  const navigate = useNavigate({ from: '/' })

  // A fresh id for the unsaved "new chat"; generated on the client only
  const [draftId, setDraftId] = useState<string | null>(null)
  const [thread, setThread] = useState<Thread | null>(null)
  const [conversations, setConversations] = useState<
    Array<ConversationSummary>
  >([])
  const [listLoading, setListLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [historyError, setHistoryError] = useState('')

  useEffect(() => {
    setDraftId(crypto.randomUUID())
  }, [])

  useEffect(() => {
    let cancelled = false
    setListLoading(true)
    const timer = setTimeout(() => {
      listConversations(search)
        .then((rows) => {
          if (!cancelled) {
            setConversations(rows)
            setHistoryError('')
          }
        })
        .catch(() => {
          if (!cancelled)
            setHistoryError(
              'Could not load chats. Try searching again or refresh.',
            )
        })
        .finally(() => {
          if (!cancelled) setListLoading(false)
        })
    }, 250)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [search])

  // Load the selected conversation (or start a blank one)
  useEffect(() => {
    if (!draftId) return
    const id = c ?? draftId
    if (thread?.id === id) return // already showing it, e.g. a draft that was just saved
    if (!c) {
      setThread({ id, messages: [] })
      return
    }
    let cancelled = false
    setThread(null)
    getConversation(id)
      .then((d) => !cancelled && setThread({ id, messages: d.messages }))
      .catch(() => !cancelled && setThread({ id, messages: [] }))
    return () => {
      cancelled = true
    }
  }, [c, draftId])

  const startNewChat = useCallback(() => {
    setDraftId(crypto.randomUUID())
    setSidebarOpen(false)
    navigate({ search: {} })
  }, [navigate])

  const onSaved = useCallback(
    (summary: ConversationSummary) => {
      setConversations((list) => [
        summary,
        ...list.filter((x) => x.id !== summary.id),
      ])
      if (!c) navigate({ search: { c: summary.id }, replace: true })
    },
    [c, navigate],
  )

  const onDuplicate = async (id: string) => {
    try {
      const source = await getConversation(id)
      const copy = await saveConversation(
        crypto.randomUUID(),
        copyTitle(source.title),
        source.messages,
      )
      setConversations((list) => [copy, ...list])
      setSidebarOpen(false)
      navigate({ search: { c: copy.id } })
    } catch (err) {
      console.error('Failed to duplicate conversation', err)
    }
  }

  const onRename = async (id: string, title: string) => {
    try {
      const summary = await renameConversation(id, title)
      setConversations((list) =>
        list.map((item) => (item.id === id ? summary : item)),
      )
      setHistoryError('')
    } catch (err) {
      setHistoryError('Could not rename this chat. Please try again.')
      throw err
    }
  }

  const onDelete = async (id: string) => {
    try {
      await deleteConversation(id)
      setConversations((list) => list.filter((x) => x.id !== id))
      setHistoryError('')
      if (id === thread?.id) startNewChat()
    } catch {
      setHistoryError('Could not delete this chat. Please try again.')
    }
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-cream text-ink">
      <Sidebar
        conversations={conversations}
        activeId={thread?.id ?? null}
        loading={listLoading}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNew={startNewChat}
        onSelect={(id) => {
          setSidebarOpen(false)
          navigate({ search: { c: id } })
        }}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
        onRename={onRename}
        search={search}
        onSearch={setSearch}
        error={historyError}
      />

      <main className="relative flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-line px-3 py-2.5 md:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-2 hover:bg-ink/5"
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <LumenMark size={20} />
            <span className="font-display text-xl">Lumen Studio</span>
          </div>
          <button
            onClick={startNewChat}
            className="rounded-lg p-2 hover:bg-ink/5"
            aria-label="New chat"
          >
            <SquarePen className="h-5 w-5" />
          </button>
        </header>

        {thread ? (
          <ChatPanel
            key={thread.id}
            id={thread.id}
            initialMessages={thread.messages}
            title={conversations.find((item) => item.id === thread.id)?.title}
            onSaved={onSaved}
          />
        ) : (
          <div className="flex flex-1 items-center justify-center">
            <div className="animate-pulse">
              <LumenMark size={36} />
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export const Route = createFileRoute('/')({
  validateSearch: z.object({ c: z.string().optional() }),
  component: Home,
})
