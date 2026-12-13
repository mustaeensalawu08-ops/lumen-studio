import { createFileRoute } from '@tanstack/react-router'
import { and, desc, eq, sql } from 'drizzle-orm'

import { db } from '../../db/index.js'
import { conversations } from '../../db/schema.js'
import { getClientId, json } from '@/lib/server-utils'

// GET /api/conversations — list the visitor's chats, newest first
export const Route = createFileRoute('/api/conversations/')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const clientId = getClientId(request)
        if (!clientId) return json({ error: 'Missing client id' }, 400)

        const q =
          new URL(request.url).searchParams.get('q')?.trim().slice(0, 200) ?? ''
        const rows = await db
          .select({
            id: conversations.id,
            title: conversations.title,
            updatedAt: conversations.updatedAt,
          })
          .from(conversations)
          .where(
            and(
              eq(conversations.clientId, clientId),
              q
                ? sql`(strpos(lower(${conversations.title}), lower(${q})) > 0 OR EXISTS (SELECT 1 FROM jsonb_array_elements(${conversations.messages}) AS m, jsonb_array_elements(m->'parts') AS p WHERE p->>'type' = 'text' AND strpos(lower(p->>'content'), lower(${q})) > 0))`
                : undefined,
            ),
          )
          .orderBy(desc(conversations.updatedAt))
          .limit(100)

        return json(rows)
      },
    },
  },
})
