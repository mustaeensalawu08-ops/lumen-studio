import { useState } from 'react'
import { Code2, Download, Play, RotateCcw } from 'lucide-react'
import { sandboxDocument } from '@/lib/artifacts'

export function ArtifactPreview({ source, number }: { source: string; number: number }) {
  const [tab, setTab] = useState<'preview' | 'code'>('preview')
  const [revision, setRevision] = useState(0)
  const download = () => {
    const url = URL.createObjectURL(new Blob([source], { type: 'text/html;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'index.html'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <section aria-label={`Generated project ${number}`} className="my-5 overflow-hidden rounded-2xl border border-line bg-paper shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-sand/60 p-2">
        <div className="flex gap-1">
          <button type="button" aria-pressed={tab === 'preview'} onClick={() => setTab('preview')} className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium ${tab === 'preview' ? 'bg-paper text-ember shadow-sm' : 'text-muted hover:text-ink'}`}>
            <Play size={14} /> Preview
          </button>
          <button type="button" aria-pressed={tab === 'code'} onClick={() => setTab('code')} className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium ${tab === 'code' ? 'bg-paper text-ember shadow-sm' : 'text-muted hover:text-ink'}`}>
            <Code2 size={14} /> Code
          </button>
        </div>
        <div className="flex gap-1">
          <button type="button" onClick={() => { setRevision((r) => r + 1); setTab('preview') }} className="flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs text-muted hover:bg-paper hover:text-ink">
            <RotateCcw size={14} /> Restart
          </button>
          <button type="button" onClick={download} className="flex items-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-xs text-paper hover:bg-ink/85">
            <Download size={14} /> Download
          </button>
        </div>
      </div>
      {tab === 'preview' ? (
        <iframe
          key={revision}
          title={`App or game preview ${number}`}
          srcDoc={sandboxDocument(source)}
          sandbox="allow-scripts"
          referrerPolicy="no-referrer"
          allow="camera 'none'; microphone 'none'; geolocation 'none'; clipboard-read 'none'; clipboard-write 'none'"
          className="block h-[480px] w-full bg-white sm:h-[560px]"
        />
      ) : (
        <pre className="max-h-[560px] overflow-auto p-4 font-mono text-xs leading-relaxed"><code>{source}</code></pre>
      )}
      <p className="border-t border-line px-3 py-2 text-[11px] text-muted">
        Browser preview · Click inside to use keyboard controls. Restart resets progress. Downloads run in your browser.
      </p>
    </section>
  )
}
