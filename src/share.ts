import { blankRule, newId } from './model'
import type { Rule, TargetId } from './model'
import { restoreSections, serializeSections } from './sections'
import type { SectionState } from './sections'
import { hasScheduleData } from './schedule'

export interface ShareState {
  rules: Rule[]
  target: TargetId
  policyName: string
  nsxProject?: string
  nsxCategory?: string
  sections?: SectionState
  warnings?: string[]
}

const VERSION = '2'
const PREFIX = 's='

const toB64Url = (bytes: Uint8Array) => {
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

const fromB64Url = (text: string) => {
  const bin = atob(text.replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

const pipe = async (data: Uint8Array, stream: CompressionStream | DecompressionStream) => {
  const writer = stream.writable.getWriter()
  void writer.write(data as BufferSource)
  void writer.close()
  return new Uint8Array(await new Response(stream.readable).arrayBuffer())
}

// Only fields that differ from a blank rule are kept, which keeps links short.
const compact = (rule: Rule): Partial<Rule> => {
  const blank = blankRule() as unknown as Record<string, unknown>
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(rule)) {
    if (key !== 'id' && value !== blank[key]) out[key] = value
  }
  if (!rule.scheduleEnabled && hasScheduleData(rule)) out.scheduleEnabled = false
  return out as Partial<Rule>
}

export const encodeState = async (state: ShareState): Promise<string> => {
  const json = JSON.stringify({ t: state.target, n: state.policyName, j: state.nsxProject || undefined, c: state.nsxCategory || undefined, s: serializeSections(state.rules, state.sections), r: state.rules.map(compact) })
  const bytes = await pipe(new TextEncoder().encode(json), new CompressionStream('deflate-raw'))
  return `${PREFIX}${VERSION}.${toB64Url(bytes)}`
}

export const decodeState = async (fragment: string): Promise<ShareState | null> => {
  const clean = fragment.replace(/^#/, '')
  if (!clean.startsWith(PREFIX)) return null
  const [version, payload] = clean.slice(PREFIX.length).split('.')
  if ((version !== VERSION && version !== '1') || !payload) return null
  try {
    const bytes = await pipe(fromB64Url(payload), new DecompressionStream('deflate-raw'))
    const data = JSON.parse(new TextDecoder().decode(bytes)) as { t: TargetId; n: string; j?: string; c?: string; s?: unknown; r: Partial<Rule>[] }
    if (!data || !Array.isArray(data.r)) return null
    const rules = data.r.map((r) => ({ ...blankRule(), ...r, scheduleEnabled: r.scheduleEnabled ?? hasScheduleData(r), id: newId() }))
    return {
      target: data.t,
      policyName: data.n ?? 'generated',
      nsxProject: data.j ?? '',
      nsxCategory: data.c ?? '',
      rules,
      ...restoreSections(version === VERSION ? data.s ?? null : undefined, rules),
    }
  } catch {
    return null
  }
}

export const shareUrl = async (state: ShareState): Promise<string> =>
  `${location.origin}${location.pathname}#${await encodeState(state)}`
