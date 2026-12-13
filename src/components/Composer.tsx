import { useEffect, useRef, useState } from 'react'
import { ArrowUp, Square, Paperclip, X } from 'lucide-react'

import type { ImagePart } from '@tanstack/ai'
import { getClientId } from '@/lib/conversations'
import { IMAGE_TYPES, MAX_IMAGE_BYTES } from '@/lib/chat-options'
import { ChatImage } from './ChatImage'

type Props = {
  isLoading: boolean
  onSend: (text: string, images?: ImagePart[]) => void
  onStop: () => void
}

export function Composer({ isLoading, onSend, onStop }: Props) {
  const [value, setValue] = useState('')
  const [images, setImages] = useState<ImagePart[]>([])
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const upload = async (files: FileList | null) => {
    if (!files?.length) return
    setUploadError('')
    if (files.length + images.length > 4) {
      setUploadError('Attach up to four images per message.')
      return
    }
    if (
      Array.from(files).some(
        (f) => !IMAGE_TYPES.includes(f.type) || f.size > MAX_IMAGE_BYTES,
      )
    ) {
      setUploadError('Choose JPEG, PNG, WebP or GIF images under 3 MB each.')
      return
    }
    setUploading(true)
    try {
      for (const file of Array.from(files)) {
        const res = await fetch('/api/images', {
          method: 'POST',
          headers: { 'Content-Type': file.type, 'x-client-id': getClientId() },
          body: file,
        })
        if (!res.ok) throw new Error('Upload failed. Please try another image.')
        const image = (await res.json()) as ImagePart
        setImages((prev) => [...prev, image])
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }
  const ref = useRef<HTMLTextAreaElement>(null)

  // Grow with content up to a max height
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`
  }, [value])

  useEffect(() => {
    ref.current?.focus()
  }, [])

  const submit = () => {
    const text = value.trim()
    if ((!text && !images.length) || isLoading || uploading) return
    onSend(text || 'Describe this image.', images)
    setImages([])
    setValue('')
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      className="relative rounded-2xl border border-line bg-paper shadow-[0_8px_30px_-12px_rgba(28,26,23,0.18)] transition focus-within:border-ember/50 focus-within:shadow-[0_8px_30px_-10px_rgba(194,65,12,0.25)]"
    >
      <input
        ref={fileRef}
        type="file"
        accept={IMAGE_TYPES.join(',')}
        multiple
        className="sr-only"
        aria-label="Attach images"
        onChange={(e) => upload(e.target.files)}
        disabled={isLoading || uploading}
      />
      {images.length > 0 && (
        <div className="flex flex-wrap gap-3 px-4 pt-3">
          {images.map((image, i) => (
            <div key={image.source.value} className="relative w-24">
              <ChatImage path={image.source.value} />
              <button
                type="button"
                aria-label={`Remove image ${i + 1}`}
                onClick={() =>
                  setImages((prev) => prev.filter((_, j) => j !== i))
                }
                className="absolute top-0 right-0 rounded-full bg-paper p-1 text-ink"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
      {(uploadError || uploading) && (
        <p role="status" className="px-4 pt-3 text-xs text-ember">
          {uploading ? 'Uploading image…' : uploadError}
        </p>
      )}
      <textarea
        ref={ref}
        rows={1}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            submit()
          }
        }}
        placeholder="Ask anything, or attach an image…"
        className="block w-full resize-none bg-transparent px-4 pt-3.5 pb-12 text-[0.95rem] leading-relaxed placeholder:text-muted/80 focus:outline-none"
      />
      <div className="absolute right-2.5 bottom-2.5 left-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={isLoading || uploading || images.length >= 4}
          aria-label="Attach images"
          title="Attach images (4 per message, 20 per chat, 3 MB each)"
          className="mr-3 rounded-lg p-1.5 text-muted hover:bg-sand disabled:opacity-40"
        >
          <Paperclip size={18} />
        </button>
        <span className="hidden text-xs text-muted sm:inline">
          <kbd className="font-sans">Enter</kbd> to send ·{' '}
          <kbd className="font-sans">Shift + Enter</kbd> for a new line
        </span>
        {isLoading ? (
          <button
            type="button"
            onClick={onStop}
            className="ml-auto flex h-9 w-9 items-center justify-center rounded-full bg-ink text-paper transition hover:bg-ink/85"
            aria-label="Stop generating"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={(!value.trim() && !images.length) || uploading}
            className="ml-auto flex h-9 w-9 items-center justify-center rounded-full bg-ember text-white transition hover:bg-ember-deep disabled:bg-ink/10 disabled:text-ink/30"
            aria-label="Send message"
          >
            <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
          </button>
        )}
      </div>
    </form>
  )
}
