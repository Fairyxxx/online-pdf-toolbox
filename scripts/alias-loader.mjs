// 仅用于 Node 直接运行项目 TS 代码（如引擎冒烟测试）：
// 1) 把 `@/xxx` 别名解析为 `<root>/src/xxx`
// 2) 本地无扩展名的导入（含相对路径）补全为 .ts（Node strip-types 要求显式扩展名）
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

function tryWithExt(target, exts) {
  for (const ext of exts) {
    const candidate = target + ext
    if (existsSync(fileURLToPath(candidate))) return candidate
  }
  return null
}

export async function resolve(specifier, context, nextResolve) {
  let target = specifier
  if (specifier.startsWith('@/')) {
    target = new URL('../src/' + specifier.slice(2), import.meta.url).href
  } else if ((specifier.startsWith('./') || specifier.startsWith('../')) && context.parentURL) {
    target = new URL(specifier, context.parentURL).href
  }
  if (target.startsWith('file://') && !/\.[a-zA-Z0-9]+$/.test(target)) {
    const withExt = tryWithExt(target, ['.ts', '.tsx', '.mjs', '.js'])
    if (withExt) return nextResolve(withExt, context)
  }
  return nextResolve(target, context)
}
