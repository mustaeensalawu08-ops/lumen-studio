import { useEffect, useState } from 'react'
import { getClientId } from '@/lib/conversations'
import { IMAGE_PATH } from '@/lib/chat-options'

export function ChatImage({ path }: { path: string }) {
  const [url, setUrl] = useState('')
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let cancelled = false
    let objectUrl = ''
    setUrl('')
    setFailed(false)
    if (!IMAGE_PATH.test(path)) {
      setFailed(true)
      return
    }
    fetch(path, { headers: { 'x-client-id': getClientId() } })
      .then((r) => {
        if (!r.ok) throw new Error()
        return r.blob()
      })
      .then((blob) => {
        if (!cancelled) {
          objectUrl = URL.createObjectURL(blob)
          setUrl(objectUrl)
        }
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [path])
  return url ? (
    <img
      src={url}
      alt="Attached image"
      className="my-2 max-h-72 max-w-full rounded-xl object-contain"
    />
  ) : (
    <span className="block py-2 text-xs">
      {failed ? 'Image unavailable' : 'Loading image…'}
    </span>
  )
}
