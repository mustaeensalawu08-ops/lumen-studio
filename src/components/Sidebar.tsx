import { useState } from 'react'
import {
  Copy,
  MessageSquare,
  Plus,
  Trash2,
  X,
  Pencil,
  Search,
} from 'lucide-react'

import { LumenMark } from '@/components/LumenMark'
import type { ConversationSummary } from '@/lib/conversations'

type Props = {
  conversations: Array<ConversationSummary>
  activeId: string | null
  loading: boolean
  open: boolean
  onClose: () => void
  onNew: () => void
  onSelect: (id: string) => void
  onDuplicate: (id: string) => void
  onDelete: (id: string) => void
  onRename: (id: string, title: string) => Promise<void>
  search: string
  onSearch: (value: string) => void
  error: string
}

function groupLabel(date: Date) {
  const days = Math.floor((Date.now() - date.getTime()) / 86_400_000)
  if (days < 1) return 'Today'
  if (days < 2) return 'Yesterday'
  if (days < 7) return 'Previous 7 days'
  return 'Older'
}

export function Sidebar({
  conversations,
  activeId,
  loading,
  open,
  onClose,
  onNew,
  onSelect,
  onDuplicate,
  onDelete,
  onRename,
  search,
  onSearch,
  error,
}: Props) {
  const [renaming, setRenaming] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [saving, setSaving] = useState(false)
  const groups = new Map<string, Array<ConversationSummary>>()
  for (const c of conversations) {
    const label = groupLabel(new Date(c.updatedAt))
    groups.set(label, [...(groups.get(label) ?? []), c])
  }

  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-black/60 backdrop-blur-[2px] transition-opacity md:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-line bg-sand transition-transform md:static md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-4">
          <div className="flex items-center gap-2.5">
            <LumenMark size={26} />
            <span className="font-display text-[1.6rem] leading-none tracking-tight">
              Lumen Studio
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 text-muted hover:bg-ink/5 md:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-3">
          <button
            onClick={onNew}
            className="group flex w-full items-center gap-2 rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm font-medium shadow-sm transition hover:border-ember/40 hover:shadow"
          >
            <Plus className="h-4 w-4 text-ember transition group-hover:rotate-90" />
            New chat
          </button>
        </div>

        <label className="mx-3 mt-3 flex items-center gap-2 rounded-xl border border-line bg-paper/60 px-3 py-2 text-muted">
          <Search size={15} />
          <input
            type="search"
            aria-label="Search chat titles and messages"
            placeholder="Search chats…"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none"
          />
        </label>
        {error && (
          <p role="alert" className="px-5 pt-3 text-xs text-ember">
            {error}
          </p>
        )}
        <nav
          aria-label="Chat history"
          className="mt-4 flex-1 overflow-y-auto px-3 pb-4"
        >
          {loading && (
            <div className="space-y-2 px-2 pt-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-8 animate-pulse rounded-lg bg-ink/5"
                  style={{ width: `${85 - i * 15}%` }}
                />
              ))}
            </div>
          )}

          {!loading && conversations.length === 0 && (
            <p className="px-3 pt-2 text-sm leading-relaxed text-muted">
              {search
                ? 'No matching chats.'
                : 'Your conversations will appear here.'}
            </p>
          )}

          {[...groups.entries()].map(([label, items]) => (
            <div key={label} className="mb-4">
              <h3 className="px-3 pb-1.5 text-[0.7rem] font-semibold tracking-[0.08em] text-muted uppercase">
                {label}
              </h3>
              <ul className="space-y-0.5">
                {items.map((c) => (
                  <li key={c.id} className="group relative">
                    {renaming === c.id ? (
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault()
                          if (!title.trim() || saving) return
                          setSaving(true)
                          try {
                            await onRename(c.id, title.trim())
                            setRenaming(null)
                          } catch {
                            /* Parent displays the error. */
                          } finally {
                            setSaving(false)
                          }
                        }}
                        className="space-y-2 rounded-lg bg-paper p-2"
                      >
                        <input
                          autoFocus
                          aria-label="Chat title"
                          maxLength={120}
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Escape') setRenaming(null)
                          }}
                          className="w-full rounded border border-line bg-cream p-2 text-sm"
                        />
                        <div className="flex gap-3 text-xs">
                          <button
                            disabled={saving || !title.trim()}
                            className="rounded bg-ember px-2 py-1 text-white"
                          >
                            {saving ? 'Saving…' : 'Save'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setRenaming(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <button
                          onClick={() => onSelect(c.id)}
                          className={`flex w-full items-center gap-2.5 rounded-lg py-2 pr-24 pl-3 text-left text-sm transition ${
                            c.id === activeId
                              ? 'bg-ink/[0.07] font-medium text-ink'
                              : 'text-ink/75 hover:bg-ink/[0.04] hover:text-ink'
                          }`}
                        >
                          <MessageSquare className="h-3.5 w-3.5 shrink-0 opacity-50" />
                          <span className="truncate">{c.title}</span>
                        </button>
                        <div className="absolute top-1/2 right-1.5 flex -translate-y-1/2 transition">
                          <button
                            onClick={() => {
                              setRenaming(c.id)
                              setTitle(c.title)
                            }}
                            aria-label={`Rename "${c.title}"`}
                            title="Rename"
                            className="rounded-md p-1.5 text-muted hover:bg-ink/[0.06] hover:text-ink"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => onDuplicate(c.id)}
                            className="rounded-md p-1.5 text-muted hover:bg-ink/[0.06] hover:text-ink"
                            aria-label={`Duplicate "${c.title}"`}
                            title="Duplicate"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => onDelete(c.id)}
                            className="rounded-md p-1.5 text-muted hover:bg-ember/10 hover:text-ember"
                            aria-label={`Delete "${c.title}"`}
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-line px-5 py-4 text-xs leading-relaxed text-muted">
          History is linked to this browser. No account required.
        </div>
      </aside>
    </>
  )
}
