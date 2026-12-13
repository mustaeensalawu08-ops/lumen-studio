import { createFileRoute } from '@tanstack/react-router'
import { and, eq, sql } from 'drizzle-orm'
import { z } from 'zod'

import { db } from '../../db/index.js'
import { conversations } from '../../db/schema.js'
import { getClientId, json } from '@/lib/server-utils'

const saveSchema = z.object({
  title: z.string().trim().min(1).max(120),
  messages: z.array(z.any()).max(500),
})

const ownedBy = (id: string, clientId: string) =>
  and(eq(conversations.id, id), eq(conversations.clientId, clientId))

export const Route = createFileRoute('/api/conversations/$id')({
  server: {
    handlers: {
      // Load one conversation with its messages
      GET: async ({ request, params }) => {
        const clientId = getClientId(request)
        if (!clientId) return json({ error: 'Missing client id' }, 400)

        const [row] = await db
          .select()
          .from(conversations)
          .where(ownedBy(params.id, clientId))
        if (!row) return json({ error: 'Not found' }, 404)

        return json({
          id: row.id,
          title: row.title,
          messages: row.messages,
          updatedAt: row.updatedAt,
        })
      },

      // Create or replace a conversation's title + messages
      PUT: async ({ request, params }) => {
        const clientId = getClientId(request)
        if (!clientId) return json({ error: 'Missing client id' }, 400)

        const parsed = saveSchema.safeParse(await request.json())
        if (!parsed.success) return json({ error: 'Invalid body' }, 400)
        const { title, messages } = parsed.data

        const [existing] = await db
          .select({ clientId: conversations.clientId })
          .from(conversations)
          .where(eq(conversations.id, params.id))
        if (existing && existing.clientId !== clientId) {
          return json({ error: 'Not found' }, 404)
        }

        const now = new Date()
        const [row] = await db
          .insert(conversations)
          .values({ id: params.id, clientId, title, messages, updatedAt: now })
          .onConflictDoUpdate({
            target: conversations.id,
            setWhere: eq(conversations.clientId, clientId),
            // Keep an existing title (e.g. "… (copy)") once it's been set
            set: {
              title: sql`CASE WHEN ${conversations.title} = 'New chat' THEN excluded.title ELSE ${conversations.title} END`,
              messages,
              updatedAt: now,
            },
          })
          .returning({
            id: conversations.id,
            title: conversations.title,
            updatedAt: conversations.updatedAt,
          })

        return json(row)
      },

      PATCH: async ({ request, params }) => {
        const clientId = getClientId(request)
        if (!clientId) return json({ error: 'Missing client id' }, 400)
        const parsed = z
          .object({ title: z.string().trim().min(1).max(120) })
          .safeParse(await request.json())
        if (!parsed.success) return json({ error: 'Invalid title' }, 400)
        const [row] = await db
          .update(conversations)
          .set({ title: parsed.data.title, updatedAt: new Date() })
          .where(ownedBy(params.id, clientId))
          .returning({
            id: conversations.id,
            title: conversations.title,
            updatedAt: conversations.updatedAt,
          })
        return row ? json(row) : json({ error: 'Not found' }, 404)
      },

      DELETE: async ({ request, params }) => {
        const clientId = getClientId(request)
        if (!clientId) return json({ error: 'Missing client id' }, 400)

        await db.delete(conversations).where(ownedBy(params.id, clientId))
        return new Response(null, { status: 204 })
      },
    },
  },
})
