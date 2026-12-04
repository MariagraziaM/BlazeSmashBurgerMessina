/* Test end-to-end di fumo (Playwright).
 * Uso: npm run build && npm run preview  (in un altro terminale)
 *      node tests/smoke.cjs [url]
 * Richiede il pacchetto `playwright` installato (globale o locale). */
const { chromium } = require('playwright')
const URL = process.argv[2] || 'http://127.0.0.1:4173/'
const WIDTHS = [360, 390, 768, 1024, 1440, 1920]
let failures = 0
const ok = (cond, msg) => { console.log(`${cond ? '  ✓' : '  ✗'} ${msg}`); if (!cond) failures++ }

;(async () => {
  const browser = await chromium.launch()

  for (const width of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 800 ? 844 : 900 } })
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`))
    await page.goto(URL, { waitUntil: 'networkidle' })
    const h = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < h; y += 600) { await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(40) }
    await page.waitForTimeout(400)
    console.log(`\n[${width}px]`)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    ok(overflow <= 0, `nessun overflow orizzontale (${overflow}px)`)
    ok(errors.length === 0, `console e rete pulite ${errors.length ? JSON.stringify(errors) : ''}`)
    const small = await page.evaluate(() =>
      [...document.querySelectorAll('a[href], button')]
        .filter((el) => el.offsetParent && !el.closest('[hidden]') && !el.classList.contains('skip-link'))
        .map((el) => { const r = el.getBoundingClientRect(); return { t: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) } })
        .filter((r) => r.h < 44 || r.w < 44))
    ok(small.length === 0, `touch target ≥ 44px ${small.length ? JSON.stringify(small.slice(0, 5)) : ''}`)
    const imgs = await page.evaluate(() => [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src))
    ok(imgs.length === 0, `nessuna immagine rotta ${imgs.join(', ')}`)
    await ctx.close()
  }

  // ---- Interazioni (desktop) ----
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  await page.goto(URL, { waitUntil: 'networkidle' })
  console.log('\n[interazioni desktop]')
  const hrefs = await page.evaluate(() => [...document.querySelectorAll('a')].map((a) => a.getAttribute('href')))
  ok(hrefs.every((h) => h && h !== '#'), 'tutti i link hanno una destinazione reale')
  const anchors = hrefs.filter((h) => h.startsWith('#'))
  const missing = await page.evaluate((list) => list.filter((h) => !document.querySelector(h)), [...new Set(anchors)])
  ok(missing.length === 0, `ancore interne esistenti ${missing.join(', ')}`)
  ok(hrefs.includes('tel:+390903694931'), 'link telefono presente')
  for (const host of ['justeat.it', 'deliveroo.it', 'glovoapp.com', 'google.com/maps']) ok(hrefs.some((h) => h.includes(host)), `link ${host}`)

  await page.click('.site-header__nav a[href="#menu"]')
  await page.waitForTimeout(1200)
  const menuTop = await page.evaluate(() => document.getElementById('menu').getBoundingClientRect().top)
  ok(Math.abs(menuTop) < 120, 'la navigazione porta alla sezione Menu')

  await page.click('#menu-tab-hotdog')
  await page.waitForTimeout(700)
  const names = await page.$$eval('.menu__name', (els) => els.map((e) => e.textContent))
  ok(names.length === 4 && names.every((n) => /Dog/.test(n)), `filtro Hot Dog (${names.join(', ')})`)
  await page.focus('#menu-tab-hotdog')
  await page.keyboard.press('ArrowRight')
  ok(await page.$eval('#menu-tab-fritti', (e) => e.getAttribute('aria-selected')) === 'true', 'filtri navigabili con le frecce')

  await page.click('.menu__row')
  await page.waitForSelector('dialog.pd[open]')
  ok(true, 'scheda prodotto aperta')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
  ok(!(await page.$('dialog.pd[open]')), 'scheda prodotto chiusa con Escape')

  await page.locator('#signature').scrollIntoViewIfNeeded()
  const first = await page.$eval('.sig__name', (e) => e.textContent)
  await page.click('button[aria-label="Burger successivo"]')
  await page.waitForTimeout(300)
  const second = await page.$eval('.sig__name', (e) => e.textContent)
  ok(first !== second, `slider: successivo (${first} → ${second})`)
  await page.focus('.sig__tab[aria-selected="true"]')
  await page.keyboard.press('End')
  ok((await page.$eval('.sig__tab[aria-selected="true"]', (e) => e.textContent)).includes('Crispy'), 'slider: tasto Fine')
  await ctx.close()

  // ---- Menu mobile ----
  const m = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })
  const mp = await m.newPage()
  await mp.goto(URL, { waitUntil: 'networkidle' })
  console.log('\n[menu mobile]')
  await mp.click('.site-header__toggle')
  ok(await mp.isVisible('#mobile-menu'), 'menu mobile aperto')
  ok((await mp.getAttribute('.site-header__toggle', 'aria-expanded')) === 'true', 'aria-expanded aggiornato')
  await mp.keyboard.press('Escape')
  ok(!(await mp.isVisible('#mobile-menu')), 'menu mobile chiuso con Escape')
  ok(await mp.evaluate(() => document.activeElement?.classList.contains('site-header__toggle')), 'focus restituito al pulsante')
  await mp.click('.site-header__toggle')
  await mp.click('#mobile-menu a[href="#locale"]')
  await mp.waitForTimeout(1200)
  ok(!(await mp.isVisible('#mobile-menu')), 'il menu si chiude dopo la scelta')
  await m.close()

  await browser.close()
  console.log(failures ? `\n${failures} controlli falliti` : '\nTutti i controlli superati')
  process.exit(failures ? 1 : 0)
})()
