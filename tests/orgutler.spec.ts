import { expect, test, type Page } from '@playwright/test'
import { auditFocus, type Audit } from './uyarlanir/focus-audit'
import { installProbe, ready } from './uyarlanir/audit'

/*
 * Meslek örgütleri ve birlikler ekranı. Bugün 21 Kasım 2026 Cumartesi günü olarak sabitlenir.
 * 19 kuruluşun bilgisi bu gün resmî kaynaklardan okundu. Ekran plan istemez.
 */

const BUGUN = new Date('2026-11-21T10:00:00')
const SON_KONTROL = 'Son kontrol: 21 Kasım 2026 Cumartesi'
const orgutIstegi = (r: { url: () => string; resourceType: () => string }) => r.resourceType() === 'fetch' && /\/orgutler[^/]*\.json(?:$|\?)/.test(r.url())

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(BUGUN)
})

async function tasmaYok(page: Page, label: string) {
  const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }))
  expect(r.sw, `Sayfa yatay taşmamalı: ${label}`).toBeLessThanOrEqual(r.iw + 1)
}

/** Ana alandaki görünür düğme, bağlantı ve seçim kutuları en az 44 piksel olmalı. */
async function dokunmaAlani(page: Page, label: string) {
  const kucuk = await page.locator('main').evaluate((main) => {
    const sel = 'a[href], button, .ant-select, summary'
    return [...main.querySelectorAll(sel)].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map((e) => {
      const b = e.getBoundingClientRect()
      return { text: (e.textContent ?? '').trim().slice(0, 40), w: Math.round(b.width), h: Math.round(b.height) }
    }).filter((b) => b.w < 44 || b.h < 44)
  })
  expect(kucuk, `44 pikselden küçük hedef: ${label}`).toEqual([])
}

/** Ana alandaki görünür metin en az 14 piksel olmalı. */
async function yaziBoyutu(page: Page, label: string) {
  const kucuk = await page.locator('main').evaluate((main) => {
    const out: string[] = []
    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT)
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement
      if (!el || !n.textContent?.trim() || !el.getClientRects().length) continue
      const size = parseFloat(getComputedStyle(el).fontSize)
      if (size < 14) out.push(`${size}px: ${n.textContent.trim().slice(0, 30)}`)
    }
    return out
  })
  expect(kucuk, `14 pikselden küçük yazı: ${label}`).toEqual([])
}

/**
 * Başlık ve bağlantılardaki her kelime tek satırda durur. Kelime ortasından bölünmez.
 * Kısa çizgi doğal satır sonu yeridir. Örneğin "E-TURQUALITY®" adı çizgiden sonra alt satıra geçebilir.
 * Bu yüzden çizginin iki yanındaki parçalar ayrı ayrı denetlenir.
 */
async function kelimeBolunmez(page: Page) {
  const bolunen = await page.locator('main').evaluate((main) => {
    const out: string[] = []
    for (const h of main.querySelectorAll('h2, h3, .dt-orgut-baglanti, .dt-orgut-dis')) {
      const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT)
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const metin = n.textContent ?? ''
        for (const m of metin.matchAll(/[^\s-]+/g)) {
          const r = document.createRange()
          r.setStart(n, m.index)
          r.setEnd(n, m.index + m[0].length)
          const satirlar = new Set([...r.getClientRects()].filter((b) => b.width > 0).map((b) => Math.round(b.top)))
          if (satirlar.size > 1) out.push(m[0])
        }
      }
    }
    return out
  })
  expect(bolunen, 'Kelime ortasından bölünen yazı').toEqual([])
}

async function denetle(page: Page, label: string) {
  await tasmaYok(page, label)
  await dokunmaAlani(page, label)
  await yaziBoyutu(page, label)
  await kelimeBolunmez(page)
}

async function secimYap(page: Page, id: string, metin: string) {
  await page.getByRole('main').locator('.ant-select').filter({ has: page.locator(`#${id}`) }).click()
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: new RegExp(`^${metin}$`) }).click()
  await expect(page.locator('.ant-select-dropdown:visible')).toHaveCount(0)
}

test('örgüt dosyası ilk açılışta inmez, ekran açılınca bir kez iner', async ({ page }) => {
  const istekler: string[] = []
  let orgut = 0
  page.on('request', (r) => {
    istekler.push(r.url())
    if (orgutIstegi(r)) orgut += 1
  })
  await page.goto('/')
  await ready(page)
  expect(istekler.filter((u) => /orgutler[^/]*\.json|DtOrgutlerScreen|orgutVerisi|orgutYukle/.test(u)), 'örgüt verisi ilk açılışta inmemeli').toEqual([])
  expect(orgut).toBe(0)

  // Menü bağlantısı ekranı plan olmadan açar.
  await page.goto('/#/destek/orgutler')
  await ready(page)
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Meslek örgütleri ve birlikler')
  await expect(main.getByRole('status')).toHaveText('19 kuruluştan 19 tanesi görünüyor.')
  expect(orgut).toBe(1)
  expect(istekler.filter((u) => !u.startsWith('http://127.0.0.1:') && !u.startsWith('data:'))).toEqual([])

  // Program ekranına geçmek dosyayı yeniden indirmez. Geri dönmek de indirmez.
  await main.getByRole('link', { name: 'Kredi Garanti Fonu kefaleti' }).first().click()
  await ready(page)
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Kredi Garanti Fonu kefaleti')
  await page.goBack()
  await ready(page)
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Meslek örgütleri ve birlikler')
  expect(orgut).toBe(1)
})

test('her kuruluş türü ayrı görünür ve kart bütün bölümleri taşır', async ({ page }) => {
  await page.goto('/#/destek/orgutler')
  await ready(page)
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { level: 2 })).toHaveText([
    'Kuruluşları süzün', 'Birlikler ve üst kuruluşlar', 'Odalar', 'Borsalar', 'Organize sanayi bölgeleri',
    'Kooperatifler ve kooperatif birlikleri', 'Dernekler', 'Federasyonlar',
  ])
  await expect(main.locator('.dt-orgut-karti')).toHaveCount(19)
  await expect(main.getByText(SON_KONTROL)).toHaveCount(19)
  await expect(main.locator('select')).toHaveCount(0)

  const oda = main.locator('.dt-orgut-karti', { has: page.getByRole('heading', { name: 'Ticaret odası, sanayi odası, ticaret ve sanayi odası' }) })
  await expect(oda.locator('.dt-etiket')).toContainText(['Oda', 'Kapsam: İl'])
  await expect(oda.getByRole('heading', { level: 4 })).toHaveText(['Kimler üye olur?', 'İşletme neler alabilir?', 'Danışman ne yapar?', 'Bağlı destek programları'])
  await expect(oda.getByText('Üyelik zorunlu.', { exact: true })).toBeVisible()
  await expect(oda.locator('.dt-orgut-adimlar > li')).toHaveCount(5)
  await expect(oda.getByRole('link', { name: /^Resmî kaynağı açın/ })).toHaveAttribute('href', /^https:/)

  // Kaynağı bulunamayan bilgi "Bilinmiyor." yazar ve resmî sayfaya yönlendirir.
  const tobb = main.locator('.dt-orgut-karti', { has: page.getByRole('heading', { name: 'Türkiye Odalar ve Borsalar Birliği (TOBB)' }) })
  await expect(tobb.getByText('Üyelik zorunlu mu? Bilinmiyor.')).toBeVisible()
  await expect(tobb.getByRole('link', { name: 'Üyelik zorunluluğu için resmî sayfaya bakın Yeni sekmede açılır.' })).toHaveAttribute('href', /^https:\/\/www\.mevzuat\.gov\.tr\//)

  // Dernek üyeliği isteğe bağlıdır.
  const dernek = main.locator('.dt-orgut-karti', { has: page.getByRole('heading', { name: 'TÜBİSAD Bilişim Sanayicileri Derneği' }) })
  await expect(dernek.getByText('Üyelik isteğe bağlı.', { exact: true })).toBeVisible()

  // Katalogda olmayan program bağlantı vermez. Katalogdaki program kendi kartına bağlanır.
  const ihracatci = main.locator('.dt-orgut-karti', { has: page.getByRole('heading', { name: 'İhracatçı birlikleri' }) })
  await expect(ihracatci.getByText('5973 sayılı İhracat Destekleri Kararı. Bu program katalogda henüz yok.').first()).toBeVisible()
  await expect(ihracatci.getByRole('link', { name: 'Hizmet Sektörleri Atılım Programı (10962 sayılı Karar)' }).first()).toHaveAttribute('href', '#/destek/tb10962Atilim')

  // Nottaki program kimliği ekranda görünmez. Programın adı görünür.
  await expect(main).not.toContainText(/tb10962Atilim|kosgebIsKurma|tbEIhracat/)
  await denetle(page, '/destek/orgutler')
})

test('süzgeç kuruluş türüne ve kapsama göre süzer', async ({ page }) => {
  await page.goto('/#/destek/orgutler')
  await ready(page)
  const main = page.getByRole('main')
  await secimYap(page, 'dt-orgut-tur', 'Oda')
  await expect(main.getByRole('status')).toHaveText('19 kuruluştan 3 tanesi görünüyor.')
  await expect(main.locator('.dt-orgutler-grup > h2')).toHaveText(['Odalar'])
  await secimYap(page, 'dt-orgut-kapsam', 'Ulusal')
  await expect(main.getByRole('status')).toHaveText('19 kuruluştan 1 tanesi görünüyor.')
  await expect(main.locator('.dt-orgut-karti h3')).toHaveText(['TMMOB Makina Mühendisleri Odası (MMO)'])
  await secimYap(page, 'dt-orgut-tur', 'Borsa')
  await expect(main.getByRole('status')).toHaveText('19 kuruluştan 0 tanesi görünüyor.')
  await expect(main.getByText('Bu süzmeye uyan kuruluş yok. Süzmeyi temizleyip yeniden deneyin.')).toBeVisible()
  await denetle(page, 'süzgeç boş')
  await main.getByRole('button', { name: 'Süzmeyi temizleyin' }).click()
  await expect(main.getByRole('status')).toHaveText('19 kuruluştan 19 tanesi görünüyor.')
})

test('meslek örgütleri programı örgütler ekranına bağlanır', async ({ page }) => {
  await page.goto('/#/destek/meslekOrgutleri')
  await ready(page)
  const main = page.getByRole('main')
  const baglanti = main.getByRole('link', { name: 'Meslek örgütlerini ve birlikleri görün' })
  await expect(baglanti).toHaveAttribute('href', '#/destek/orgutler')
  await baglanti.click()
  await ready(page)
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Meslek örgütleri ve birlikler')
  // Öteki programlarda bu bağlantı yoktur.
  await page.goto('/#/destek/kgf')
  await ready(page)
  await expect(main.getByRole('link', { name: 'Meslek örgütlerini ve birlikleri görün' })).toHaveCount(0)
})

test('klavye süzgeci açar, seçer ve odak tek işaret gösterir', async ({ page, browserName }, info) => {
  const audit: Audit = { findings: [], samples: [], dialogName: 'not_run' }
  await page.goto('/#/destek/orgutler')
  await ready(page)
  await installProbe(page)
  const tus = `${browserName === 'webkit' ? 'Alt+' : ''}Tab`
  await page.keyboard.press(tus)
  await expect(page.locator('html')).toHaveAttribute('data-focus-mode', 'keyboard')
  const main = page.getByRole('main')

  const tur = main.locator('#dt-orgut-tur')
  await tur.focus()
  await auditFocus(page, info, audit, 'Kuruluş türü süzgeci')
  await page.keyboard.press('ArrowDown')
  await expect(page.locator('.ant-select-dropdown:visible')).toHaveCount(1)
  await page.keyboard.press('Enter')
  await expect(main.getByRole('status')).toHaveText(/^19 kuruluştan \d+ tanesi görünüyor\.$/)
  await expect(main.getByRole('status')).not.toHaveText('19 kuruluştan 19 tanesi görünüyor.')
  await expect(tur).toBeFocused()

  const temizle = main.getByRole('button', { name: 'Süzmeyi temizleyin' })
  await temizle.focus()
  await auditFocus(page, info, audit, 'Temizleme düğmesi')
  await page.keyboard.press('Enter')
  await expect(main.getByRole('status')).toHaveText('19 kuruluştan 19 tanesi görünüyor.')

  await main.locator('.dt-orgut-baglanti').first().focus()
  await auditFocus(page, info, audit, 'Program bağlantısı')
  await main.locator('.dt-orgut-kaynak').first().focus()
  await auditFocus(page, info, audit, 'Kaynak bağlantısı')
  await main.locator('.dt-orgut-dis').first().focus()
  await auditFocus(page, info, audit, 'Resmî sayfa bağlantısı')
  expect(audit.findings).toEqual([])
})
