import { toolDefinition } from '@tanstack/ai'
import { z } from 'zod'

// Lets the assistant answer "what day is it?"-style questions accurately.
export const getCurrentDateTimeDef = toolDefinition({
  name: 'getCurrentDateTime',
  description:
    'Get the current date and time. Optionally pass an IANA time zone such as "Europe/Paris".',
  inputSchema: z.object({
    timeZone: z
      .string()
      .optional()
      .describe('IANA time zone name, defaults to UTC'),
  }),
  outputSchema: z.object({
    iso: z.string(),
    formatted: z.string(),
    timeZone: z.string(),
  }),
})

export const getCurrentDateTime = getCurrentDateTimeDef.server(
  (args: unknown) => {
    const { timeZone } = z
      .object({ timeZone: z.string().optional() })
      .parse(args)
    const now = new Date()
    let zone = timeZone || 'UTC'
    let formatted: string
    try {
      formatted = now.toLocaleString('en-US', {
        timeZone: zone,
        dateStyle: 'full',
        timeStyle: 'long',
      })
    } catch {
      zone = 'UTC'
      formatted = now.toLocaleString('en-US', {
        timeZone: zone,
        dateStyle: 'full',
        timeStyle: 'long',
      })
    }
    return { iso: now.toISOString(), formatted, timeZone: zone }
  },
)
