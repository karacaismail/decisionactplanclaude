import { expect, test, type Page } from '@playwright/test'

async function readable(page: Page, scope: string) {
  const result = await page.locator(scope).evaluateAll((sections) => ({
    overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    small: sections.flatMap((section) => [...section.querySelectorAll('*')])
      .filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim()))
      .filter((el) => parseFloat(getComputedStyle(el).fontSize) < 14)
      .map((el) => el.textContent),
    clipped: sections.flatMap((section) => [...section.querySelectorAll('dt, dd, p, h3, a')])
      .filter((el) => el.scrollWidth > el.clientWidth + 1)
      .map((el) => el.textContent),
  }))
  expect(result).toEqual({ overflow: false, small: [], clipped: [] })
}

test('kart ve panel kaynakla kanıtı ayırır, dar ekranda okunur', async ({ page, browserName }, testInfo) => {
  const requests: string[] = []
  page.on('request', (r) => requests.push(r.url()))
  await page.goto('/#/yontemler')
  const search = page.locator('#yontem-ara')
  await search.fill('VRIO')
  const card = page.locator('.method-card')
  await expect(card).toHaveCount(1)
  await expect(card.getByRole('heading', { name: 'Bu yöntem nereden geliyor?' })).toBeVisible()
  await expect(card).toContainText('Jay B. Barney')
  await expect(card).toContainText('1995')
  await expect(card).toContainText('Kaynak bilgisi doğrulandı.')
  await expect(card).toContainText('Orta')
  await readable(page, '.model-origin')
  expect(requests.filter((u) => u.includes('models-howto'))).toEqual([])
  await card.screenshot({ path: testInfo.outputPath('kart.png') })

  const help = card.getByRole('button', { name: 'Nasıl uygulanır' })
  await help.focus()
  /* WebKit bağlantıya varsayılan olarak yalnız Alt ile Tab tuşundan geçer. */
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab')
  const source = card.getByRole('link', { name: 'Kaynak kaydını aç' })
  await expect(source).toBeFocused()
  const focus = await source.evaluate((el) => ({
    mode: document.documentElement.dataset.focusMode,
    visible: el.matches(':focus-visible'),
    outline: getComputedStyle(el).outlineStyle,
    shadow: getComputedStyle(el).boxShadow,
    indicator: getComputedStyle(el, '::before').content,
  }))
  expect(focus.mode).toBe('keyboard')
  expect(focus.visible).toBe(true)
  expect(focus.outline).toBe('none')
  expect(focus.shadow).toBe('none')
  expect(focus.indicator).not.toBe('none')
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
  await expect(help).toBeFocused()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading', { name: 'Bu yöntem nereden geliyor?' })).toBeVisible()
  await expect(dialog).toContainText('Jay B. Barney')
  await expect(dialog.getByRole('heading', { name: 'Nasıl uygulanır' })).toBeVisible()
  expect(requests.some((u) => u.includes('models-howto'))).toBe(true)
  await readable(page, '[role="dialog"] .model-origin')
  const order = await dialog.locator('h2, h3').allTextContents()
  expect(order).toEqual(['VRIO Analizi', 'Nasıl uygulanır', 'Bu yöntem nereden geliyor?'])
  await dialog.locator('.model-origin').scrollIntoViewIfNeeded()
  await dialog.screenshot({ path: testInfo.outputPath('panel.png') })
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(help).toBeFocused()

  // Uzun eser ve yazar adları doğal biçimde sarılır.
  await search.fill('Değer Önerisi Kanvası')
  await expect(card).toHaveCount(1)
  await expect(card).toContainText('Alexander Osterwalder')
  await readable(page, '.model-origin')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  // Yazı tokenları px olduğu için kök boyutu yetmez. Yazı gerçekten iki katına çıkar.
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.evaluate(() => {
    for (const [name, size] of [['--font-body', '32px'], ['--font-helper', '28px'], ['--font-subsection-title', '36px']]) document.documentElement.style.setProperty(name, size)
  })
  await expect(card.locator('.model-origin dd').first()).toHaveCSS('font-size', '32px')
  await readable(page, '.model-origin')
  for (const title of ['Akış (Flow) Modeli', 'Süreç Yeniden Tasarımı (BPR)']) {
    await search.fill(title)
    await expect(card).toHaveCount(1)
    await readable(page, '.model-origin')
  }
  await testInfo.attach('istekler', { body: JSON.stringify(requests, null, 2), contentType: 'application/json' })
})

test('belirsiz kaynak ile karışık araştırma sonuçları açıkça görünür', async ({ page }, testInfo) => {
  await page.goto('/#/yontemler')
  const search = page.locator('#yontem-ara')
  await search.fill('SWOT Analizi')
  const card = page.locator('.method-card')
  await expect(card).toHaveCount(1)
  await expect(card).toContainText('Bu yöntemin kaynağını henüz bulamadık.')
  await expect(card.locator('.model-origin')).not.toContainText('Belirsiz')
  await expect(card.locator('.model-origin')).not.toContainText('Kaynak eser')
  await expect(card).toContainText('Zayıf')
  await expect(card.getByRole('link', { name: 'Kaynak kaydını aç' })).toHaveCount(0)
  await readable(page, '.model-origin')
  await search.fill('Eisenhower Matrisi')
  await expect(card).toHaveCount(1)
  await expect(card.locator('.model-origin')).toContainText('Bu yöntemin kaynağını henüz bulamadık.')
  await expect(card.locator('.model-origin')).not.toContainText('Belirsiz')
  await readable(page, '.model-origin')
  await card.screenshot({ path: testInfo.outputPath('belirsiz.png') })
  await search.fill('Dengeli Karne')
  await expect(card).toHaveCount(1)
  await expect(card).toContainText('Araştırmaların sonuçları birbirini tutmuyor.')
  await expect(card).toContainText('Kaynak bilgisi doğrulandı.')
})
