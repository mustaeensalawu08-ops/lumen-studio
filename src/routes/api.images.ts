import { createFileRoute } from '@tanstack/react-router'
import { getClientId } from '@/lib/server-utils'
import { IMAGE_TYPES, MAX_IMAGE_BYTES } from '@/lib/chat-options'
import { imageStore, imageKey } from '@/lib/images.server'

export const Route = createFileRoute('/api/images')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const clientId = getClientId(request)
        if (!clientId)
          return Response.json({ error: 'Missing client id' }, { status: 400 })
        const type = request.headers.get('content-type') ?? ''
        if (!IMAGE_TYPES.includes(type))
          return Response.json(
            { error: 'Use JPEG, PNG, WebP or GIF.' },
            { status: 415 },
          )
        // Read incrementally so oversized uploads cannot allocate an unbounded buffer.
        const reader = request.body?.getReader()
        if (!reader) return new Response('Empty image', { status: 400 })
        const chunks: Uint8Array[] = []
        let size = 0
        for (;;) {
          const { done, value } = await reader.read()
          if (done) break
          size += value.length
          if (size > MAX_IMAGE_BYTES) {
            await reader.cancel()
            return new Response('Image must be under 3 MB', { status: 413 })
          }
          chunks.push(value)
        }
        if (!size) return new Response('Empty image', { status: 400 })
        const data = Buffer.concat(chunks)
        const detected =
          data[0] === 0xff && data[1] === 0xd8
            ? 'image/jpeg'
            : data
                  .subarray(0, 8)
                  .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
              ? 'image/png'
              : ['GIF87a', 'GIF89a'].includes(data.subarray(0, 6).toString())
                ? 'image/gif'
                : data.subarray(0, 4).toString() === 'RIFF' &&
                    data.subarray(8, 12).toString() === 'WEBP'
                  ? 'image/webp'
                  : null
        if (detected !== type)
          return new Response('Invalid image file', { status: 415 })
        const id = crypto.randomUUID()
        await imageStore().set(
          imageKey(clientId, id),
          data.buffer.slice(
            data.byteOffset,
            data.byteOffset + data.byteLength,
          ) as ArrayBuffer,
          { metadata: { contentType: type } },
        )
        return Response.json({
          type: 'image',
          source: { type: 'url', value: `/api/images/${id}`, mimeType: type },
        })
      },
    },
  },
})
