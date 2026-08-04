/**
 * 视觉验证：在 light 主题下截图首页 + 合并流程，确认视觉无问题。
 */
import puppeteer from 'puppeteer-core'
import { existsSync } from 'node:fs'

const BASE = 'http://localhost:3210'
const TEST_DIR = 'C:/Users/LYT/Desktop/text/workboddy/在线 PDF 工具箱/.test-pdf'
const SHOT_DIR = 'C:/Users/LYT/Desktop/text/workboddy/在线 PDF 工具箱/.test-pdf'
const EXE = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].find((p) => existsSync(p))

const browser = await puppeteer.launch({
  executablePath: EXE,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu'],
})

try {
  const page = await browser.newPage()
  await page.setViewport({ width: 1440, height: 900 })
  // 强制 light 主题
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }])

  // 首页
  await page.goto(BASE, { waitUntil: 'networkidle0' })
  await page.screenshot({ path: `${SHOT_DIR}/vis-home-light.png` })

  // 合并流程：上传后 + 合并成功
  await page.goto(`${BASE}/tools/merge`, { waitUntil: 'networkidle0' })
  const fileInput = await page.$('input[type=file]')
  await fileInput.uploadFile(`${TEST_DIR}/ReportA.pdf`, `${TEST_DIR}/ContractB.pdf`)
  await page.waitForFunction(() => document.body.textContent.includes('待合并文件'))
  await page.screenshot({ path: `${SHOT_DIR}/vis-merge-loaded.png` })
  const runBtn = await page.waitForFunction(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('合并这 2 个文件'))
    return btn && !btn.disabled ? btn : false
  })
  await runBtn.click()
  await page.waitForFunction(() => document.body.textContent.includes('处理完成'))
  await page.screenshot({ path: `${SHOT_DIR}/vis-merge-done.png` })

  // 水印流程：参数面板完整
  await page.goto(`${BASE}/tools/watermark`, { waitUntil: 'networkidle0' })
  const wmInput = await page.$('input[type=file]')
  await wmInput.uploadFile(`${TEST_DIR}/ReportA.pdf`)
  await page.waitForFunction(() => !!document.querySelector('#wm-pages'))
  await page.waitForFunction(() => document.body.textContent.includes('共 2 页'))
  await page.screenshot({ path: `${SHOT_DIR}/vis-watermark-form.png`, fullPage: false })

  // dark 主题下也截一张对比
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }])
  await page.goto(BASE, { waitUntil: 'networkidle0' })
  await page.screenshot({ path: `${SHOT_DIR}/vis-home-dark.png` })

  console.log('截图完成')
} finally {
  await browser.close()
}