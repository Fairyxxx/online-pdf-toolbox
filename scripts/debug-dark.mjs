/**
 * 调试：检查 dark 主题下 CSS 变量与元素样式
 */
import puppeteer from 'puppeteer-core'
import { existsSync } from 'node:fs'

const EXE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync)
const browser = await puppeteer.launch({ executablePath: EXE, headless: 'new', args: ['--no-sandbox'] })

try {
  const page = await browser.newPage()
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }])
  await page.goto('http://localhost:3210/', { waitUntil: 'networkidle0' })

  const info = await page.evaluate(() => {
    const cs = getComputedStyle(document.documentElement)
    const body = getComputedStyle(document.body)
    const card = document.querySelector('.bg-card, [class*="bg-card"]')
    const cardCs = card ? getComputedStyle(card) : null
    return {
      htmlClass: document.documentElement.className,
      rootFg: cs.getPropertyValue('--foreground').trim(),
      rootBg: cs.getPropertyValue('--background').trim(),
      rootCard: cs.getPropertyValue('--card').trim(),
      rootCardFg: cs.getPropertyValue('--card-foreground').trim(),
      bodyColor: body.color,
      bodyBg: body.backgroundColor,
      firstCardClass: card?.className ?? null,
      firstCardBg: cardCs?.backgroundColor ?? null,
      firstCardColor: cardCs?.color ?? null,
    }
  })
  console.log(JSON.stringify(info, null, 2))
} finally {
  await browser.close()
}