/**
 * 浏览器端到端验证（puppeteer-core + 系统 Edge/Chrome）。
 * 覆盖：首页渲染、合并流程、水印流程（含页码范围）、拆分预览。
 * 运行：node scripts/e2e-smoke.mjs
 */
import puppeteer from 'puppeteer-core'
import { existsSync } from 'node:fs'

const BASE = 'http://localhost:3211'
const TEST_DIR = 'C:/Users/LYT/Desktop/text/workboddy/在线 PDF 工具箱/.test-pdf'
const SHOT_DIR = 'C:/Users/LYT/Desktop/text/workboddy/在线 PDF 工具箱/.test-pdf'
const EXE = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].find((p) => existsSync(p))

let failures = 0
const check = (name, cond, extra = '') => {
  if (cond) console.log(`  ✓ ${name}`)
  else {
    failures++
    console.error(`  ✗ ${name} ${extra}`)
  }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const browser = await puppeteer.launch({
  executablePath: EXE,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu'],
})

try {
  const page = await browser.newPage()
  const consoleErrors = []
  page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()))
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`))
  await page.setViewport({ width: 1440, height: 900 })

  // ---------- 1. 首页 ----------
  console.log('· 首页')
  await page.goto(BASE, { waitUntil: 'networkidle0', timeout: 30000 })
  const title = await page.title()
  check('title 正确', title.includes('PDF 工具箱'))
  const toolCards = await page.$$eval('a[href^="/tools/"]', (els) => els.length)
  check('工具卡片渲染', toolCards >= 6, `实际 ${toolCards}`)
  await page.screenshot({ path: `${SHOT_DIR}/e2e-01-home.png` })

  // ---------- 2. 合并 ----------
  console.log('· 合并流程')
  await page.goto(`${BASE}/tools/merge`, { waitUntil: 'networkidle0', timeout: 30000 })
  const fileInput = await page.$('input[type=file]')
  await fileInput.uploadFile(`${TEST_DIR}/ReportA.pdf`, `${TEST_DIR}/ContractB.pdf`)
  await page.waitForFunction(
    () => document.body.textContent.includes('待合并文件'),
    { timeout: 10000 },
  )
  const fileCount = await page.$$eval('button[aria-label^="移除 "]', (els) => els.length)
  check('两个文件进入列表', fileCount === 2, `实际 ${fileCount}`)
  const mergeBtn = await page.waitForFunction(
    () => {
      const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('合并这 2 个文件'))
      return btn && !btn.disabled ? btn : false
    },
    { timeout: 10000 },
  )
  await mergeBtn.click()
  await page.waitForFunction(() => document.body.textContent.includes('处理完成'), { timeout: 30000 })
  check('合并成功提示出现', true)
  await page.screenshot({ path: `${SHOT_DIR}/e2e-02-merge.png` })

  // ---------- 3. 水印（含页码范围） ----------
  console.log('· 水印流程')
  await page.goto(`${BASE}/tools/watermark`, { waitUntil: 'networkidle0', timeout: 30000 })
  const wmInput = await page.$('input[type=file]')
  await wmInput.uploadFile(`${TEST_DIR}/ReportA.pdf`)
  await page.waitForFunction(() => !!document.querySelector('#wm-pages'), { timeout: 15000 })
  check('「应用到页面」输入框出现', true)
  // 等预览加载完成（pageCount 就绪）再填页码，避免时序问题
  await page.waitForFunction(
    () => document.body.textContent.includes('共 2 页'),
    { timeout: 15000 },
  )
  await page.type('#wm-pages', '1-1')
  const tip = await page.$eval('#wm-pages + p', (el) => el.textContent)
  check('页码提示正确', tip.includes('1 页'), `实际 "${tip}"`)
  const addBtn = await page.waitForFunction(
    () => {
      const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('添加水印'))
      return btn && !btn.disabled ? btn : false
    },
    { timeout: 10000 },
  )
  await addBtn.click()
  await page.waitForFunction(() => document.body.textContent.includes('处理完成'), { timeout: 30000 })
  const wmNote = await page.evaluate(() => document.body.textContent.match(/已给 \d+ 页加上水印[^)]*/)?.[0] ?? '')
  check('只给指定页加水印', wmNote.includes('1 页'), `实际 "${wmNote}"`)
  await page.screenshot({ path: `${SHOT_DIR}/e2e-03-watermark.png` })

  // ---------- 4. 拆分预览 ----------
  console.log('· 拆分流程')
  await page.goto(`${BASE}/tools/split`, { waitUntil: 'networkidle0', timeout: 30000 })
  const spInput = await page.$('input[type=file]')
  await spInput.uploadFile(`${TEST_DIR}/ContractB.pdf`)
  await page.waitForFunction(() => !!document.querySelector('button[aria-label="第 1 页"]'), { timeout: 20000 })
  const thumbCount = await page.$$eval('button[role="checkbox"]', (els) => els.length)
  check('缩略图渲染 3 页', thumbCount === 3, `实际 ${thumbCount}`)
  // 切到「逐页拆分」产生多文件输出，同时验证 ZIP 打包按钮
  const everyBtn = await page.waitForFunction(
    () => [...document.querySelectorAll('button[role="radio"]')].find((b) => b.textContent.includes('逐页拆分')) ?? false,
    { timeout: 10000 },
  )
  await everyBtn.click()
  const runBtn = await page.waitForFunction(
    () => {
      const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('拆成 3 个单页文件'))
      return btn && !btn.disabled ? btn : false
    },
    { timeout: 10000 },
  )
  await runBtn.click()
  await page.waitForFunction(() => document.body.textContent.includes('处理完成'), { timeout: 30000 })
  check('逐页拆分成功', true)
  // 多文件结果应有「打包 ZIP 下载」按钮
  const zipBtn = await page.waitForFunction(
    () => [...document.querySelectorAll('button')].find((b) => b.textContent.includes('打包 ZIP 下载')) ?? false,
    { timeout: 10000 },
  )
  check('ZIP 打包按钮出现', !!zipBtn)
  const resultFileCount = await page.$$eval('button[aria-label^="下载 "]', (els) => els.length)
  check('3 个结果文件', resultFileCount === 3, `实际 ${resultFileCount}`)
  await page.screenshot({ path: `${SHOT_DIR}/e2e-04-split.png` })

  // ---------- 4.5 合并页拖拽排序能力（手柄出现） ----------
  console.log('· 合并页拖拽能力')
  await page.goto(`${BASE}/tools/merge`, { waitUntil: 'networkidle0', timeout: 30000 })
  const mgInput = await page.$('input[type=file]')
  await mgInput.uploadFile(`${TEST_DIR}/ContractB.pdf`, `${TEST_DIR}/ReportA.pdf`)
  await page.waitForFunction(() => document.body.textContent.includes('待合并文件'), { timeout: 10000 })
  const grip = await page.$('[aria-hidden] svg, [aria-hidden]')
  const draggableItems = await page.$$eval('li[draggable="true"]', (els) => els.length)
  check('文件项可拖拽', draggableItems === 2, `实际 ${draggableItems}`)

  // ---------- 5. 控制台错误检查 ----------
  const realErrors = consoleErrors.filter((e) => !e.includes('favicon'))
  check('无控制台错误', realErrors.length === 0, realErrors.slice(0, 3).join(' | '))

  console.log(failures === 0 ? '\nE2E 全部通过 ✅' : `\nE2E ${failures} 项失败 ❌`)
  process.exit(failures === 0 ? 0 : 1)
} finally {
  await browser.close()
}
