import { describe, expect, it } from 'vitest'
import { checkSources, renderReport } from './check-sources.mjs'

const providers = {
  first: { source: 'vendor/provider', major: 1, version: '1.9' },
  second: { source: 'vendor/provider', major: 2, version: '2.0' },
}

function fixture(versions = ['1.9.9', '1.10.0', '1.20.0-rc.1', '2.0.1', '3.0.0']) {
  const calls = []
  const fetchImpl = async (url, options) => {
    calls.push({ url, options })
    if (url.startsWith('https://registry.terraform.io/')) {
      return Response.json({ versions: versions.map((version) => ({ version })) })
    }
    return Response.json({ tag_name: 'v2.3.0', draft: false, prerelease: false })
  }
  return { calls, fetchImpl }
}

describe('source release monitor', () => {
  it('selects stable versions numerically within each configured major and reuses registry requests', async () => {
    const { fetchImpl, calls } = fixture()
    const result = await checkSources(providers, { fetchImpl, token: 'test-token' })
    expect(result.errors).toEqual([])
    expect(result.results.map(({ latest, overall }) => [latest, overall])).toEqual([['1.10.0', '3.0.0'], ['2.0.1', '3.0.0']])
    expect(calls).toHaveLength(2)
    expect(calls[0].options.headers.Authorization).toBeUndefined()
    expect(calls[1].options.headers.Authorization).toBe('Bearer test-token')
    const report = renderReport(result)
    expect(report).toContain('~> 1.9 | 1.10.0 | 3.0.0')
    expect(report).toContain('**v2.3.0**')
    expect(report).toContain('not compatibility')
  })

  it('reports registry failures for every affected provider without hiding other sources', async () => {
    const fetchImpl = async (url) => url.includes('registry.terraform.io')
      ? new Response('', { status: 503 })
      : Response.json({ tag_name: 'v2.3.0', draft: false, prerelease: false })
    const result = await checkSources(providers, { fetchImpl })
    expect(result.errors).toEqual(['first: HTTP 503', 'second: HTTP 503'])
    expect(result.firewalld).toBe('v2.3.0')
  })

  it('rejects missing majors, malformed responses, prereleases and invalid configuration', async () => {
    const { fetchImpl } = fixture(['1.0.0', '2.1.0-rc.1'])
    const result = await checkSources({
      second: providers.second,
      invalid: { ...providers.first, source: '../unsafe' },
    }, { fetchImpl: async (url, options) => url.includes('api.github.com')
      ? Response.json({ tag_name: 'v2.4.0-rc.1', draft: false, prerelease: true })
      : fetchImpl(url, options) })
    expect(result.errors).toEqual([
      'second: no stable release in major 2',
      'invalid: invalid provider configuration',
      'firewalld: invalid latest stable release response',
    ])
    const malformed = await checkSources(providers, { fetchImpl: async (url) => url.includes('registry.terraform.io')
      ? Response.json({ versions: [null] })
      : Response.json({ tag_name: 'v2.3.0', draft: false, prerelease: false }) })
    expect(malformed.errors).toEqual(['first: invalid versions response', 'second: invalid versions response'])
  })
})
