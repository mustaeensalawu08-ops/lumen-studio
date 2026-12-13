# AGENTS.md

Lumen is an AI chat assistant built with TanStack Start and deployed on Netlify.

## Architecture

- **UI**: one route (`src/routes/index.tsx`) with a sidebar of saved chats and a chat panel. The active conversation lives in the `?c=<id>` search param. A new chat gets a client-generated UUID that is saved on its first message.
- **Chat streaming**: `POST /api/chat` (`src/routes/api.chat.ts`) runs TanStack AI `chat()` with the Anthropic adapter (`claude-sonnet-4-6`) and streams the reply as SSE. A picker also offers Claude Haiku 4.5 and Opus 4.6, allowlisted in `src/lib/chat-options.ts`. The selected model arrives in the chat client’s `data.model` request field. Netlify AI Gateway injects `ANTHROPIC_API_KEY`/`ANTHROPIC_BASE_URL` at runtime. Only use models listed in the `netlify-ai-gateway` skill.
- **Persistence**: Netlify Database through Drizzle (`db/schema.ts`, `db/index.ts`). There is one `conversations` table, and the full `UIMessage[]` array is stored as `jsonb`. The client saves the whole thread when a turn starts and again when it ends (`ChatPanel.tsx`). Saves are chained so an older snapshot can never overwrite a newer one.
- **Ownership**: each request sends an `x-client-id` header, an anonymous UUID from localStorage (`src/lib/conversations.ts`). All queries are scoped by it. This is not authentication.

## Key files

| Path | Purpose |
|------|---------|
| `src/routes/index.tsx` | Page shell, conversation selection and loading, sidebar state |
| `src/routes/api.chat.ts` | Streaming AI endpoint, system prompt, model choice |
| `src/routes/api.conversations.index.ts` | `GET /api/conversations/`, lists the visitor's chats |
| `src/routes/api.conversations.$id.ts` | `GET` / `PUT` (upsert) / `DELETE` for one chat |
| `src/components/ChatPanel.tsx` | `useChat` wiring, welcome screen, autosave |
| `src/components/MessageList.tsx` | Message rendering (Streamdown Markdown, tool chips, copy) |
| `src/components/Composer.tsx` | Auto-growing input, Enter to send, stop button |
| `src/components/Sidebar.tsx` | Date-grouped history list and mobile drawer |
| `src/lib/assistant-tools.ts` | Server tools the model can call (`getCurrentDateTime`) |
| `db/schema.ts` | Drizzle schema. Migrations go in `netlify/database/migrations/` |

## Conventions

- TypeScript strict mode and the `@/` alias for `src/`. DB imports use relative `../../db/index.js` paths.
- Tailwind CSS 4. Theme tokens (`cream`, `sand`, `paper`, `ink`, `muted`, `line`, `ember`) and fonts (`font-display` = Instrument Serif, Geist for sans and mono) are defined in `src/styles.css` under `@theme`. Assistant Markdown is styled by the `.md` class there.
- Server routes are TanStack Start routes with `server.handlers`. Don't add Netlify Functions for the API.
- Schema changes: edit `db/schema.ts`, then run `npx drizzle-kit generate --name <verb_description>`. Never apply migrations manually.
- To add a tool, define it with `toolDefinition()` in `src/lib/assistant-tools.ts`, register it in `api.chat.ts`, and add a label in `TOOL_LABELS` in `MessageList.tsx`.

## Everyday chat features

- `ChatPanel.tsx` supports model selection, editing an earlier user message (replacing later replies), regeneration, and Markdown export.
- Sidebar search calls `GET /api/conversations/?q=...` and searches titles and text message parts. `PATCH /api/conversations/:id` renames a chat without replacing messages.
- Image uploads use `POST /api/images` and Netlify Blobs, with browser ownership inherited from `x-client-id`. `GET /api/images/:id` requires the same header. `ChatImage.tsx` fetches attachments with this header and renders an object URL.
- Saved messages contain private image paths, not binary data. The chat endpoint resolves these paths to base64 server-side for vision. Arbitrary remote image URLs are rejected. Limits: 3 MB per image, four per message, twenty per conversation; JPEG, PNG, GIF and WebP only.
- History ownership remains anonymous browser scoping, not account authentication. Image files remain stored when a chat is deleted, because duplicated chats can reference the same file.

## Possible next steps

- User accounts (Netlify Identity) to replace the anonymous client id
- Renaming chats, AI-generated titles, search across history
- File and image attachments, a model picker
