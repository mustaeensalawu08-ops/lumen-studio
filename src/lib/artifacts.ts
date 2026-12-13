/** Only complete HTML fences are runnable; partial streamed code stays Markdown. */
export function extractHtmlArtifacts(text: string): string[] {
  const documents: string[] = []
  const fences = /^(`{3,}|~{3,})([^\n]*)\n([\s\S]*?)^\1[ \t]*$/gm
  for (const match of text.matchAll(fences)) {
    if (!/^html(?:\s|$)/i.test(match[2].trim())) continue
    const source = match[3].trim()
    if (/^(?:<!doctype html>\s*)?<html[\s>]/i.test(source) && /<\/html>\s*$/i.test(source)) {
      documents.push(source)
    }
  }
  return documents
}

// Applied before generated markup. Later policies cannot relax this policy.
export function sandboxDocument(source: string): string {
  return `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src 'none'; frame-src 'none'; worker-src 'none'; form-action 'none'; base-uri 'none'">${source}`
}
