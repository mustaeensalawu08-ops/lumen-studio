# Lumen

Lumen is an AI chat assistant for questions, writing, planning and code. Replies stream in as rich Markdown (headings, lists, tables and highlighted code), and every conversation is saved so you can pick it back up from the sidebar.

## Features

- Streaming replies from Anthropic Claude, served through Netlify AI Gateway, so no API key is needed
- Saved chat history in a sidebar grouped by Today, Yesterday, Previous 7 days and Older, with delete
- Shareable, refresh-safe chat URLs (`/?c=<conversation-id>`)
- A welcome screen with starter prompts, a stop button, retry on error, and copy-to-clipboard on replies
- A built-in tool that lets the assistant answer date and time questions correctly
- Responsive layout with a slide-out sidebar on mobile

## Tech stack

- [TanStack Start](https://tanstack.com/start) (React 19, file-based routing, server routes)
- [TanStack AI](https://tanstack.com/ai) with the Anthropic adapter
- Netlify AI Gateway for model access
- Netlify Database (managed Postgres) with Drizzle ORM for chat history
- Tailwind CSS 4 and Streamdown for Markdown rendering

## Running locally

```bash
pnpm install
netlify dev
```

`netlify dev` provides the AI Gateway credentials and a local database. Migrations in `netlify/database/migrations/` are applied automatically when you deploy.

## Notes

History is tied to an anonymous ID stored in each browser's localStorage. It is not tied to a user account, so clearing site data starts a fresh history. User accounts (for example Netlify Identity) would be the natural next step for syncing history across devices.
