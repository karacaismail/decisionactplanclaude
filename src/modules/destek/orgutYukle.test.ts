/** Örgüt dosyası ayrı bir JSON isteğiyle iner. Dosya bir kez iner. Hata olursa sonraki istek yeniden dener. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ORGUTLER from './data/orgutler.json'

const yanit = (govde: unknown, ok = true, status = 200) => ({ ok, status, json: async () => govde })

describe('örgüt dosyasının yüklenmesi', () => {
  beforeEach(() => {
    vi.resetModules()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('dosyayı bir kez indirir', async () => {
    const fetchSahte = vi.fn(async () => yanit(ORGUTLER))
    vi.stubGlobal('fetch', fetchSahte)
    const { orgutYukle } = await import('./orgutYukle')
    const [a, b] = await Promise.all([orgutYukle(), orgutYukle()])
    expect(a).toBe(b)
    expect(a.kayitlar).toHaveLength(19)
    await orgutYukle()
    expect(fetchSahte).toHaveBeenCalledTimes(1)
    expect(String((fetchSahte.mock.calls[0] as unknown[])[0])).toMatch(/orgutler[^/]*\.json/)
  })

  it('indirme hata verirse sonraki istek yeniden dener', async () => {
    const fetchSahte = vi.fn().mockResolvedValueOnce(yanit(null, false, 503)).mockResolvedValueOnce(yanit(ORGUTLER))
    vi.stubGlobal('fetch', fetchSahte)
    const { orgutYukle } = await import('./orgutYukle')
    await expect(orgutYukle()).rejects.toThrow('Örgüt dosyası indirilemedi. Durum: 503.')
    await expect(orgutYukle()).resolves.toMatchObject({ asOf: '2026-11-21' })
    expect(fetchSahte).toHaveBeenCalledTimes(2)
  })

  it('bozuk dosyayı reddeder', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => yanit({ kayitlar: 'yok' })))
    const { orgutYukle } = await import('./orgutYukle')
    await expect(orgutYukle()).rejects.toThrow('Örgüt dosyası bozuk.')
  })
})
