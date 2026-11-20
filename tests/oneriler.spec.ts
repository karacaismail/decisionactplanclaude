import { expect, test, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { activate, ready } from './uyarlanir/audit'

/**
 * Kaynak haritası önerilerinin ekranları. Öneriler docs/kaynak-haritasi-yaklasim-analizi.md dosyasındadır.
 * Her ekran önce dar ekranda okunur olmalıdır. Yatay taşma olmaz. Yazı 14 pikselin altına inmez.
 * Yeni alanlar isteğe bağlıdır. Ekranlar karar vermez. Yalnız eksik bağı gösterir ve soru sorar.
 */

const STORAGE_KEY = 'decisionactplan-v1'
const KANIT = process.env.ONERILER_KANIT_DIR

const APPROVE = `
  const now = new Date().toISOString()
  plan.transitions = [{ id: 'gecis-deneme', outcome: 'hazir', suggested: 'hazir', reason: 'Dayanaklar incelendi.', decidedBy: 'Patron', decidedAt: now, reviewed: true, mandatoryMet: 9, mandatoryTotal: 9, supportingMet: 5, supportingTotal: 7, level: 3, revision: plan.revision }]
  const done = (values) => ({ values, status: 'tamam', updatedAt: now })
  plan.steps['S21'] = done({ diagnosis: 'Tek tek satış az büyüyor.', diagnosisWhy: 'Amazon ilanları eski.' })
  plan.steps['S22'] = done({ options: [{ _id: 'o1', name: 'Amazon ABD', source: 'hazirlik' }, { _id: 'o2', name: 'Toptan ihracat', source: 'yeni' }] })
  plan.steps['S23'] = done({ tests: [{ _id: 't1', option: 'Amazon ABD', mustBeTrue: 'Alıcı yeni ilana tıklar.', weakest: 'Fiyat yüksek kalır.', result: 'destek' }, { _id: 't2', option: 'Toptan ihracat', mustBeTrue: 'Alıcı büyük sipariş verir.', weakest: 'Ödeme gecikir.', result: 'karsi' }] })
  plan.steps['19'] = done({ chosenPath: 'Amazon ABD', choiceReason: 'En güçlü kanıt burada.', winningAim: 'Amazon ABD alıcısının ilk tercihi olmak.', playField: 'Amazon ABD mağazası.', givenUp: 'Yeni toptan alıcı' })
  plan.steps['S25'] = done({ moves: [
    { _id: 'm-amazon', move: 'Amazon ABD satışını büyüt', serves: 'Tek tek satışı artırır.', capability: 'İlan ve fotoğraf yönetimi', have: 'kurulacak', focus: 'guclendirir' },
    { _id: 'm-yeni', move: 'Kanada pazarını dene', capability: 'Yerel kargo', have: 'disaridan', focus: 'dener' },
  ] })
  plan.steps['20'] = done({ dossier1: 'Profil', dossier2: 'Problem', dossier3: 'Talep', dossier4: 'Yol', dossier5: 'Para', dossier6: 'Varsayım', dossier7: 'Risk', dossier8: 'Durdurma', dossier9: 'Teşhis', dossier11: 'İlk teslim', counterView: 'Alıcı fiyatı yüksek bulabilir.', qualityCheck: ['q1', 'q2', 'q3', 'q4', 'q5'], approvedBy: 'Patron' })
  plan.steps['U31'] = done({ objective: 'Amazon ABD satışını iki katına çıkarmak', keyResults: [{ _id: 'g1', kr: 'Aylık sipariş', baseline: '120', target: '240' }] })
  plan.steps['U32'] = done({ now: [{ _id: 'u-foto', action: 'Amazon ürün fotoğraflarını yenile', owner: 'Dijital ekip', dueDate: '2099-01-15', move: 'm-amazon' }, { _id: 'u-bagsiz', action: 'Kargo firmasıyla görüş', owner: 'Patron', dueDate: '2099-02-01' }] })
  plan.steps['U33'] = done({ resources: [{ _id: 'k-foto', item: 'Fotoğraf çekimi', budgetKurus: 500000, people: 'Dijital ekip, haftada 10 saat' }], resourceOwner: 'Patron' })`

async function openApprovedDemo(page: Page, touch: boolean) {
  await page.goto('/')
  await ready(page)
  await activate(page, page.getByRole('button', { name: 'Ayakkabı örneğini aç', exact: true }).first(), touch)
  await expect(page).toHaveURL(/#\/ozet$/)
  await ready(page)
  await page.evaluate(([key, body]) => {
    const raw = JSON.parse(localStorage.getItem(key) ?? '{}')
    new Function('plan', body)(raw.state.plans[raw.state.currentId])
    localStorage.setItem(key, JSON.stringify(raw))
  }, [STORAGE_KEY, APPROVE])
  await page.reload()
  await ready(page)
}

async function go(page: Page, path: string) {
  await page.goto(`/#${path}`)
  await ready(page)
}

async function readable(page: Page, label: string) {
  const r = await page.evaluate(() => {
    const wide = [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > window.innerWidth + 1).slice(0, 5).map((e) => e.tagName + '.' + (e as HTMLElement).className.toString().slice(0, 60))
    const small = [...document.querySelectorAll('main *')]
      .filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim()))
      .filter((e) => getComputedStyle(e).visibility !== 'hidden' && (e as HTMLElement).offsetParent !== null)
      .filter((e) => Number.parseFloat(getComputedStyle(e).fontSize) < 14)
      .map((e) => e.tagName + '.' + (e as HTMLElement).className)
      .slice(0, 5)
    return { sw: document.documentElement.scrollWidth, iw: window.innerWidth, wide, small }
  })
  expect(r.sw, `Sayfa yatay taşmamalı: ${label} ${r.wide.join(' | ')}`).toBeLessThanOrEqual(r.iw + 1)
  expect(r.small, `14 pikselin altında yazı olmamalı: ${label}`).toEqual([])
}

async function shot(page: Page, name: string, testInfo: { project: { name: string } }) {
  if (!KANIT) return
  mkdirSync(KANIT, { recursive: true })
  await page.screenshot({ path: join(KANIT, `${testInfo.project.name}-${name}.png`), fullPage: true })
}

test('strateji uygulama ekranı bağ denetimini, bağlı riskleri ve iki listeyi gösterir', async ({ page }, testInfo) => {
  const touch = testInfo.project.name !== 'chromium-1280'
  await openApprovedDemo(page, touch)
  await go(page, '/uygulama')

  const gaps = page.locator('.link-check-card')
  await expect(gaps.getByRole('heading', { name: 'Bağ denetimi' })).toBeVisible()
  await expect(gaps).toContainText('"Kanada pazarını dene" hamlesinin seçime bağı yazılmadı.')
  await expect(gaps).toContainText('Bu hamle seçime nasıl hizmet eder?')
  await expect(gaps).toContainText('"Kargo firmasıyla görüş" işi hiçbir ana hamleye bağlanmadı.')
  await expect(gaps).not.toContainText('"Amazon ürün fotoğraflarını yenile" işi')
  await expect(page.getByRole('heading', { name: 'Bağlı riskler' })).toBeVisible()

  const drift = page.locator('.drift-card')
  await expect(drift.getByRole('heading', { name: 'Planda yoktu ama ortaya çıktı.' })).toBeVisible()
  await expect(drift.getByRole('heading', { name: 'Planda vardı ama bıraktık.' })).toBeVisible()
  await readable(page, '/uygulama')
  await shot(page, 'uygulama', testInfo)

  /* Satır eklemek sürüm almaz ve kararları eskitmez. */
  const before = await page.evaluate((key) => {
    const raw = JSON.parse(localStorage.getItem(key) ?? '{}')
    const plan = raw.state.plans[raw.state.currentId]
    return { revision: plan.revision, stale: plan.decisions.filter((d: { stale?: boolean }) => d.stale).length }
  }, STORAGE_KEY)
  await activate(page, drift.locator('.drift-list').first().getByRole('button', { name: 'Satır ekle' }), touch)
  await drift.locator('.drift-list').first().getByRole('textbox').first().fill('Kanada\'dan kendiliğinden sipariş geldi')
  await expect.poll(() => page.evaluate((key) => {
    const raw = JSON.parse(localStorage.getItem(key) ?? '{}')
    return raw.state.plans[raw.state.currentId].planDrift?.unplanned?.[0]?.what ?? null
  }, STORAGE_KEY)).toBe('Kanada\'dan kendiliğinden sipariş geldi')
  const after = await page.evaluate((key) => {
    const raw = JSON.parse(localStorage.getItem(key) ?? '{}')
    const plan = raw.state.plans[raw.state.currentId]
    return { revision: plan.revision, stale: plan.decisions.filter((d: { stale?: boolean }) => d.stale).length }
  }, STORAGE_KEY)
  expect(after).toEqual(before)
})

test('Adım 02 sahip beklentisi kartı risk sorusunu yeniden sormaz', async ({ page }, testInfo) => {
  const touch = testInfo.project.name !== 'chromium-1280'
  await openApprovedDemo(page, touch)
  await go(page, '/karar/1/adim/02')
  const toggle = page.getByRole('button', { name: 'Sahip beklentisi bölümünü aç' })
  if (await toggle.count()) await activate(page, toggle, touch)
  await expect(page.getByText('Sahipler yıllık ne kadar kâr payı bekliyor?').first()).toBeVisible()
  await expect(page.getByText('Sahipler hangi riski kabul etmez?').first()).toBeVisible()
  await expect(page.getByText('Bu soru burada yeniden sorulmaz. Cevap iki yerde yazılır.')).toBeVisible()
  await readable(page, '/karar/1/adim/02')
  await shot(page, 'adim-02', testInfo)
})

test('kontrol kararı güven düzeyini ve yeniden bakış tarihini sorar', async ({ page }, testInfo) => {
  const touch = testInfo.project.name !== 'chromium-1280'
  await openApprovedDemo(page, touch)
  await go(page, '/karar/1/kapi')
  await expect(page.getByText('Bu karardan ne kadar eminsiniz?')).toBeVisible()
  await expect(page.locator('.ant-radio-button-wrapper', { hasText: 'Kısmen eminim' })).toBeVisible()
  await expect(page.getByText('Bu karara ne zaman yeniden bakılacak?')).toBeVisible()
  await readable(page, '/karar/1/kapi')
  await shot(page, 'kontrol', testInfo)
})

test('3.1 ve 3.2 bağ sorularını sorar, seçenekler önceki adımlardan gelir', async ({ page }, testInfo) => {
  const touch = testInfo.project.name !== 'chromium-1280'
  await openApprovedDemo(page, touch)
  await go(page, '/karar/6/adim/U31')
  await expect(page.getByText('Bu hedefi hangi riskler etkiler?').first()).toBeVisible()
  await readable(page, '/karar/6/adim/U31')
  await shot(page, 'u31', testInfo)
  await go(page, '/karar/6/adim/U32')
  await expect(page.getByText('Hangi ana hamleye hizmet ediyor?').first()).toBeVisible()
  await readable(page, '/karar/6/adim/U32')
  await shot(page, 'u32', testInfo)
  await go(page, '/karar/5/adim/17')
  await expect(page.getByText('Bu risk neyi etkiler?').first()).toBeVisible()
  await readable(page, '/karar/5/adim/17')
  await shot(page, 'adim-17', testInfo)
  await go(page, '/karar/9/adim/S25')
  await expect(page.getByText('1 hamle mevcut işi güçlendirir.')).toBeVisible()
  await expect(page.getByText('Oranı karar sahibi değerlendirir.')).toBeVisible()
  await readable(page, '/karar/9/adim/S25')
  await shot(page, 's25', testInfo)
})
