// Genera favicon PNG, apple-touch-icon e immagine Open Graph a partire
// da public/favicon.svg, public/logo-cream.svg e dalla foto hero.
// Uso: NODE_PATH=$(npm root -g) node scripts/gen-meta-images.cjs  (richiede Playwright)
const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')
const pub = path.join(__dirname, '..', 'public')
const svg = fs.readFileSync(path.join(pub, 'favicon.svg'), 'utf8')
const logo = fs.readFileSync(path.join(pub, 'logo-cream.svg'), 'utf8')
const hero = fs.readFileSync(path.join(pub, 'images/brand/hero-1280.webp')).toString('base64')
const anton = fs.readFileSync(path.join(pub, 'fonts/anton-latin.woff2')).toString('base64')
;(async () => {
  const b = await chromium.launch()
  const p = await b.newPage()
  for (const [name, size] of [['favicon-32.png', 32], ['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]) {
    await p.setViewportSize({ width: size, height: size })
    await p.setContent(`<style>html,body{margin:0;background:transparent}svg{width:${size}px;height:${size}px;display:block}</style>${svg}`)
    await p.screenshot({ path: path.join(pub, name), omitBackground: true })
  }
  await p.setViewportSize({ width: 1200, height: 630 })
  await p.setContent(`<style>@font-face{font-family:A;src:url(data:font/woff2;base64,${anton})}
  body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:#111;font-family:A}
  .bg{position:absolute;inset:0;background:url(data:image/webp;base64,${hero}) 60% 55%/cover}
  .sh{position:absolute;inset:0;background:linear-gradient(90deg,#111 0%,rgba(17,17,17,.85) 35%,rgba(17,17,17,0) 70%)}
  h1{position:absolute;left:64px;bottom:58px;margin:0;color:#f5f0e7;font-weight:400;font-size:150px;line-height:.84;text-transform:uppercase}
  h1 span{color:#ff681f;display:block}
  .l{position:absolute;left:64px;top:56px;width:120px}
  </style><div class="bg"></div><div class="sh"></div><div class="l">${logo}</div><h1>Feel the<span>smash.</span></h1>`)
  await p.waitForTimeout(300)
  await p.screenshot({ path: path.join(pub, 'og-image.jpg'), type: 'jpeg', quality: 86 })
  await b.close()
})()
