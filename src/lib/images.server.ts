import { getStore } from '@netlify/blobs'
import { IMAGE_PATH } from './chat-options'

export const imageStore = () =>
  getStore({ name: 'chat-images', consistency: 'strong' })
export const imageKey = (clientId: string, id: string) =>
  `${encodeURIComponent(clientId)}/${id}`
export async function readImage(clientId: string, path: string) {
  const match = IMAGE_PATH.exec(path)
  if (!match) return null
  return imageStore().getWithMetadata(imageKey(clientId, match[1]), {
    type: 'arrayBuffer',
  })
}
