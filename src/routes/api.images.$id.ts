import { createFileRoute } from '@tanstack/react-router'
import { getClientId } from '@/lib/server-utils'
import { readImage } from '@/lib/images.server'
export const Route = createFileRoute('/api/images/$id')({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const clientId = getClientId(request)
        if (!clientId) return new Response('Missing client id', { status: 400 })
        const image = await readImage(clientId, `/api/images/${params.id}`)
        if (!image) return new Response('Not found', { status: 404 })
        return new Response(image.data, {
          headers: {
            'Content-Type': String(image.metadata.contentType),
            'Cache-Control': 'private, no-store',
            'X-Content-Type-Options': 'nosniff',
          },
        })
      },
    },
  },
})
