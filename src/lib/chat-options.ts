export const CHAT_MODELS = [
  { id: 'claude-sonnet-4-6', label: 'Claude Sonnet 4.6', detail: 'Balanced' },
  { id: 'claude-haiku-4-5', label: 'Claude Haiku 4.5', detail: 'Fast' },
  { id: 'claude-opus-4-6', label: 'Claude Opus 4.6', detail: 'Complex tasks' },
] as const
export type ChatModel = (typeof CHAT_MODELS)[number]['id']
export const DEFAULT_MODEL: ChatModel = 'claude-sonnet-4-6'
export const IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]
export const MAX_IMAGE_BYTES = 3 * 1024 * 1024
export const IMAGE_PATH = /^\/api\/images\/([0-9a-f-]{36})$/i
