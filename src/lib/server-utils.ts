// Shared helpers for the conversation API routes.

export const CLIENT_ID_HEADER = 'x-client-id'

export function getClientId(request: Request): string | null {
  const id = request.headers.get(CLIENT_ID_HEADER)?.trim()
  return id && id.length <= 64 ? id : null
}

export function json(data: unknown, status = 200) {
  return Response.json(data, { status })
}
