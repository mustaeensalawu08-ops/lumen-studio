import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'

import { LumenMark } from '@/components/LumenMark'
import '../styles.css'

const siteName = 'Lumen Studio — your AI assistant'
const siteDescription =
  'Lumen Studio is a thoughtful AI chat assistant for questions, writing, planning and code.'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: siteName,
      },
      {
        name: 'description',
        content: siteDescription,
      },
      {
        property: 'og:title',
        content: siteName,
      },
      {
        property: 'og:description',
        content: siteDescription,
      },
      {
        property: 'og:type',
        content: 'website',
      },
      {
        name: 'twitter:card',
        content: 'summary_large_image',
      },
      {
        name: 'theme-color',
        content: '#0a0909',
      },
    ],
    links: [
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&family=Instrument+Serif:ital@0;1&display=swap',
      },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" style={{ colorScheme: 'dark' }}>
      <head>
        <HeadContent />
      </head>
      <body>
        <div className="splash" aria-hidden>
          <div className="splash-inner">
            <LumenMark size={72} />
            <div className="font-display text-5xl tracking-tight text-ink">
              Lumen <span className="text-ember italic">Studio</span>
            </div>
            <div className="text-xs font-medium tracking-[0.3em] text-muted uppercase">
              Made by Alpha
            </div>
          </div>
        </div>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
