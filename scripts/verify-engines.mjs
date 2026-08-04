/**
 * 引擎冒烟测试（Node 环境）：
 * 生成测试 PDF -> 走 merge / split / compress(light) 的真实代码路径，断言结果。
 * 水印与压缩的「光栅化」分支依赖浏览器 Canvas，不在此覆盖。
 */
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import { mergePdfs } from '../src/lib/pdf/merge.ts'
import { extractPages, splitEveryPage, splitByChunk } from '../src/lib/pdf/split.ts'
import { compressPdf } from '../src/lib/pdf/compress.ts'
import { parsePageRanges } from '../src/lib/utils.ts'

let failures = 0
function check(name, cond, extra = '') {
  if (cond) console.log(`  ✓ ${name}`)
  else {
    failures++
    console.error(`  ✗ ${name} ${extra}`)
  }
}

async function makePdf(pages, label) {
  const doc = await PDFDocument.create()
  const font = await doc.embedFont(StandardFonts.Helvetica)
  for (let i = 1; i <= pages; i++) {
    const page = doc.addPage([300, 400])
    page.drawText(`${label} page ${i}`, { x: 40, y: 300, size: 18, font, color: rgb(0.1, 0.1, 0.6) })
  }
  const bytes = await doc.save()
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
}

async function main() {
  console.log('生成测试文件…')
  const a = await makePdf(2, 'A')
  const b = await makePdf(3, 'B')

  console.log('· 合并 2 个文件')
  const merged = await mergePdfs([{ name: 'a.pdf', data: a }, { name: 'b.pdf', data: b }])
  check('输出是 PDF Blob', merged.type === 'application/pdf')
  const mergedDoc = await PDFDocument.load(await merged.arrayBuffer())
  check('合并后共 5 页', mergedDoc.getPageCount() === 5, `实际 ${mergedDoc.getPageCount()}`)

  console.log('· 按范围提取 (2-4)')
  const idx = parsePageRanges('2-4', 5)
  check('页码解析正确', idx.join(',') === '1,2,3')
  const extracted = await extractPages(await merged.arrayBuffer(), idx, 'm')
  check('提取 3 页', extracted[0].pageCount === 3)
  const extDoc = await PDFDocument.load(await extracted[0].blob.arrayBuffer())
  check('提取文件页数一致', extDoc.getPageCount() === 3)

  console.log('· 逐页拆分')
  const every = await splitEveryPage(await merged.arrayBuffer(), 'm')
  check('拆成 5 个文件', every.length === 5, `实际 ${every.length}`)

  console.log('· 按每 2 页切分')
  const chunks = await splitByChunk(await merged.arrayBuffer(), 2, 'm')
  check('得到 3 份', chunks.length === 3, `实际 ${chunks.length}`)

  console.log('· 轻度压缩（保留文字层）')
  const comp = await compressPdf(await merged.arrayBuffer(), 'light')
  check('不经过光栅化', comp.rasterized === false)
  const compDoc = await PDFDocument.load(await comp.blob.arrayBuffer())
  check('压缩后仍是 5 页', compDoc.getPageCount() === 5)

  console.log('· 异常路径')
  let threw = false
  try {
    await mergePdfs([{ name: 'x.pdf', data: a }])
  } catch {
    threw = true
  }
  check('单文件合并抛错', threw)
  threw = false
  try {
    await extractPages(await merged.arrayBuffer(), [], 'm')
  } catch {
    threw = true
  }
  check('空选择提取抛错', threw)

  console.log(failures === 0 ? '\n全部通过 ✅' : `\n${failures} 项失败 ❌`)
  process.exit(failures === 0 ? 0 : 1)
}

main().catch((e) => {
  console.error('脚本异常:', e)
  process.exit(1)
})
