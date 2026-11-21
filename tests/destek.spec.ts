import { expect, test, type Page, type TestInfo } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { activate, openDemo, ready } from './uyarlanir/audit'

/*
 * Destek ve teşvik modülü. Bugün 20 Kasım 2026 Cuma günü olarak sabitlenir.
 * Katalogda 157 program var. 117 programın son kontrolü 20 Kasım 2026 Cuma günüdür.
 * 39 programın son kontrolü 21 Kasım 2026 Cumartesi günüdür. Bu programlar araştırmadan geldi.
 * Yalnız meslek örgütleri kaydının kaynağı bulunamadı. Son kontrolü 12 Ağustos 2026 Çarşamba günüdür. Bu yüzden bilgisi eskidir.
 * Eski kayıtların koşul, gider ve belge metinleri alan alan doğrulanmadı. Bu metinler 12 Ağustos 2026 gününe göre eskir.
 */

const BUGUN = new Date('2026-11-20T10:00:00')
const SON_KONTROL = 'Son kontrol: 20 Kasım 2026 Cuma'
const ARASTIRMA_KONTROL = 'Son kontrol: 21 Kasım 2026 Cumartesi'
const ESKI_KONTROL = 'Son kontrol: 12 Ağustos 2026 Çarşamba'
/** Katalogdaki program sayısı ve listenin ilk açılışta gösterdiği kart sayısı. */
const PROGRAM_SAYISI = 157
const SAYFA_BOYU = 24
/** Katalog JSON dosyasını indiren istek. Geliştirme sunucusundaki "?url" modülü bu istek değildir. */
const katalogIstegi = (r: { url: () => string; resourceType: () => string }) => r.resourceType() === 'fetch' && /\/katalog[^/]*\.json(?:$|\?)/.test(r.url())
const UYARI = 'Bu bilgi resmî kaynak değildir. Tutar ve tarih değişebilir. Başvurmadan önce kurumun sayfasını okuyun. Bu uygulama destek vermez ve söz vermez.'
const PLAN_KEY = 'decisionactplan-v1'
const DEMO_ID = 'ornek-mahalle-kafesi'
const DEMO_ADI = 'Örnek: Mahalle kafesi'
const KANIT = process.env.DESTEK_KANIT_DIR

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(BUGUN)
})

async function kanit(page: Page, info: TestInfo, ad: string) {
  if (!KANIT) return
  await mkdir(KANIT, { recursive: true })
  await page.screenshot({ path: `${KANIT}/${ad}-${info.project.name}.png`, fullPage: true })
}

async function tasmaYok(page: Page, label: string) {
  const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }))
  expect(r.sw, `Sayfa yatay taşmamalı: ${label}`).toBeLessThanOrEqual(r.iw + 1)
}

/** Ana alandaki görünür düğme, bağlantı ve seçim kutuları en az 44 piksel olmalı. */
async function dokunmaAlani(page: Page, label: string) {
  const kucuk = await page.locator('main').evaluate((main) => {
    const sel = 'a[href], button, .ant-select, .ant-checkbox-wrapper, .ant-radio-wrapper, summary, input.ant-input, .ant-input-number, .ant-picker'
    return [...main.querySelectorAll(sel)].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map((e) => {
      const b = e.getBoundingClientRect()
      return { text: (e.textContent ?? e.getAttribute('aria-label') ?? '').trim().slice(0, 40), w: Math.round(b.width), h: Math.round(b.height) }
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

async function denetle(page: Page, label: string) {
  await tasmaYok(page, label)
  await dokunmaAlani(page, label)
  await yaziBoyutu(page, label)
}

async function planOku(page: Page) {
  return page.evaluate(([key, id]) => {
    const raw = JSON.parse(localStorage.getItem(key) ?? '{}')
    const plan = raw.state?.plans?.[id]
    if (!plan) return null
    const steps = Object.fromEntries(Object.entries(plan.steps ?? {}).map(([k, v]) => [k, { stale: (v as { stale?: boolean }).stale ?? false, revision: (v as { revision?: number }).revision }]))
    return { revision: plan.revision, updatedAt: plan.updatedAt, steps, profile: plan.profile, limits: plan.limits, decisions: plan.decisions?.length, revisions: plan.revisions?.length }
  }, [PLAN_KEY, DEMO_ID] as const)
}

test('program listesi plan olmadan açılır, katalog JSON dosyası yalnız destek ekranında bir kez iner', async ({ page }, info) => {
  const istekler: string[] = []
  let katalog = 0
  page.on('request', (r) => {
    istekler.push(r.url())
    if (katalogIstegi(r)) katalog += 1
  })
  await page.goto('/')
  await ready(page)
  expect(istekler.filter((u) => /modules\/destek\/(data|screens|motor)\//.test(u) || /katalog[^/]*\.json/.test(u)), 'katalog ilk açılışta inmemeli').toEqual([])
  expect(katalog).toBe(0)

  await page.goto('/#/destek')
  await ready(page)
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Destek ve teşvik programları')
  await expect(main.getByText(UYARI)).toBeVisible()
  await expect(main.getByRole('status')).toHaveText(`${PROGRAM_SAYISI} programdan ${PROGRAM_SAYISI} tanesi süzmeye uyuyor.`)
  // Katalog büyüdü. Liste ilk açılışta 24 kart gösterir. Böylece 320 piksel ekranda sayfa akıcı kalır.
  await expect(main.locator('.dt-program-karti')).toHaveCount(SAYFA_BOYU)
  await expect(main.getByText(`Listede ${SAYFA_BOYU} program var. ${PROGRAM_SAYISI - SAYFA_BOYU} program daha var.`)).toBeVisible()
  await expect(main.locator('.dt-program-karti').first()).toContainText('Üst sınır: ₺20.000.000 (Türk lirası)')
  await expect(main.getByRole('heading', { name: 'Eski bilgi' })).toBeVisible()
  // Düğme 24 kart daha ekler. Odak ilk yeni kartın bağlantısına geçer.
  const dahaFazla = main.getByRole('button', { name: 'Daha fazla program gösterin' })
  await dahaFazla.click()
  await expect(main.locator('.dt-program-karti')).toHaveCount(2 * SAYFA_BOYU)
  await expect(main.locator('.dt-programlar-liste > li').nth(SAYFA_BOYU).locator('a[href]').first()).toBeFocused()
  while (await dahaFazla.count()) await dahaFazla.click()
  await expect(main.locator('.dt-program-karti')).toHaveCount(PROGRAM_SAYISI)
  await expect(main.getByText(`Listede ${PROGRAM_SAYISI} program var.`, { exact: true })).toBeVisible()
  await expect(main.getByText(SON_KONTROL)).toHaveCount(117)
  await expect(main.getByText(ARASTIRMA_KONTROL)).toHaveCount(39)
  await expect(main.getByText(ESKI_KONTROL)).toHaveCount(1)
  await expect(main.locator('.dt-program-karti', { hasText: ESKI_KONTROL }).filter({ hasText: 'Eski bilgi' })).toHaveCount(1)
  // Katalog JavaScript parçası değildir. Aynı kökenden tek bir JSON isteğiyle iner.
  expect(katalog).toBe(1)
  expect(istekler.some((u) => u.includes('modules/destek/data/programlar'))).toBe(false)
  expect(istekler.filter((u) => !u.startsWith('http://127.0.0.1:') && !u.startsWith('data:'))).toEqual([])
  await denetle(page, '/destek')
  await kanit(page, info, 'katalog')

  // Başka bir destek ekranı aynı kataloğu kullanır. Dosya ikinci kez inmez.
  await main.getByRole('link', { name: '1501 Sanayi Ar-Ge Destek Programı' }).click()
  await ready(page)
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('1501 Sanayi Ar-Ge Destek Programı')
  expect(katalog).toBe(1)
})

test('arama ve süzme çalışır, seçim kutusu markalı bileşendir', async ({ page }) => {
  await page.goto('/#/destek')
  await ready(page)
  const main = page.getByRole('main')
  await expect(main.locator('select')).toHaveCount(0)
  await main.getByLabel('Programlarda arayın').fill('kosgeb')
  // KOSGEB adı 10 programda geçer. TEKMER kaydı iki programa bölündüğü için sayı 9 değil 10 olur.
  await expect(main.getByRole('status')).toHaveText(`${PROGRAM_SAYISI} programdan 10 tanesi süzmeye uyuyor.`)
  await expect(main.getByRole('button', { name: 'Daha fazla program gösterin' })).toHaveCount(0)
  await main.getByLabel('Programlarda arayın').fill('')
  await main.locator('.dt-programlar-filtre .ant-select').filter({ has: page.locator('#dt-durum') }).click()
  await page.locator('.ant-select-dropdown:visible').getByText('Kapandı', { exact: true }).click()
  await expect(main.locator('.dt-program-karti', { hasText: '1501 Sanayi Ar-Ge Destek Programı' })).toBeVisible()
  await expect(main.locator('.dt-program-karti', { hasText: 'Kredi Garanti Fonu kefaleti' })).toHaveCount(0)
  await main.getByRole('button', { name: 'Süzmeyi temizleyin' }).click()
  await expect(main.getByRole('status')).toHaveText(`${PROGRAM_SAYISI} programdan ${PROGRAM_SAYISI} tanesi süzmeye uyuyor.`)
  await expect(main.locator('.dt-program-karti')).toHaveCount(SAYFA_BOYU)
})

test('program kartı numaralı bölümleri ve doğrulanan değerleri kaynağıyla gösterir, eski metin yerine bilgi verir', async ({ page }, info) => {
  await page.goto('/#/destek/tubitak1501')
  await ready(page)
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('1501 Sanayi Ar-Ge Destek Programı')
  await expect(main.getByRole('heading', { level: 2 }).filter({ hasText: /^\d\. / })).toHaveText([
    '1. Kim alabilir?', '2. Neyi öder?', '3. Ne kadar?', '4. Son tarih ne zaman?', '5. Resmî sayfa nerede?', '6. Hangi belgeler gerekir?', '7. Bu programla birlikte kullanma',
  ])
  await expect(main.locator('.dt-program-kontrol')).toHaveText(SON_KONTROL)
  const tutar = main.locator('section', { has: page.getByRole('heading', { name: '3. Ne kadar?' }) })
  await expect(tutar.getByText('Proje başına TÜBİTAK katkısı en çok 20.000.000 TL olur.', { exact: true })).toBeVisible()
  await expect(tutar.getByText('Hibe üst sınırı: ₺20.000.000 (Türk lirası)')).toBeVisible()
  await expect(tutar.getByText(/^Oran: İlk 5 projede oran %75 olur\./)).toBeVisible()
  const tutarKaynagi = tutar.getByRole('link', { name: /^Tutar bilgisinin kaynağını açın/ })
  await expect(tutarKaynagi).toHaveAttribute('href', /^https:\/\/tubitak\.gov\.tr\/sites\/default\/files\/2026-07\/1501_/)
  await expect(tutarKaynagi).toHaveAttribute('target', '_blank')
  const tarih = main.locator('section', { has: page.getByRole('heading', { name: '4. Son tarih ne zaman?' }) })
  await expect(tarih.getByText('Çağrının kapandığı gün: 26 Ekim 2026 Pazartesi')).toBeVisible()
  await expect(tarih.getByText('Süre bilinmiyor. Kuruma sorun.')).toBeVisible()
  await expect(tarih.getByText(/^Ödeme biçimi: Harcama sonrası\./)).toBeVisible()
  await expect(main.getByText('Kapandı').first()).toBeVisible()
  // Koşul metinleri alan alan doğrulanmadı. Sayı taşıyan koşul eski bilgi uyarısı gösterir.
  const kim = main.locator('section', { has: page.getByRole('heading', { name: '1. Kim alabilir?' }) })
  await expect(kim.getByText("Türkiye'de yerleşik ve KOBİ ölçeğinde bir sermaye şirketi olmalı.")).toBeVisible()
  await expect(kim.getByText('Bilinmiyor. Bilgi eski.').first()).toBeVisible()
  await expect(main.getByText('Koşul, gider ve belge metinleri en son 12 Ağustos 2026 Çarşamba günü kontrol edildi.', { exact: false })).toBeVisible()
  await expect(main.getByText(UYARI)).toBeVisible()
  const link = main.getByRole('link', { name: /Kurumun sayfasını açın/ })
  await expect(link).toHaveAttribute('target', '_blank')
  await expect(link).toHaveAttribute('rel', /noopener/)
  await expect(link).toHaveAttribute('href', /^https:\/\/tubitak\.gov\.tr\//)
  await expect(main.getByText('Başvuru listesi bir plana bağlıdır. Önce bir plan açın.')).toBeVisible()
  await denetle(page, '/destek/tubitak1501')
  await kanit(page, info, 'program-karti')
})

test('EIC ve Eurostars tutarı avro olarak görünür, uygulama liraya çevirmez', async ({ page }, info) => {
  // Ürün kararı 3: para birimi ISO 4217 koduyla durur. Ekran tutarı tr-TR biçimiyle ve para biriminin adıyla yazar.
  const main = page.getByRole('main')
  for (const [id, satir] of [['eic', 'Hibe üst sınırı: €2.499.999 (avro)'], ['eureka1709', 'Proje bütçesinin üst sınırı: €600.000 (avro)']] as const) {
    await page.goto(`/#/destek/${id}`)
    await ready(page)
    const tutar = main.locator('section', { has: page.getByRole('heading', { name: '3. Ne kadar?' }) })
    await expect(tutar.getByText(satir, { exact: true })).toBeVisible()
    await expect(tutar.getByText('Bu programın tutarları avro (EUR) olarak yazılır. Uygulama tutarı Türk lirasına çevirmez.')).toBeVisible()
    await expect(tutar).not.toContainText('₺')
    await expect(tutar).not.toContainText('Türk lirası)')
    await denetle(page, `/destek/${id}`)
  }
  await kanit(page, info, 'para-birimi')
  // Bölge programı "Yalnız belli il veya bölge" etiketini taşır.
  await page.goto('/#/destek/ckaTd2026')
  await ready(page)
  await expect(main.getByText('Yalnız belli il veya bölge: Adana, Mersin')).toBeVisible()
})

test('sihirbazda hep Bilmiyorum diyen kişi Uygun sonucu almaz', async ({ page }, info) => {
  await page.goto('/#/destek/eslesme')
  await ready(page)
  const main = page.getByRole('main')
  // Temel akış en çok 5 sorudur. Kuruluş durumu bilinmezse kuruluş tarihi sorulmaz. Bu yüzden toplam 4 soruya iner.
  await expect(main.getByRole('status')).toHaveText('Soru 1. Toplam 5 soru var.')
  await expect(main.getByRole('heading', { level: 2, name: 'İşletmeniz kuruldu mu?' })).toBeVisible()
  await denetle(page, 'sihirbaz')
  await kanit(page, info, 'sihirbaz')
  await main.getByRole('button', { name: 'Bilmiyorum', exact: true }).click()
  for (let i = 2; i <= 4; i++) {
    await expect(main.getByRole('status')).toHaveText(`Soru ${i}. Toplam 4 soru var.`)
    await main.getByRole('button', { name: 'Bilmiyorum', exact: true }).click()
  }
  await expect(main.getByRole('heading', { level: 2, name: 'Uygun (0)' })).toBeVisible()
  // Kaldırılan üç program bilgiden bağımsız olarak "Uygun değil" olur. Öteki 154 program "Belki" olur.
  await expect(main.getByRole('heading', { level: 2, name: 'Belki (154)' })).toBeVisible()
  await expect(main.getByRole('heading', { level: 2, name: 'Uygun değil (3)' })).toBeVisible()
  await expect(main.locator('section.dt-sonuc-uygun-degil li', { hasText: 'KOSGEB İşletme Geliştirme Destek Programı' })).toContainText('Bu program kaldırıldı. Yeni başvuru alınmaz.')
  // Son cevaptan sonra odak sonuç başlığına geçer. Durum satırı sayıları söyler.
  await expect(main.getByRole('heading', { level: 2, name: 'Sonuçlar' })).toBeFocused()
  await expect(main.getByRole('status')).toHaveText('Uygun: 0. Belki: 154. Uygun değil: 3.')
  // İş kolu seçilmedi. Bu yüzden "işe özel program yok" notu görünmez.
  await expect(main.getByText('Katalogda işinize özel program yok.', { exact: false })).toHaveCount(0)
  await denetle(page, 'sonuç')
  await kanit(page, info, 'sonuc-bilmiyorum')
})

test('1 yaşında 3 kişilik kafede KOSGEB Küresel Rekabetçilik uygun değildir', async ({ page }, info) => {
  await page.goto('/#/destek/eslesme')
  await ready(page)
  const main = page.getByRole('main')
  const sec = async (id: string, metin: string) => {
    await main.locator('.ant-select').filter({ has: page.locator(`#${id}`) }).click()
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: new RegExp(`^${metin}$`) }).click()
  }
  const devam = () => main.getByRole('button', { name: /^(Devam|Sonucu gösterin)$/ }).click()
  const bilmiyorum = () => main.getByRole('button', { name: 'Bilmiyorum', exact: true }).click()

  // Temel akış: kuruluş durumu, kuruluş tarihi, ölçek, işletme türü ve iş kolu.
  await main.getByText('Kuruldu', { exact: true }).click()
  await devam()
  await sec('dt-soru-yil', '2025')
  await sec('dt-soru-ay', 'Kasım')
  await devam()
  await expect(main.getByRole('heading', { level: 2, name: 'İşletmeniz hangi ölçekte?' })).toBeFocused()
  await main.getByText('Mikro', { exact: true }).click()
  await devam()
  await expect(main.getByRole('heading', { level: 2, name: 'İşletmenizin türü ne?' })).toBeFocused()
  await denetle(page, 'seçenekli soru')
  await kanit(page, info, 'isletme-turu')
  await main.getByText('Şahıs ya da esnaf işletmesi', { exact: true }).click()
  await devam()
  await sec('dt-soru-faaliyet', 'I. Konaklama ve yiyecek hizmeti')
  await page.keyboard.press('Escape')
  await expect(main.getByRole('status')).toHaveText('Soru 5. Toplam 5 soru var.')
  await devam()

  // Katalogda kafeye özel program yok. Liste genel programları gösterir.
  await expect(main.getByText('Katalogda işinize özel program yok. Listede genel programlar var.')).toBeVisible()
  // Şahıs işletmesi sermaye şirketi değildir. Katalog 1501 için sermaye şirketi ister.
  const ret = main.locator('section.dt-sonuc-uygun-degil')
  await expect(ret.locator('li', { hasText: '1501 Sanayi Ar-Ge Destek Programı' })).toContainText('Şahıs ya da esnaf işletmesi başvuramaz.')

  // İkinci katman yalnız "Belki" sonucunu netleştiren soruları ister. Cevaplanan soru yeniden sorulmaz.
  const netlestir = main.locator('section.dt-sonuc-netlestir')
  await expect(netlestir).toContainText('İhracat')
  await expect(netlestir).not.toContainText('İş kolu')
  await netlestir.getByRole('button', { name: 'Bu soruları cevaplayın' }).click()
  await expect(main.getByRole('heading', { level: 2, name: 'Kaç sigortalı çalışanınız var?' })).toBeFocused()
  await main.getByLabel('Sigortalı çalışan sayısı').fill('3')
  await devam()
  await expect(main.getByRole('heading', { level: 2, name: 'Yurt dışına satış yapıyor musunuz?' })).toBeFocused()
  await main.getByText('İhracat yok', { exact: true }).click()
  await devam()
  await bilmiyorum()
  await bilmiyorum()
  await bilmiyorum()
  // İhracat yoksa Küresel Rekabetçilik Ar-Ge sorusunu ister.
  await expect(netlestir).toContainText('Ar-Ge çalışması')
  await netlestir.getByRole('button', { name: 'Bu soruları cevaplayın' }).click()
  await main.getByText('Hayır', { exact: true }).click()
  await devam()

  await expect(ret.getByRole('heading', { level: 2 })).toHaveText(/^Uygun değil \(\d+\)$/)
  await expect(ret.locator('li', { hasText: 'KOSGEB Girişimci Destek Programı, İş Geliştirme Desteği' })).toContainText('Sizin iş kolunuz bunlardan biri değil.')
  // Kurumun sayfasına göre ihracatsız işletmeye açık iki yol daha var. Bu yüzden Küresel Rekabetçilik "Belki" olur ve neden yazar.
  const kuresel = main.locator('section.dt-sonuc-belki li', { hasText: 'KOSGEB Küresel Rekabetçilik Destek Programı' })
  await expect(kuresel).toBeVisible()
  await expect(kuresel).toContainText('Sizin ihracatınız ve Ar-Ge çalışmanız yok.')
  // Yalnız sorulan koşulları tutan program "Uygun" sayılmaz. Öteki koşullar denetlenmedi.
  await expect(main.getByRole('heading', { level: 2, name: 'Uygun (0)' })).toBeVisible()
  await expect(main.locator('section.dt-sonuc-belki li', { hasText: 'Teknogirişim Rozeti' })).toContainText('Tutan koşullar:')
  await denetle(page, 'kafe sonucu')
  await kanit(page, info, 'sonuc-kafe')

  // Tercih süzgeci programı gruptan çıkarmaz. Yalnız etiket ekler ve sona taşır.
  const belkiSayisi = await main.locator('#dt-sonuc-belki-baslik').textContent()
  await main.getByText('Kredi ya da geri ödemeli destek istemiyorum', { exact: true }).click()
  await expect(kuresel).toContainText('Tercihinize uymuyor')
  await expect(main.locator('#dt-sonuc-belki-baslik')).toHaveText(belkiSayisi ?? '')
  await denetle(page, 'tercih')

  // Cevaplar ve tercih sayfa yenilenince kalır. Plan olmadan da saklanır.
  await page.reload()
  await ready(page)
  await expect(kuresel).toContainText('Sizin ihracatınız')
  await expect(kuresel).toContainText('Tercihinize uymuyor')

  // Bir cevabı değiştirmek tek soruluk sihirbazı açar ve odağı soruya taşır.
  await main.getByRole('button', { name: 'İhracat cevabını değiştirin' }).click()
  await expect(main.getByRole('heading', { level: 2, name: 'Yurt dışına satış yapıyor musunuz?' })).toBeFocused()
  await expect(main.getByRole('status')).toHaveText('Soru 1. Toplam 1 soru var.')
  await main.getByText('Düzenli ihracat yapıyoruz', { exact: true }).click()
  await main.getByRole('button', { name: 'Sonucu gösterin' }).click()
  await expect(main.locator('section.dt-sonuc-belki li', { hasText: 'KOSGEB Küresel Rekabetçilik Destek Programı' })).toContainText('Tutan koşullar:')
})

test('henüz kurulmamış girişimde kuruluş tarihi sorulmaz', async ({ page }) => {
  await page.goto('/#/destek/eslesme')
  await ready(page)
  const main = page.getByRole('main')
  await main.getByText('Henüz kurulmadı', { exact: true }).click()
  await main.getByRole('button', { name: 'Devam' }).click()
  await expect(main.getByRole('status')).toHaveText('Soru 2. Toplam 4 soru var.')
  await expect(main.getByRole('heading', { level: 2, name: 'İşletmeniz hangi ölçekte?' })).toBeFocused()
  await main.getByRole('button', { name: 'Bilmiyorum', exact: true }).click()
  await main.getByText('Henüz seçilmedi', { exact: true }).click()
  await main.getByRole('button', { name: 'Devam' }).click()
  await main.getByRole('button', { name: 'Bilmiyorum', exact: true }).click()
  await expect(main.getByRole('heading', { level: 2, name: 'Sonuçlar' })).toBeFocused()
  const ret = main.locator('section.dt-sonuc-uygun-degil')
  await expect(ret.locator('li', { hasText: 'Markalaşma Programı' })).toContainText('Sizin işletmeniz henüz kurulmadı.')
  await expect(main.locator('.dt-sonuc-cevap dt', { hasText: /^Kuruluş tarihi$/ })).toHaveCount(0)
  await expect(main.locator('.dt-sonuc-cevap', { hasText: 'İşletme türü' })).toContainText('Henüz seçilmedi.')
  await denetle(page, 'kurulmamış girişim')
})

test('başvuru belge listesiyle eklenir, yenilemede kalır ve planı değiştirmez', async ({ page, hasTouch }, info) => {
  await openDemo(page, hasTouch)
  const once = await planOku(page)
  expect(once).not.toBeNull()

  // İşletme Geliştirme programı kaldırıldı. Bu yüzden test dört belgeli başka bir program kullanır.
  await page.goto('/#/destek/tubitak1507')
  await ready(page)
  const main = page.getByRole('main')
  await main.getByRole('button', { name: 'Başvuru listeme ekle' }).click()
  await expect(main.getByRole('heading', { name: 'Bu işi destek olmadan da yapar mıydık?' })).toBeFocused()
  await main.getByRole('button', { name: 'Hayır', exact: true }).click()
  await expect(main.getByText('Program başvuru listenize eklendi.')).toBeVisible()
  await main.getByRole('link', { name: 'Başvurularıma gidin' }).click()
  await expect(page).toHaveURL(/#\/destek\/basvurular$/)
  await ready(page)

  const kart = main.locator('.dt-basvuru', { hasText: '1507 KOBİ Ar-Ge Başlangıç Destek Programı' })
  await expect(kart).toBeVisible()
  await expect(main.getByRole('status')).toHaveText('1 başvuru var. 1 tanesi hazırlanıyor.')
  await expect(kart).toContainText('Cevabınız: Hayır.')
  const belgeler = kart.locator('.ant-checkbox-wrapper')
  await expect(belgeler).toHaveCount(4)
  await belgeler.first().click()
  await expect(kart.getByText('4 belgeden 1 tanesi hazır.')).toBeVisible()
  await belgeler.nth(1).click()
  await belgeler.nth(1).click()
  await expect(kart.getByText('4 belgeden 1 tanesi hazır.')).toBeVisible()
  const durumKutusu = kart.locator('.ant-select').filter({ has: page.locator('[id$="-durum"]') })
  await durumKutusu.click()
  await page.locator('.ant-select-dropdown:visible').getByText('Başvuruldu', { exact: true }).click()
  await expect(main.getByRole('status')).toHaveText('1 başvuru var. 0 tanesi hazırlanıyor.')
  await denetle(page, '/destek/basvurular')
  await kanit(page, info, 'basvurular')

  await page.reload()
  await ready(page)
  await expect(kart.locator('.ant-checkbox-wrapper').first().locator('input')).toBeChecked()
  await expect(durumKutusu).toContainText('Başvuruldu')

  // Profil yazmak da planı değiştirmez.
  await page.goto('/#/destek/eslesme')
  await ready(page)
  await main.getByRole('button', { name: 'Bilmiyorum', exact: true }).click()
  await expect(main.getByRole('status')).toHaveText('Soru 2. Toplam 4 soru var.')

  expect(await planOku(page)).toEqual(once)
  const ozet = await page.evaluate(() => JSON.parse(localStorage.getItem('decisionactplan-rollups-v1') ?? '{}').data?.destek?.['ornek-mahalle-kafesi'])
  expect(ozet).toMatchObject({ toplam: 1, durumlar: { basvuruldu: 1, hazirlaniyor: 0 } })

  // Başvuru listeden çıkarılınca özet de sıfırlanır. Odak liste başlığına geçer.
  await page.goto('/#/destek/basvurular')
  await ready(page)
  await main.getByRole('button', { name: 'Listeden çıkarın' }).click()
  await page.locator('.ant-popover:visible').getByRole('button', { name: 'Çıkarın' }).click()
  await expect(main.getByRole('heading', { level: 2, name: 'Başvuru listesi' })).toBeFocused()
  await expect(main.getByRole('status')).toContainText('Henüz başvuru yok')
  const sonOzet = await page.evaluate(() => JSON.parse(localStorage.getItem('decisionactplan-rollups-v1') ?? '{}').data?.destek?.['ornek-mahalle-kafesi'])
  expect(sonOzet).toMatchObject({ toplam: 0 })
  expect(await planOku(page)).toEqual(once)
})

/** Metni düzenli ifadede düz metin olarak kullanır. */

/** Markalı seçim kutusunda bir seçenek seçer. Yerel açılır menü kullanılmaz. */
async function secenekSec(page: Page, kutu: ReturnType<Page['locator']>, metin: string) {
  await kutu.click()
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: new RegExp(`^${metin}$`) }).click()
  await expect(page.locator('.ant-select-dropdown:visible')).toHaveCount(0)
}

test('belge ve kanıt listesi numaralı gruplarla açılır ve terim sözlüğe bağlanır', async ({ page }, info) => {
  await page.goto('/#/destek/belgeler')
  await ready(page)
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Belge ve kanıt listesi')
  await expect(main.getByText(UYARI)).toBeVisible()
  await expect(main.getByText('Son kontrol: 12 Ağustos 2026 Çarşamba.', { exact: false })).toBeVisible()
  const gruplar = main.getByRole('heading', { level: 2 }).filter({ hasText: /^\d+\. / })
  await expect(gruplar).toHaveCount(10)
  await expect(gruplar.first()).toHaveText('1. Şirketin kuruluş ve kimlik belgeleri')
  await expect(main.getByText('10 grupta 42 belge var.')).toBeVisible()
  const dys = main.getByRole('region', { name: '10. Destek Yönetim Sistemi belgeleri' })
  const ekler = dys.getByRole('link', { name: /Yeni sekmede açılır/ })
  await expect(ekler).toHaveCount(6)
  for (const ek of await ekler.all()) {
    await expect(ek).toHaveAttribute('target', '_blank')
    await expect(ek).toHaveAttribute('href', /^https:\/\/ticaret\.gov\.tr\/data\//)
  }
  await expect(main.getByText('Şirket adına kimin imza atabileceğini gösterir.')).toBeVisible()
  await expect(main).not.toContainText(/TTBS|taşınmaz|kadastro/)
  await expect(main.locator('select')).toHaveCount(0)
  await denetle(page, '/destek/belgeler')
  await kanit(page, info, 'belgeler')

  await main.getByRole('link', { name: '“NACE kodu” ne demek?' }).click()
  await expect(page).toHaveURL(/#\/destek\/sozluk\?terim=naceKodu$/)
  await ready(page)
  await expect(main.locator('#dt-terim-naceKodu')).toBeFocused()
  await expect(main.locator('.dt-sozluk-secili')).toContainText('İşletmenin faaliyet alanını gösteren resmî koddur.')
})

test('gider rehberi giderden programa götürür ve seçimi yenilemede korur', async ({ page }, info) => {
  await page.goto('/#/destek/giderler')
  await ready(page)
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Gider rehberi')
  await expect(main.getByRole('heading', { name: 'Bu liste ilk rehberdir' })).toBeVisible()
  await expect(main.getByText('Bu liste söz değildir.', { exact: false })).toBeVisible()
  await expect(main.getByRole('heading', { name: 'Henüz gider seçmediniz' })).toBeVisible()
  await expect(main.locator('select')).toHaveCount(0)
  await denetle(page, '/destek/giderler boş')

  await secenekSec(page, main.locator('.dt-giderler-alan .ant-select'), 'Yazılım lisansları')
  await expect(page).toHaveURL(/kalem=yazilimLisansi/)
  await expect(main.getByRole('heading', { level: 2, name: 'Yazılım lisansları' })).toBeVisible()
  // Programlar katalogdaki gider metnine dayanır. Ekran bu metni de gösterir.
  await expect(main.getByText('Bu gider için 5 program bulundu. Programlar aşağıda.')).toBeVisible()
  await expect(main.getByText('Aynı faturayı iki programa yazmayın.')).toBeVisible()
  await expect(main.getByRole('heading', { level: 3 })).toHaveText('Bu gideri ödeyebilecek programlar (5)')
  await expect(main.locator('.dt-giderler-program')).toHaveCount(5)
  await expect(main.getByText('Katalogdaki gider: “Proje ekipmanı ve yazılım”').first()).toBeVisible()
  await expect(main.getByRole('link', { name: '“Çift finansman” ne demek?' })).toBeVisible()
  await denetle(page, '/destek/giderler seçili')
  await kanit(page, info, 'giderler')

  await page.reload()
  await ready(page)
  await expect(main.getByRole('heading', { level: 2, name: 'Yazılım lisansları' })).toBeVisible()
  await main.getByRole('link', { name: '1501 Sanayi Ar-Ge Destek Programı' }).click()
  await expect(page).toHaveURL(/#\/destek\/tubitak1501$/)
})

test('gider rehberi katalogda karşılığı olmayan gideri söyler ve hariç tutan programı aday yapmaz', async ({ page }, info) => {
  await page.goto('/#/destek/giderler?kalem=kira')
  await ready(page)
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { level: 2, name: 'İşyeri kirası' })).toBeVisible()
  await expect(main.getByRole('heading', { level: 3, name: 'Bu gideri ödeyebilecek programlar (0)' })).toBeVisible()
  await expect(main.locator('.dt-giderler-yok')).toContainText('Katalogda bu gideri karşılayan program bulunmadı. Kuruma sorun.')
  await expect(main.locator('.dt-giderler-durum')).toHaveText('Katalogda bu gideri karşılayan program bulunmadı. Kuruma sorun.')
  await denetle(page, '/destek/giderler karşılıksız')
  await kanit(page, info, 'giderler-kira')

  await secenekSec(page, main.locator('.dt-giderler-alan .ant-select'), 'Yurt içinde internetten pazarlama')
  const haric = main.getByRole('heading', { level: 3, name: /^Bu gideri ödemeyen programlar/ })
  await expect(haric).toBeVisible()
  const adaylar = main.locator('.dt-giderler-liste').first()
  await expect(adaylar.getByRole('link', { name: 'Hizmet Sektörleri Atılım Programı (10962 sayılı Karar)' })).toHaveCount(0)
  await expect(main.locator('.dt-giderler-liste').last()).toContainText('Türkiye\'deki pazarlama giderleri')
  await denetle(page, '/destek/giderler hariç')
})

test('destek sözlüğü Türkçe abece sırasıyla dizilir', async ({ page }, info) => {
  await page.goto('/#/destek/sozluk')
  await ready(page)
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Destek sözlüğü')
  await expect(main.getByText('Sözlükte 26 terim var.')).toBeVisible()
  const harfler = await main.getByRole('heading', { level: 2 }).allTextContents()
  expect(harfler).toEqual(['A', 'Ç', 'D', 'E', 'F', 'G', 'H', 'İ', 'K', 'N', 'O', 'Ö', 'P', 'S', 'T', 'Y'])
  const terimler = await main.locator('dt').allTextContents()
  expect(terimler).toHaveLength(26)
  expect(terimler.slice(0, 3)).toEqual(['Ar-Ge', 'Çağrı', 'Çift finansman'])
  expect(terimler.indexOf('İşbirliği kuruluşu')).toBeGreaterThan(terimler.indexOf('Hibe'))
  expect(terimler.indexOf('Ön eşleşme')).toBeGreaterThan(terimler.indexOf('Ortaklık yatırımı'))
  await denetle(page, '/destek/sozluk')
  await kanit(page, info, 'sozluk')
})

test('program kartı yalnız resmî alıntısı olan çifti gösterir, öteki çiftler bilinmiyor kalır', async ({ page }, info) => {
  await page.goto('/#/destek/kanun5746')
  await ready(page)
  const main = page.getByRole('main')
  const bolum = main.locator('section', { has: page.getByRole('heading', { name: '7. Bu programla birlikte kullanma' }) })
  await bolum.locator('summary').click()
  // Program kendini listelemez. Öteki 156 programdan yalnız 4691 çiftinin kaynaklı kuralı var.
  await expect(bolum.locator('li')).toHaveCount(PROGRAM_SAYISI - 1)
  await expect(bolum.getByText('Bilinmiyor. Kuruma sorun.', { exact: true })).toHaveCount(PROGRAM_SAYISI - 2)
  await expect(bolum.getByRole('link', { name: 'Bireysel Katılım Sermayesi', exact: true })).toBeVisible()
  // 5746 sayılı Kanunun 4. maddesinin 5. fıkrası 4691 sayılı Kanunun geçici 2. maddesiyle birlikte kullanmayı sınırlar.
  // Ürün kararı 5: kesin yasak yalnız aynı proje içindir. Farklı projeler için kişi Gelir İdaresine ve mali müşavirine danışır.
  const cift = bolum.locator('li', { has: page.getByRole('link', { name: /4691/ }) })
  await expect(cift).toContainText('Aynı proje için bu iki teşviki birlikte kullanamazsınız.')
  await expect(cift).toContainText('Farklı projeler için Gelir İdaresinden yazılı görüş isteyin. Mali müşavirinize de danışın.')
  await expect(cift).toContainText('Dayanak: 5746 sayılı Kanunun 4. maddesinin 5. fıkrası.')
  await expect(cift).not.toContainText('Birini seçmeniz gerekir.')
  await expect(cift.getByRole('link', { name: 'İlişkinin kaynağını açın' })).toHaveAttribute('href', 'https://gib.gov.tr/mevzuat/kanun/485/madde/9874')
  await denetle(page, 'birlikte kullanma')
  await kanit(page, info, 'program-birlikte')
})

test('kapanan, kaldırılan ve doğrulanmayan program ekranda açıkça görünür', async ({ page }, info) => {
  const main = page.getByRole('main')
  await page.goto('/#/destek/kosgebIsletmeGelistirme')
  await ready(page)
  await expect(main.getByRole('heading', { level: 2, name: 'Program kaldırıldı' })).toBeVisible()
  await expect(main.getByText('Bu program kaldırıldı. Yeni başvuru alınmaz.', { exact: false })).toBeVisible()
  await expect(main.locator('.dt-program-etiketler')).toContainText('Kaldırıldı')
  await expect(main.getByRole('button', { name: 'Başvuru listeme ekle' })).toHaveCount(0)
  await expect(main.getByRole('heading', { name: /^Size uygun mu\?|^Ön eşleşme/ })).toHaveCount(0)
  await denetle(page, 'kaldırılan program')
  await kanit(page, info, 'program-kaldirildi')

  await page.goto('/#/destek/tubitak1711')
  await ready(page)
  await expect(main.locator('.dt-program-etiketler')).toContainText('Kapandı')
  await expect(main.getByText('Çağrının kapandığı gün: 2 Ekim 2026 Cuma')).toBeVisible()

  // Meslek örgütleri kaydının kaynağı bulunamadı. Kart eski kalır ve eski tutar metnini göstermez.
  await page.goto('/#/destek/meslekOrgutleri')
  await ready(page)
  await expect(main.getByText(ESKI_KONTROL)).toBeVisible()
  await expect(main.getByRole('heading', { name: 'Eski bilgi' })).toBeVisible()
  await expect(main.locator('section', { has: page.getByRole('heading', { name: '3. Ne kadar?' }) })).toContainText('Bilinmiyor. Bilgi eski.')

  // Eximbank kaydı 21 Kasım 2026 araştırmasında doğru adını ve kaynağını buldu. Kimlik aynı kaldı.
  await page.goto('/#/destek/eximbank')
  await ready(page)
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Türk Eximbank Reeskont Kredisi')
  await expect(main.locator('.dt-program-kontrol')).toHaveText(ARASTIRMA_KONTROL)
  await expect(main.getByRole('heading', { name: 'Eski bilgi' })).toHaveCount(0)

  // Araştırma kapanan çağrıyı "kapali" yazar. Son günü geçen çağrı "Kapandı" görünür.
  await page.goto('/#/destek/tkdkIpardM1')
  await ready(page)
  await expect(main.locator('.dt-program-etiketler')).toContainText('Kapandı')

  // Liste "Kaldırıldı" süzgeciyle yalnız kaldırılan programı gösterir.
  await page.goto('/#/destek')
  await ready(page)
  await secenekSec(page, main.locator('.dt-programlar-filtre .ant-select').filter({ has: page.locator('#dt-durum') }), 'Kaldırıldı')
  // Kaldırılan üç program var. Biri KOSGEB kaydıdır. İkisi 5973 sayılı Kararın maddeleridir.
  await expect(main.locator('.dt-program-karti')).toHaveCount(3)
  await expect(main.locator('.dt-program-karti').first()).toContainText('KOSGEB İşletme Geliştirme Destek Programı')
  // TEKMER kaydı ikiye bölündü. Teknoloji Merkezi ve SEGEM programları ayrı kartta görünür.
  await main.getByRole('button', { name: 'Süzmeyi temizleyin' }).click()
  await expect(main.getByRole('link', { name: 'Teknoloji Merkezi Destek Programı', exact: true })).toHaveCount(1)
  await expect(main.getByRole('link', { name: 'Sektörel Gelişim Merkezi (SEGEM) Destek Programı', exact: true })).toHaveCount(1)
})

test('doğrulanmış kaynak adı ve aynı adlı son günler doğru görünür', async ({ page }) => {
  const main = page.getByRole('main')
  const hatalar: string[] = []
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()) })
  // Kaynağın kendisi 20 Kasım 2026 günü doğrulandı. Kaynak adındaki tarih gizlenmez.
  await page.goto('/#/destek/tb10962Atilim')
  await ready(page)
  await expect(main.getByText('Kaynak: 10962 sayılı Karar (Resmî Gazete, 27 Şubat 2026, sayı 33181)', { exact: false })).toHaveCount(2)
  await expect(main.getByText('Kaynak: Bilinmiyor. Bilgi eski.', { exact: true })).toHaveCount(0)
  // EIC programında dört son gün vardır. Her biri ayrı adla görünür.
  await page.goto('/#/destek/eic')
  await ready(page)
  const gunler = main.getByRole('region', { name: /^4\. Son tarih/ }).locator('li')
  const metinler = await gunler.allInnerTexts()
  expect(metinler.length).toBeGreaterThanOrEqual(4)
  expect(new Set(metinler.map((m) => m.split(':')[0])).size).toBe(metinler.length)
  expect(hatalar.filter((h) => /same key/i.test(h))).toEqual([])
})

test('fayda süzgeci ve karttaki sözlük tanımı dokunma ve klavyeyle çalışır', async ({ page, hasTouch }) => {
  await page.goto('/#/destek')
  await ready(page)
  const main = page.getByRole('main')
  await secenekSec(page, main.locator('.ant-select').filter({ has: page.locator('#dt-fayda') }), 'Kefalet')
  // Kefalet veren üç program var: KGF, Prefinansman Sistemi ve İGE kefaleti.
  await expect(main.locator('.dt-program-karti')).toHaveCount(3)
  const kart = main.locator('.dt-program-karti', { hasText: 'Kredi Garanti Fonu kefaleti' })
  const terim = kart.locator('summary')
  if (hasTouch) await terim.tap()
  else {
    await terim.focus()
    await page.keyboard.press('Enter')
  }
  const tanim = await kart.locator('.dt-fayda-terim p').innerText()
  await expect(kart.locator('.dt-fayda-terim').getByText(tanim, { exact: true })).toBeVisible()
  await page.goto('/#/destek/sozluk')
  await ready(page)
  await expect(main.locator('dd').filter({ hasText: tanim })).toBeVisible()
  await main.getByLabel('Sözlükte arayın').fill('CAPEX')
  await expect(main.locator('dt')).toHaveText('Sabit yatırım')
})

test('kurum soruları plan olmadan açılır ve kopyalama sonucu gösterilir', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: async (text: string) => { sessionStorage.setItem('destek-kopya', text) },
    } })
  })
  for (const yer of ['tubitak1501', 'basvurular']) {
    await page.goto(`/#/destek/${yer}`)
    await ready(page)
    const sorular = page.getByRole('region', { name: 'Kuruma sorulacak sorular' })
    await expect(sorular.locator('details')).toHaveCount(6)
    await expect(sorular.locator('details[open]')).toHaveCount(0)
    await sorular.getByText('Ödeme ve süre', { exact: true }).click()
    await sorular.getByRole('button', { name: 'Soruları kopyalayın' }).click()
    await expect(sorular.getByText('Ödeme ve süre soruları kopyalandı.')).toBeVisible()
    expect(await page.evaluate(() => sessionStorage.getItem('destek-kopya'))).toContain('Değerlendirme ve ilk ödeme süresi hangi olayla başlıyor?')
  }
})

test('başvuruya belge eklenir, birlikte kullanma uyarısı çıkar, yenileme ve dışa aktarmada kalır', async ({ page, hasTouch }, info) => {
  await openDemo(page, hasTouch)
  const once = await planOku(page)
  const main = page.getByRole('main')
  for (const id of ['bigg1812', 'kosgebGirisimciA', 'kgf']) {
    await page.goto(`/#/destek/${id}`)
    await ready(page)
    await main.getByRole('button', { name: 'Başvuru listeme ekle' }).click()
    await main.getByRole('button', { name: 'Evet', exact: true }).click()
    await expect(main.getByText('Program başvuru listenize eklendi.')).toBeVisible()
  }

  await page.goto('/#/destek/basvurular')
  await ready(page)
  const birlikte = main.locator('section.dt-basvurular-birlikte')
  await expect(birlikte.getByRole('heading', { level: 2 })).toHaveText('Programları birlikte kullanma')
  await expect(birlikte.getByText('Aynı gideri iki programa yazmadan önce iki kuruma da sorun.')).toBeVisible()
  const cift = birlikte.locator('li.dt-cift')
  const ciftler = birlikte.locator('summary')
  await expect(ciftler).toHaveText('Program çiftleri (3)')
  await ciftler.click()
  await expect(cift).toHaveCount(3)
  // KGF, KOSGEB geri ödemeli desteklerine kefil olabilir. Bu ilişkinin resmî alıntısı vardır. Öteki iki çift bilinmiyor.
  // Başvurular aynı anda eklendi. Bu yüzden çiftlerin sırası sabit değildir. Test sıraya bakmaz.
  const ciftDurumu = () => cift.locator('.dt-cift-ad + .dt-cift-durum')
  const kgfCifti = cift.filter({ hasText: 'Kredi Garanti Fonu' }).filter({ hasText: 'İş Geliştirme Desteği' })
  await expect(ciftDurumu().filter({ hasText: /^Bilinmiyor\. Kuruma sorun\.$/ })).toHaveCount(2)
  await expect(kgfCifti.locator('.dt-cift-durum')).toHaveText('Bu iki program birlikte kullanılabilir.')
  await expect(cift.filter({ hasText: 'BiGG Yatırım' }).filter({ hasText: 'İş Geliştirme Desteği' })).toHaveCount(1)

  const kart = main.locator('.dt-basvuru', { hasText: 'KOSGEB Girişimci Destek Programı, İş Geliştirme Desteği' })
  const diger = main.locator('.dt-basvuru', { hasText: 'BiGG Yatırım' })
  for (const basvuru of [kart, diger]) {
    await basvuru.getByText('Gider kodları', { exact: true }).click()
    await basvuru.getByLabel('Fatura veya çalışan gideri için kod').fill('Fatura23')
    await basvuru.getByRole('button', { name: 'Gider kodlarını kaydedin' }).click()
    await expect(basvuru.getByText('Gider kodları kaydedildi.')).toBeVisible()
    await basvuru.getByText('Gider kodları', { exact: true }).click()
  }
  await expect(birlikte.getByText('Bu gider iki başvuruda da yer alıyor. Birlikte kullanımı kurumlara sorun.')).toBeVisible()
  const belgeler = kart.locator('.dt-basvuru-belgeler .ant-checkbox-wrapper')
  await expect(belgeler).toHaveCount(5)
  // Düğme kapanmaz. Seçim yoksa ekran nedenini söyler. Odak düğmede kalır.
  const ekleDugmesi = kart.getByRole('button', { name: 'Belgeyi ekleyin' })
  await ekleDugmesi.focus()
  await page.keyboard.press('Enter')
  await expect(kart.getByText('Önce listeden bir belge seçin.')).toBeVisible()
  await expect(ekleDugmesi).toBeFocused()
  await kart.locator('.dt-basvuru-ekle-belge .ant-select').click()
  const acilir = page.locator('.ant-select-dropdown:visible')
  await expect(acilir.locator('.ant-select-item-option-disabled', { hasText: 'Ticaret Sicil Gazetesi (listede var)' })).toBeVisible()
  await acilir.locator('.ant-select-item-option').filter({ hasText: /^İmza sirküleri$/ }).click()
  await expect(acilir).toHaveCount(0)
  await ekleDugmesi.focus()
  await page.keyboard.press('Enter')
  await expect(kart.getByText('“İmza sirküleri” belge listesine eklendi.')).toBeVisible()
  await expect(ekleDugmesi).toBeFocused()
  await expect(belgeler).toHaveCount(6)
  await expect(kart.getByText('6 belgeden 0 tanesi hazır.')).toBeVisible()
  await belgeler.last().click()
  await expect(kart.getByText('6 belgeden 1 tanesi hazır.')).toBeVisible()
  await denetle(page, 'başvuru belge ekleme')
  await kanit(page, info, 'basvuru-belge-birlikte')

  await page.reload()
  await ready(page)
  await expect(belgeler).toHaveCount(6)
  await expect(belgeler.last()).toContainText('İmza sirküleri')
  await expect(belgeler.last().locator('input')).toBeChecked()
  await ciftler.click()
  await expect(ciftDurumu().filter({ hasText: /^Bilinmiyor\. Kuruma sorun\.$/ })).toHaveCount(2)
  await expect(kgfCifti.locator('.dt-cift-durum')).toHaveText('Bu iki program birlikte kullanılabilir.')
  await expect(birlikte.getByText('Bu gider iki başvuruda da yer alıyor. Birlikte kullanımı kurumlara sorun.')).toBeVisible()
  expect(await planOku(page)).toEqual(once)

  // Dışa aktarma eklenen belgeyi taşır. Plan silinip dosya içe alınınca belge geri gelir.
  await page.goto('/#/')
  await ready(page)
  const indirme = page.waitForEvent('download')
  await activate(page, page.getByRole('button', { name: `JSON indir: ${DEMO_ADI}` }), hasTouch)
  const dosya = info.outputPath('plan.json')
  await (await indirme).saveAs(dosya)
  const paket = JSON.parse(readFileSync(dosya, 'utf8'))
  expect(paket.kind).toBe('decisionactplan-bundle')
  const kayitlar = (paket.modules.destek.entries as [string, { belgeler?: { ad: string; kanit?: string }[] }][]).flatMap(([, v]) => v.belgeler ?? [])
  expect(kayitlar).toContainEqual({ ad: 'İmza sirküleri', hazir: true, kanit: 'k4' })
  await activate(page, page.getByRole('button', { name: `Sil: ${DEMO_ADI}` }), hasTouch)
  await activate(page, page.locator('.ant-popconfirm').getByRole('button', { name: 'Sil' }), hasTouch)
  await expect(page.getByRole('button', { name: `Sil: ${DEMO_ADI}` })).toHaveCount(0)
  await page.locator('input[type="file"][aria-label="JSON dosyası seç"]').setInputFiles(dosya)
  await expect(page.getByText('Plan içe alındı.')).toBeVisible()
  await page.goto('/#/destek/basvurular')
  await ready(page)
  await expect(belgeler).toHaveCount(6)
  await expect(belgeler.last()).toContainText('İmza sirküleri')
  await expect(belgeler.last().locator('input')).toBeChecked()

  // Eklenen belge çıkarılabilir. Programın kendi belgesinde çıkarma düğmesi yoktur.
  await expect(kart.getByRole('button', { name: /belgesini listeden çıkarın$/ })).toHaveCount(1)
  // Klavyeyle çıkarınca odak kaybolmaz. Odak belge başlığına geçer ve ekran sonucu söyler.
  await kart.getByRole('button', { name: '“İmza sirküleri” belgesini listeden çıkarın' }).focus()
  await page.keyboard.press('Enter')
  await expect(belgeler).toHaveCount(5)
  await expect(kart.getByRole('heading', { level: 4, name: 'Belgeler' })).toBeFocused()
  await expect(kart.getByText('“İmza sirküleri” listeden çıkarıldı.')).toBeVisible()
})

test('ortak belge havuzu başvurulara kendiliğinden geçmez, süreli belgede uyarı çıkar ve dışa aktarmada kalır', async ({ page, hasTouch }, info) => {
  await openDemo(page, hasTouch)
  const once = await planOku(page)
  const main = page.getByRole('main')
  for (const id of ['tubitak1507', 'kgf']) {
    await page.goto(`/#/destek/${id}`)
    await ready(page)
    await main.getByRole('button', { name: 'Başvuru listeme ekle' }).click()
    await main.getByRole('button', { name: 'Evet', exact: true }).click()
    await expect(main.getByText('Program başvuru listenize eklendi.')).toBeVisible()
  }

  // Havuzda iki belge hazır işaretlenir. Vergi borcu yazısı süreli bir belgedir.
  await page.goto('/#/destek/belgeler')
  await ready(page)
  await expect(main.getByRole('heading', { level: 2, name: 'Hazır belgelerinizi işaretleyin' })).toBeVisible()
  const sicil = main.locator('.dt-belgeler-liste li', { has: page.getByText('Ticaret Sicil Gazetesi', { exact: true }) })
  const vergi = main.locator('.dt-belgeler-liste li', { has: page.getByText('Vergi borcu yoktur yazısı', { exact: true }) })
  await sicil.locator('.ant-checkbox-wrapper').click()
  await expect(sicil.locator('.ant-checkbox-wrapper input')).toBeChecked()
  await expect(sicil.locator('.ant-picker')).toHaveCount(0)
  await vergi.locator('.ant-checkbox-wrapper').click()
  await expect(vergi.getByText('Belgenin geçerlilik tarihini yazın. Tarihi belgenin üstünde okuyun.')).toBeVisible()
  await vergi.locator('.ant-picker').click()
  await page.locator('.ant-picker-dropdown:visible td[title="2026-11-05"]').click()
  await expect(vergi.getByText('Belgenin geçerlilik tarihi geçti. Belgeyi yenileyin.')).toBeVisible()
  await denetle(page, 'belge havuzu')
  await kanit(page, info, 'belge-havuzu')

  // Başvurulara havuzdaki belgeler eklenir. Havuzdaki işaret başvuruya geçmez.
  await page.goto('/#/destek/basvurular')
  await ready(page)
  const a = main.locator('.dt-basvuru', { hasText: '1507 KOBİ Ar-Ge Başlangıç Destek Programı' })
  const b = main.locator('.dt-basvuru', { hasText: 'Kredi Garanti Fonu' })
  const ekle = async (kart: typeof a, ad: string) => {
    await secenekSec(page, kart.locator('.dt-basvuru-ekle-belge .ant-select'), ad)
    await kart.getByRole('button', { name: 'Belgeyi ekleyin' }).click()
    await expect(kart.getByText(`“${ad}” belge listesine eklendi.`)).toBeVisible()
  }
  await ekle(a, 'Ticaret Sicil Gazetesi')
  await ekle(a, 'Vergi borcu yoktur yazısı')
  await ekle(b, 'Ticaret Sicil Gazetesi')
  const aSicil = a.locator('.dt-basvuru-belgeler li', { hasText: 'Ticaret Sicil Gazetesi' })
  const bSicil = b.locator('.dt-basvuru-belgeler li', { hasText: 'Ticaret Sicil Gazetesi' })
  await expect(aSicil.locator('.ant-checkbox-wrapper input')).not.toBeChecked()
  await expect(bSicil.locator('.ant-checkbox-wrapper input')).not.toBeChecked()
  await expect(a.locator('.dt-basvuru-belgeler li', { hasText: 'Vergi borcu yoktur yazısı' })).toContainText('Belgenin geçerlilik tarihi geçti. Belgeyi yenileyin.')

  // Kişi belgeyi yalnız bir başvuruda kullanacağını söyler. Öteki başvuru değişmez.
  // Klavyeyle basılır. Düğme kaybolunca odak aynı satırdaki işaret kutusuna geçer.
  await aSicil.getByRole('button', { name: 'Bu belgeyi kullanacağım (Ticaret Sicil Gazetesi)' }).focus()
  await page.keyboard.press('Enter')
  await expect(aSicil.locator('.ant-checkbox-wrapper input')).toBeChecked()
  await expect(aSicil.locator('.ant-checkbox-wrapper input')).toBeFocused()
  await expect(aSicil.getByRole('button', { name: /kullanacağım$/ })).toHaveCount(0)
  await expect(bSicil.locator('.ant-checkbox-wrapper input')).not.toBeChecked()
  await expect(bSicil.getByRole('button', { name: 'Bu belgeyi kullanacağım (Ticaret Sicil Gazetesi)' })).toBeVisible()
  await denetle(page, 'havuz önerisi')
  await kanit(page, info, 'havuz-onerisi')

  await page.reload()
  await ready(page)
  await expect(aSicil.locator('.ant-checkbox-wrapper input')).toBeChecked()
  await expect(bSicil.locator('.ant-checkbox-wrapper input')).not.toBeChecked()
  expect(await planOku(page)).toEqual(once)

  // Dışa aktarma havuzu taşır.
  await page.goto('/#/')
  await ready(page)
  const indirme = page.waitForEvent('download')
  await activate(page, page.getByRole('button', { name: `JSON indir: ${DEMO_ADI}` }), hasTouch)
  const dosya = info.outputPath('plan.json')
  await (await indirme).saveAs(dosya)
  const paket = JSON.parse(readFileSync(dosya, 'utf8'))
  expect((paket.modules.destek.entries as [string, unknown][]).find(([k]) => k === 'belgeHavuzu')?.[1]).toEqual({ v: 1, belgeler: { k1: { hazir: true }, k6: { hazir: true, gecerlilik: '2026-11-05' } } })
})

test('programın hazır ortak belgesi başvuruda açık onay bekler ve DYS ekleri görünür', async ({ page, hasTouch }) => {
  await openDemo(page, hasTouch)
  const main = page.getByRole('main')
  await page.goto('/#/destek/belgeler')
  await ready(page)
  const sicil = main.getByRole('listitem').filter({ has: page.getByText('Ticaret Sicil Gazetesi', { exact: true }) })
  await sicil.locator('.ant-checkbox-wrapper').click()

  for (const id of ['kosgebIsKurma', 'kosgebGirisimciA', 'tb10962Atilim']) {
    await page.goto(`/#/destek/${id}`)
    await ready(page)
    if (id === 'tb10962Atilim') {
      await expect(main.getByRole('link', { name: /EK C-2.*Yeni sekmede açılır/ })).toBeVisible()
      await denetle(page, 'programın DYS ekleri')
    }
    await main.getByRole('button', { name: 'Başvuru listeme ekle' }).click()
    await main.getByRole('button', { name: 'Evet', exact: true }).click()
    await expect(main.getByText('Program başvuru listenize eklendi.')).toBeVisible()
  }

  await page.goto('/#/destek/basvurular')
  await ready(page)
  const kutular = main.getByRole('checkbox', { name: 'Ticaret Sicil Gazetesi', exact: true })
  const oneriler = main.getByRole('button', { name: 'Bu belgeyi kullanacağım (Ticaret Sicil Gazetesi)' })
  await expect(kutular).toHaveCount(2)
  await expect(kutular.first()).not.toBeChecked()
  await expect(kutular.last()).not.toBeChecked()
  await expect(oneriler).toHaveCount(2)
  await oneriler.first().click()
  await expect(kutular.first()).toBeChecked()
  await expect(kutular.last()).not.toBeChecked()
  await expect(main.getByRole('link', { name: /EK C-2.*Yeni sekmede açılır/ })).toBeVisible()
  await denetle(page, 'başvurunun DYS ekleri ve belge önerisi')
  await page.reload()
  await ready(page)
  await expect(kutular.first()).toBeChecked()
  await expect(kutular.last()).not.toBeChecked()
})
