import { afterEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import models from '@/data/models.json'
import { ModelCard } from './ModelCard'
import { ModelChips } from './ModelChip'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

describe('yöntem kökeninin görünümü', () => {
  let root: Root | null = null
  let host: HTMLDivElement | null = null
  afterEach(() => {
    act(() => root?.unmount())
    root = null
    host?.remove()
    host = null
  })

  it('kart kaynak bilgisini ve kanıt gücünü ayrı gösterir', () => {
    const model = {
      ...models[0],
      origin: {
        work: 'Deneme eseri', author: 'Deneme yazarı', year: 2000,
        type: 'uygulayıcı' as const, evidence: 'zayıf' as const,
        criticism: 'Bu yöntem her durumda aynı sonucu vermez.',
        verified: true, typeVerified: true, referenceUrl: 'https://example.org/source',
      },
    }
    host = document.createElement('div')
    host.innerHTML = renderToStaticMarkup(<ModelCard model={model} steps={[]} linkSteps={false} />)
    expect(host.textContent).toContain('Bu yöntem nereden geliyor?')
    const section = host.querySelector('.model-origin')
    expect(section?.textContent).toContain('Deneme eseri')
    expect(section?.textContent).toContain('Deneme yazarı')
    expect(section?.textContent).toContain('2000')
    expect(section?.textContent).toContain('Uygulayıcı')
    expect(section?.textContent).toContain('Zayıf')
    expect(section?.textContent).toContain(model.origin.criticism)
    expect(section?.textContent).toContain('Kaynak bilgisi doğrulandı.')
    expect(section?.textContent).toContain('Bu doğrulama yöntemin etkisini kanıtlamaz.')
    expect(section?.textContent).toContain('Yıl, gösterilen esere aittir.')
    expect(section?.querySelector('a')?.textContent).toContain('yeni sekmede açılır')
    expect(section?.querySelector('a')?.getAttribute('aria-label')).toBe('Kaynak kaydını aç (yeni sekmede açılır): Deneme eseri')
    expect(host.querySelector('h2')?.textContent).toBe(model.title)
  })

  it('doğrulanmamış kaydı açıkça belirtir', () => {
    const model = {
      ...models[0],
      origin: {
        work: 'belirsiz', author: 'belirsiz', year: 'belirsiz' as const,
        type: 'uygulayıcı' as const, evidence: 'belirsiz' as const,
        criticism: null,
        verified: false, typeVerified: false, referenceUrl: null,
      },
    }
    host = document.createElement('div')
    host.innerHTML = renderToStaticMarkup(<ModelCard model={model} steps={[]} linkSteps={false} />)
    const heading = host.querySelector('.model-origin h3')
    expect(heading?.nextElementSibling?.textContent).toBe('Bu yöntemin kaynağını henüz bulamadık.')
    expect(host.querySelector('.model-origin dl')).toBeNull()
    expect(host.textContent).toContain('Ana eleştiriyi henüz bulamadık.')
    expect(host.textContent).not.toContain('Kaynak bilgisi doğrulanmadı.')
    for (const text of ['Belirsiz', 'Kaynak eser', 'Eserin yazarı', 'Yayın yılı', 'Kaynak türü', 'Kanıt gücü']) {
      expect(host.textContent, text).not.toContain(text)
    }
    expect(host.textContent).not.toContain('Kaynak bilgisi doğrulandı.')
    expect(host.textContent).not.toContain('Uygulayıcı')
  })

  it('kaynağı belirsiz kayıtta bilinen kanıt gücünü korur', () => {
    const swot = models.find((m) => m.g === 2) as unknown as Parameters<typeof ModelCard>[0]['model']
    host = document.createElement('div')
    host.innerHTML = renderToStaticMarkup(<ModelCard model={swot} steps={[]} linkSteps={false} />)
    const section = host.querySelector('.model-origin')
    expect(section?.textContent).toContain('Kanıt gücüZayıf')
    expect(section?.textContent).not.toContain('Belirsiz')
  })

  it('kaynağı doğrulanan kayıtta belirsiz kanıt gücünü gizlemez', () => {
    const karne = models.find((m) => m.g === 66) as unknown as Parameters<typeof ModelCard>[0]['model']
    host = document.createElement('div')
    host.innerHTML = renderToStaticMarkup(<ModelCard model={karne} steps={[]} linkSteps={false} />)
    expect(host.querySelector('.model-origin')?.textContent).toContain('Kanıt gücüBelirsiz')
  })

  it('yöntem düğmesinden açılan panelde de kökeni gösterir', async () => {
    host = document.createElement('div')
    document.body.append(host)
    root = createRoot(host)
    await act(async () => root!.render(<ModelChips indexes={[1]} />))
    await act(async () => host!.querySelector('button')!.click())
    const dialog = document.querySelector('[role="dialog"]')
    expect(dialog?.textContent).toContain('Bu yöntem nereden geliyor?')
    expect(dialog?.querySelector('.model-origin')).not.toBeNull()
    expect(dialog?.querySelector('h2')?.textContent).toBe(models[0].title)
    const card = document.createElement('div')
    const model = models[0] as unknown as Parameters<typeof ModelCard>[0]['model']
    card.innerHTML = renderToStaticMarkup(<ModelCard model={model} steps={[]} linkSteps={false} />)
    expect(dialog?.querySelector('.model-origin')?.textContent).toBe(card.querySelector('.model-origin')?.textContent)
  })
})
