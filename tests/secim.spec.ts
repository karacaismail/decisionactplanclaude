import { expect, test, type Page } from '@playwright/test'
import { activate, installProbe, measurePage, openDemo, ready } from './uyarlanir/audit'
import { auditFocus, type Audit } from './uyarlanir/focus-audit'

const PLAN_KEY = 'decisionactplan-v1'

const PROFILLER = [
  ['kurulmamış girişim', { kurulusDurumu: 'kurulmadi', olcek: 'mikro', isletmeTuru: 'secilmedi' }],
  ['3 kişilik kafe', { kurulusDurumu: 'kuruldu', kurulus: { yil: 2025 }, calisan: 3, olcek: 'mikro', isletmeTuru: 'sahis', faaliyet: ['I'] }],
  ['200 kişilik üretici', { kurulusDurumu: 'kuruldu', kurulus: { yil: 2010 }, calisan: 200, olcek: 'orta', isletmeTuru: 'limited', faaliyet: ['C'] }],
  ['büyük işletme', { kurulusDurumu: 'kuruldu', calisan: 600, olcek: 'buyuk', isletmeTuru: 'anonim', faaliyet: ['C'] }],
  ['tarım işletmesi', { kurulusDurumu: 'kuruldu', calisan: 8, olcek: 'kucuk', isletmeTuru: 'sahis', faaliyet: ['A'] }],
] as const

for (const [ad, profil] of PROFILLER) test(`${ad} kayıtlı profiliyle koşul nedenlerini görür`, async ({ page }, info) => {
  await ac(page)
  await page.evaluate(async (p) => {
    await new Promise<void>((resolve, reject) => {
      const req = indexedDB.open('decisionactplan-modules', 1)
      req.onerror = () => reject(req.error)
      req.onsuccess = () => {
        const db = req.result
        const tx = db.transaction('kv', 'readwrite')
        tx.objectStore('kv').put(p, 'destek/_plansiz/profil')
        tx.oncomplete = () => { db.close(); resolve() }
        tx.onerror = () => { db.close(); reject(tx.error) }
      }
    })
  }, profil)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'İşletme bilgileri', exact: true })).toBeVisible()
  expect(await page.locator('.dt-secim-sorular > section').count()).toBeLessThanOrEqual(5)
  await ileri(page, 'İhtiyaçlarınız')
  await ileri(page, 'Sonuçlar')
  await expect(page.getByRole('heading', { name: 'Uygun (0)', exact: true })).toBeVisible()
  const program = page.getByRole('button', { name: '1501 Sanayi Ar-Ge Destek Programı', exact: true })
  await program.click()
  await expect(program).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('.dt-secim-kosullar').first()).toBeVisible()
  await page.locator('.dt-secim-kosullar').first().scrollIntoViewIfNeeded()
  await expect(page.locator('.dt-secim-kosullar').first()).toContainText('Uygulama bu koşulu denetlemiyor.')
  if (ad === '3 kişilik kafe') await expect(page.locator('.dt-secim-kosullar').first()).toContainText('Şahıs ya da esnaf işletmesi başvuramaz.')
  if (ad === 'tarım işletmesi') await expect(page.getByText('Katalogda işinize özel program yok. Listede genel programlar var.')).toBeVisible()
  await olc(page)
  await goruntu(page, info.outputPath('profil-sonucu.png'))
})

async function goruntu(page: Page, path: string) {
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined)))
  })
  await page.screenshot({ path })
}

async function olc(page: Page) {
  const rapor = await measurePage(page)
  expect(rapor.findings).toEqual([])
  // Ant Design girişinin gerçek dokunma alanı ilişkili etiketidir.
  const kucuk = await page.locator('main').evaluate((main) => [...main.querySelectorAll('a[href], button, .ant-select, .ant-checkbox-wrapper, .ant-radio-wrapper, .ant-collapse-header')]
    .filter((e) => e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }))
    .map((e) => ({ metin: e.textContent?.slice(0, 60), w: e.getBoundingClientRect().width, h: e.getBoundingClientRect().height }))
    .filter((e) => e.w < 44 || e.h < 44))
  expect(kucuk).toEqual([])
}

async function ac(page: Page) {
  await page.goto('/#/destek/secim')
  await ready(page)
  await expect(page.getByRole('heading', { name: 'Destek seçimi', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'İşletme bilgileri', exact: true })).toBeVisible()
}
async function ileri(page: Page, baslik: string) {
  await page.getByRole('button', { name: 'İleri', exact: true }).click()
  await expect(page.getByRole('heading', { name: baslik, exact: true })).toBeFocused()
}
async function sec(page: Page, ad: string, deger: string) {
  const alan = page.getByRole('combobox', { name: ad, exact: true })
  await alan.click()
  await page.getByRole('option', { name: deger, exact: true }).click()
}

test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(new Date('2026-11-21T10:00:00')) })

test('katalog ve gider tablosu yalnız destek ekranında ayrı dosya olarak iner', async ({ page }) => {
  const istekler: string[] = []
  page.on('request', (r) => { if (r.resourceType() === 'fetch' && /\/(katalog|giderEslesmeleri)[^/]*\.json(?:$|\?)/.test(r.url())) istekler.push(r.url()) })
  await page.goto('/')
  await ready(page)
  expect(istekler).toEqual([])
  await ac(page)
  expect(istekler.filter((x) => x.includes('katalog'))).toHaveLength(1)
  expect(istekler.filter((x) => x.includes('giderEslesmeleri'))).toHaveLength(1)
})

test('beş adım plansız açılır, kayıt yenilemede ve geri dönüşte kalır', async ({ page, hasTouch }, info) => {
  await ac(page)
  await activate(page, page.getByRole('radio', { name: 'Henüz kurulmadı', exact: true }), hasTouch)
  await ileri(page, 'İhtiyaçlarınız')
  await page.getByRole('checkbox', { name: 'İşyeri kirası', exact: true }).check()
  await page.getByRole('checkbox', { name: 'Hibe', exact: true }).check()
  await ileri(page, 'Sonuçlar')
  await expect(page.getByRole('heading', { name: /^Uygun \(/ })).toBeVisible()
  await expect(page.getByRole('heading', { name: /^Belki \(/ })).toBeVisible()
  await expect(page.getByRole('heading', { name: /^Uygun değil \(/ })).toBeVisible()
  await ileri(page, 'Seçiminiz')
  await page.getByRole('checkbox', { name: 'Kredi Garanti Fonu kefaleti', exact: true }).check()
  await ileri(page, 'Seçim özeti')
  await expect(page.getByRole('button', { name: 'Başvuru listeme ekle' })).toHaveCount(0)
  await expect.poll(() => page.locator('.dt-secim-kayit').innerText()).toBe('Bilgileriniz kaydedildi.')
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Seçim özeti', exact: true })).toBeVisible()
  await expect(page.locator('.dt-secim-ozet')).toContainText('Kredi Garanti Fonu kefaleti')
  for (const name of ['Seçiminiz', 'Sonuçlar', 'İhtiyaçlarınız']) {
    await page.getByRole('button', { name: 'Geri', exact: true }).click()
    await expect(page.getByRole('heading', { name, exact: true })).toBeFocused()
  }
  await expect(page.getByRole('checkbox', { name: 'İşyeri kirası', exact: true })).toBeChecked()
  await olc(page)
  await goruntu(page, info.outputPath('ihtiyac.png'))
})

test('kaynaklı çakışmada seçimi kişi değiştirir, kapanma nedenini okur', async ({ page }, info) => {
  await ac(page)
  await ileri(page, 'İhtiyaçlarınız')
  await ileri(page, 'Sonuçlar')
  await ileri(page, 'Seçiminiz')
  const a = page.locator('[data-program="kosgebGirisimciA"]')
  const b = page.locator('[data-program="kosgebGirisimciB"]')
  await a.getByRole('checkbox').check()
  await expect(b).toContainText('seçtiğiniz için bu seçenek kapalı')
  await expect(b.getByRole('link', { name: /kaynağını/ })).toBeVisible()
  await b.getByRole('button', { name: 'Bunun yerine bu programı seçin' }).click()
  await expect(b.getByRole('checkbox')).toBeChecked()
  await expect(a.getByRole('checkbox')).not.toBeChecked()
  const vergi = page.locator('[data-program="kanun5746"]')
  const bolge = page.locator('[data-program="kanun4691"]')
  await vergi.getByRole('checkbox').check()
  await bolge.getByRole('checkbox').check()
  await expect(vergi.getByRole('checkbox')).toBeChecked()
  await expect(page.getByText(/Gelir İdaresinden yazılı görüş/).first()).toBeVisible()
  await sec(page, 'Bu vergisel teşvikleri hangi projeler için düşünüyorsunuz?', 'Aynı proje')
  await expect(page.getByRole('alert')).toContainText('Birlikte seçtiğiniz programları yeniden inceleyin')
  await expect(page.getByRole('button', { name: 'İleri', exact: true })).toBeDisabled()
  await vergi.getByRole('checkbox').uncheck()
  await expect(page.getByRole('button', { name: 'İleri', exact: true })).toBeEnabled()
  await olc(page)
  await goruntu(page, info.outputPath('secim.png'))
})

test('klavye ile adımlar, görünür odak ve açık seçim menüsü çalışır', async ({ page, browserName }, info) => {
  await ac(page)
  await installProbe(page)
  const audit: Audit = { findings: [], samples: [], dialogName: 'not_run' }
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
  await page.getByRole('radio', { name: 'Kuruldu', exact: true }).focus()
  await page.keyboard.press(tab)
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab')
  await auditFocus(page, info, audit, 'Kuruluş durumu')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await page.keyboard.press('Escape')
  for (const baslik of ['İhtiyaçlarınız', 'Sonuçlar', 'Seçiminiz', 'Seçim özeti']) {
    const next = page.getByRole('button', { name: 'İleri', exact: true })
    for (let n = 0; n < 300 && !(await next.evaluate((e) => e === document.activeElement)); n++) await page.keyboard.press(tab)
    await expect(next).toBeFocused()
    await auditFocus(page, info, audit, baslik)
    await page.keyboard.press('Enter')
    await expect(page.getByRole('heading', { name: baslik, exact: true })).toBeFocused()
    if (baslik === 'İhtiyaçlarınız' || baslik === 'Seçiminiz') {
      const secenek = page.getByRole('checkbox', { name: baslik === 'İhtiyaçlarınız' ? 'Hibe' : 'Kredi Garanti Fonu kefaleti', exact: true })
      for (let n = 0; n < 300 && !(await secenek.evaluate((e) => e === document.activeElement)); n++) await page.keyboard.press(tab)
      await expect(secenek).toBeFocused()
      await page.keyboard.press('Space')
      await expect(secenek).toBeChecked()
    }
  }
  expect(audit.findings).toEqual([])
})

test('başvuru eklenir, plan verisi ve kararlar değişmez', async ({ page }) => {
  await openDemo(page, false)
  const once = await page.evaluate((k) => localStorage.getItem(k), PLAN_KEY)
  await ac(page)
  await ileri(page, 'İhtiyaçlarınız')
  await ileri(page, 'Sonuçlar')
  await ileri(page, 'Seçiminiz')
  await page.getByRole('checkbox', { name: 'Kredi Garanti Fonu kefaleti', exact: true }).check()
  await ileri(page, 'Seçim özeti')
  await page.getByRole('button', { name: 'Başvuru listeme ekle', exact: true }).click()
  await page.getByRole('button', { name: 'Bilmiyorum', exact: true }).click()
  await expect(page.getByText('Program başvuru listenize eklendi.')).toBeVisible()
  expect(await page.evaluate((k) => localStorage.getItem(k), PLAN_KEY)).toBe(once)
})


test('kayıt hatasında bilgi ekranda kalır ve yeniden kaydedilir', async ({ page }) => {
  await ac(page)
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put
    let hata = true
    IDBObjectStore.prototype.put = function(value: unknown, key?: IDBValidKey) {
      if (hata && key === 'destek/_plansiz/secim') {
        hata = false
        throw new DOMException('Test için yazma engellendi.', 'QuotaExceededError')
      }
      return put.call(this, value, key)
    }
  })
  await ileri(page, 'İhtiyaçlarınız')
  await expect(page.getByRole('alert')).toContainText('Sayfayı yenilemeden')
  await page.getByRole('button', { name: 'Kaydı yeniden deneyin', exact: true }).click()
  await expect(page.locator('.dt-secim-kayit')).toHaveText('Bilgileriniz kaydedildi.')
  await page.reload()
  await expect(page.getByRole('heading', { name: 'İhtiyaçlarınız', exact: true })).toBeVisible()
})

test('dar ekran, açık menü ve yön değişiminde bilgi ile odak korunur', async ({ page }, info) => {
  await ac(page)
  await page.getByRole('radio', { name: 'Kuruldu', exact: true }).check()
  const alan = page.getByRole('combobox', { name: 'İş kolu', exact: true })
  await alan.click()
  await expect(page.getByRole('listbox')).toBeVisible()
  await olc(page)
  await goruntu(page, info.outputPath('acik-menu.png'))
  await page.keyboard.press('Escape')
  const ilk = page.viewportSize()!
  for (const viewport of [{ width: 320, height: 720 }, { width: 360, height: 800 }, { width: 375, height: 812 }, { width: 390, height: 844 }, { width: 844, height: 390 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
    await page.setViewportSize(viewport)
    await expect(alan).toBeFocused()
    await expect(page.getByRole('radio', { name: 'Kuruldu', exact: true })).toBeChecked()
    await olc(page)
  }
  await page.setViewportSize(ilk)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await ileri(page, 'İhtiyaçlarınız')
  await page.getByRole('checkbox', { name: 'Hibe', exact: true }).check()
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
  await olc(page)
  await expect(page.getByRole('checkbox', { name: 'Hibe', exact: true })).toBeChecked()
  await goruntu(page, info.outputPath('buyuk-yazi.png'))
})
