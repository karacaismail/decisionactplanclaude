import { describe, expect, it } from 'vitest'
import models from './models.json'

describe('yöntem kökeni sözleşmesi', () => {
  it('128 yöntemin her birinde izinli köken bilgileri vardır', () => {
    expect(models).toHaveLength(128)
    for (const model of models) {
      const origin = (model as unknown as { origin?: Record<string, unknown> }).origin
      expect(origin, `${model.g}: ${model.title}`).toBeDefined()
      if (!origin) continue
      for (const key of ['work', 'author', 'evidenceNote']) {
        expect(typeof origin[key], `${model.g}.${key}`).toBe('string')
        expect(String(origin[key]).trim().length, `${model.g}.${key}`).toBeGreaterThan(0)
      }
      expect(['akademik', 'standart', 'uygulayıcı']).toContain(origin.type)
      expect(['güçlü', 'orta', 'zayıf', 'belirsiz']).toContain(origin.evidence)
      expect(origin.year === 'belirsiz' || (Number.isInteger(origin.year) && Number(origin.year) > 0 && Number(origin.year) <= new Date().getFullYear())).toBe(true)
      expect(typeof origin.verified).toBe('boolean')
      expect(typeof origin.typeVerified).toBe('boolean')
      if (origin.verified) expect(origin.typeVerified).toBe(true)
      if (origin.work === 'belirsiz') expect(origin.typeVerified).toBe(false)
      expect(origin.referenceUrl === null || (typeof origin.referenceUrl === 'string' && /^https:\/\//.test(origin.referenceUrl))).toBe(true)
      if (origin.criticism === null) {
        expect(origin.evidenceNote, `${model.g}: olmayan eleştiri`).not.toContain('Eleştiri')
      } else {
        expect(typeof origin.criticism, `${model.g}.criticism`).toBe('string')
        expect(origin.criticism).not.toMatch(/[;—]/)
        expect(origin.criticism).not.toContain('doğrulanmadı')
        expect(String(origin.criticism).trim().split(/\s+/).length).toBeLessThanOrEqual(15)
      }
      expect(`${origin.criticism} ${origin.evidenceNote}`, `${model.g}: açıklanmayan söz`).not.toMatch(/GZFT|[Rr]apordaki|bu çalışmada/)
      if ([origin.work, origin.author, origin.year].includes('belirsiz')) expect(origin.verified).toBe(false)
      if (origin.verified) expect(origin.referenceUrl).toMatch(/^https:\/\//)
    }
  })

  it('raporun değerlendirmesini katalogdaki karşılıklarında korur', () => {
    const expected: Record<number, string> = {
      2: 'zayıf', 62: 'belirsiz', 63: 'belirsiz', 65: 'zayıf',
      66: 'belirsiz', 67: 'orta', 68: 'zayıf', 78: 'belirsiz',
      109: 'zayıf', 110: 'belirsiz', 119: 'zayıf', 126: 'belirsiz',
    }
    for (const [g, evidence] of Object.entries(expected)) {
      const model = models.find((m) => m.g === Number(g))!
      expect(model.origin.evidence, model.title).toBe(evidence)
      expect(model.origin.evidenceNote).toContain('“Güvenilir strateji yöntemleri” raporumuz')
    }
    // Kanıt satırı gizlenen kart, kanıt gücü yazıldığını söylemez.
    for (const { origin, title } of models) {
      if (origin.work === 'belirsiz' && origin.evidence === 'belirsiz') expect(origin.evidenceNote, title).not.toContain('yazdık')
    }
    for (const g of [66, 126]) {
      expect(models.find((m) => m.g === g)!.origin.evidenceNote).toContain('Araştırmaların sonuçları birbirini tutmuyor.')
    }
    for (const model of models.filter((m) => !(m.g in expected))) {
      expect(model.origin.evidence, model.title).toBe('belirsiz')
      expect(model.origin.evidenceNote).toContain('Kanıt gücünü henüz değerlendirmedik.')
    }
  })

  it('iş kitabını ve uygulama rehberini akademik araştırma ya da standart saymaz', () => {
    expect(models.find((m) => m.g === 65)!.origin.type).toBe('uygulayıcı')
    expect(models.find((m) => m.g === 67)!.origin.type).toBe('akademik')
    expect(models.find((m) => m.g === 84)!.origin.type).toBe('uygulayıcı')
  })
})
