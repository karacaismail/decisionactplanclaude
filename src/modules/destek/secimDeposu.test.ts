import { beforeEach, expect, it } from 'vitest'
import { createMemoryKvStore, getDefaultKvStore, setDefaultKvStore } from '@/platform/kv'
import { profilAlanKaydet, profilYukle } from './depo'
import lifecycle from './lifecycle'
import { secimKaydet, secimOku, secimYukle } from './secimDeposu'

beforeEach(() => setDefaultKvStore(createMemoryKvStore()))

it('bozuk ve eski kayıt güvenli başlangıca döner', () => {
  expect(secimOku(undefined)).toEqual({ adim: 1, ihtiyac: { giderIdleri: [], faydalar: [] }, secilenler: [] })
  expect(secimOku({ adim: 9, ihtiyac: { giderIdleri: ['kira', 'yok'], faydalar: ['hibe', 'yok'], proje: 'evet' }, secilenler: ['kgf', 'kgf', 42] })).toEqual({ adim: 1, ihtiyac: { giderIdleri: ['kira'], faydalar: ['hibe'] }, secilenler: ['kgf'] })
})

it('akış ve profil ayrı kalır, paralel alan yazmaları kaybolmaz', async () => {
  localStorage.setItem('decisionactplan-v1', 'plan değişmemeli')
  await Promise.all([
    secimKaydet('_plansiz', { adim: 3 }),
    secimKaydet('_plansiz', { ihtiyac: { giderIdleri: ['kira'], faydalar: ['hibe'] } }),
    secimKaydet('_plansiz', { secilenler: ['kgf'] }),
    profilAlanKaydet('_plansiz', 'calisan', 3),
  ])
  expect(await secimYukle('_plansiz')).toEqual({ adim: 3, ihtiyac: { giderIdleri: ['kira'], faydalar: ['hibe'] }, secilenler: ['kgf'] })
  expect(await profilYukle('_plansiz')).toEqual({ calisan: 3 })
  expect(localStorage.getItem('decisionactplan-v1')).toBe('plan değişmemeli')
})

it('plan kapsamı yedekte taşınır ve silmede yalnız o plan temizlenir', async () => {
  await secimKaydet('plan-1', { adim: 5, secilenler: ['kgf'] })
  await secimKaydet('_plansiz', { adim: 2 })
  const slice = await lifecycle.exportSlice!('plan-1')
  await lifecycle.importSlice!(slice, { 'plan-1': 'plan-2' })
  expect((await secimYukle('plan-2')).secilenler).toEqual(['kgf'])
  await lifecycle.onPlanDeleted!('plan-1')
  expect(await getDefaultKvStore().get('destek/plan-1/secim')).toBeUndefined()
  expect((await secimYukle('_plansiz')).adim).toBe(2)
})

it('başarısız yazmadan sonra sonraki yazma çalışır', async () => {
  const base = createMemoryKvStore()
  let ilk = true
  setDefaultKvStore({ ...base, set: async (k, v) => { if (ilk) { ilk = false; throw new Error('dolu') } await base.set(k, v) } })
  await expect(secimKaydet('plan-1', { adim: 2 })).rejects.toThrow('dolu')
  await secimKaydet('plan-1', { adim: 3 })
  expect((await secimYukle('plan-1')).adim).toBe(3)
})
