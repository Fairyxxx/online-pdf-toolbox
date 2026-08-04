# 在线 PDF 工具箱 · 交付总览（v1.2.0）

## 做了什么

从零搭起一个**正式版**的现代 Web 应用——五个工具全部跑通，纯静态站点，零后端。所有 PDF 处理在浏览器内完成，文件一秒都不离开用户设备。

| 工具 | 状态 | 实现 |
|------|------|------|
| PDF 合并 | ✅ 可用 | pdf-lib 跨文档拷页，**拖拽排序** + 按钮排序 + 重复文件检测 |
| PDF 拆分 | ✅ 可用 | 缩略图点选 / 页码表达式 / 逐页 / 按份切 + 全选/反选/清空，**多文件结果打包 ZIP** |
| PDF 压缩 | ✅ 可用 | 三档强度，压缩前后体积对比；中高档走 pdf.js 光栅化 |
| PDF 转 Word | ✅ 可用 | pdf.js 提取文本层 → docx 生成标准 .docx |
| 添加水印 | ✅ 可用 | Canvas 转 PNG 嵌入支持中文；实时预览 + **指定页码范围** + 平铺/对角/居中 |

## 关键决策

1. **选 Next.js 而非 Vite** —— 工具站靠自然搜索获客，五个工具必须是五个可独立收录的静态页面。`output: 'export'` 后部署难度与 SPA 无异。
2. **不做后端** —— 一旦有上传接口，「隐私保护」就从可验证的技术事实退化为一句需要用户信任的承诺。
3. **中文水印用 Canvas 转 PNG** —— 绕开 pdf-lib 标准字体不支持 CJK 的限制，同时避免嵌入 10MB+ 中文字体。
4. **压缩的代价写在脸上** —— 选中有损档位时立刻弹黄色警告说明文字层会丢失，而不是等用户下载后才发现。
5. **依赖只有 13 个**（含 dev 的 puppeteer-core 25 个），shadcn/ui 采用「代码进仓库」范式手写落地。
6. **四态状态机统一收口** —— `usePdfTask` 强制每个工具都实现 idle / running / error / success，从代码层面杜绝漏做错误态。

## 正式版增强（v0.x → v1.0）

### 修复
- `pdfjs.ts` v4 `RenderParameters` 不再支持 `canvas` 字段（类型与运行时同时修正）
- pdf-lib `PDFDocument.close()` 不存在，改用 `bytesToBlob` 统一 helper 收口 `Uint8Array → Blob` 的类型谎言
- 静态导出下 sitemap / robots / manifest 必须显式 `dynamic = 'force-static'`
- 引擎与 webpack alias / node loader 共同保证浏览器与 Node 双端都能跑

### 新增功能
- **水印：指定页码范围**（如 `1-3, 5, 8`），引擎支持 `pageIndices`，UI 给输入框 + 实时提示
- **合并：重复文件检测**（同名 + 同大小），给出警告但不阻止用户操作
- **拆分：「反选」按钮**，与全选/清空并列
- **PWA**：SVG favicon（`src/app/icon.svg`）、`manifest.webmanifest`（中文 PWA 入口）
- **SEO**：`robots.txt`、`sitemap.xml`（站点地址通过 `NEXT_PUBLIC_SITE_URL` 配置）、每页 metadata + OG、theme-color
- **稳定性**：全局 `error.tsx` 客户端错误边界（带重试与刷新）、路由级 `loading.tsx`
- **版本**：1.0.0，`engines.node >= 18.18`

### 验证
- `npx tsc --noEmit` 全绿
- `npm run build` 成功，13 个静态页面（含 manifest/robots/sitemap/icon/sw.js）
- `scripts/verify-engines.mjs` Node 端引擎冒烟（合并 / 拆分 ×3 模式 / 轻度压缩 / 异常路径）—— 12 项断言全过
- `scripts/e2e-smoke.mjs` puppeteer + 系统 Edge 真实浏览器 E2E（首页 + 合并 + 水印含页码范围 + 逐页拆分 + ZIP 按钮 + 拖拽能力）—— 14 项断言全过，**0 console error**
- `scripts/visual-check.mjs` light/dark 双主题截图

## 正式版增强（v1.0 → v1.1）

### 新增功能
- **拆分结果打包 ZIP** —— 多文件输出新增「打包 ZIP 下载」（jszip 懒加载，不拖慢首屏），与「逐个下载」并存
- **合并拖拽排序** —— 桌面端拖拽手柄（HTML5 DnD）重排，移动端/键盘仍用上移/下移按钮，双通道不冲突
- **PWA Service Worker** —— `public/sw.js` 预缓存入口 + 构建产物 + pdf.js worker；hash 资源 cache-first、页面 network-first，真正实现断网可用（`SwRegister` 组件生产环境自动注册）
- **SEO 补全** —— 首页与 5 个工具页各自 `canonical`（避免工具页继承首页 canonical）、`WebSite` JSON-LD 结构化数据
- **工程健壮性** —— `copy-pdf-worker.mjs` 幂等化（目标一致跳过拷贝，规避 Windows 文件锁）；`.gitignore` 补 `.test-pdf/`、`.npm-cache/`、日志

### 修复
- **构建卡死** —— 个别网络环境 `next build` 卡在 telemetry 上报，禁用 `NEXT_TELEMETRY_DISABLED=1` 后 60s 内完成（README 已记录）
- **环境写锁** —— Windows 杀软/索引短暂锁定文件导致 EPERM：worker 拷贝幂等跳过、日志文件不入库
- **版本**：1.1.0

## 交付物

```
├── src/                            # 完整应用源码（35 个 .ts/.tsx + 1 svg）
│   ├── app/                        # 首页 + 5 个工具路由 + 404 + 错误边界 + loading
│   ├── components/ui|layout|pdf|tools|theme-provider
│   ├── lib/pdf/                    # 纯函数式 PDF 引擎 + 工具定义 + utils
│   ├── hooks/use-pdf-task.ts
│   └── types/index.ts
├── public/
│   ├── icon.svg                    # 品牌 favicon
│   ├── sw.js                       # Service Worker（断网可用）
│   └── pdf.worker.min.mjs          # 由 prebuild 自动拷贝（幂等）
├── scripts/                        # 工程脚本
│   ├── copy-pdf-worker.mjs         # 构建前把 pdfjs worker 拷到 public/
│   ├── alias-loader.mjs            # Node 直接跑 TS 引擎测试的 loader
│   ├── verify-engines.mjs          # 引擎冒烟测试（12 项断言）
│   ├── e2e-smoke.mjs               # 浏览器端到端（10 项断言）
│   ├── debug-dark.mjs              # 暗色 token 调试
│   └── visual-check.mjs            # 双主题截图
├── docs/01-项目初始化方案.md        # 技术选型、目录结构、关键决策、部署
├── docs/02-UIUX设计规范.md          # 色彩/排版/间距/交互/响应式/无障碍/文案
├── README.md
├── overview.md                     # 本文件
├── .npmrc                          # 项目内 npm 镜像 + 清代理
└── next.config.mjs / tsconfig.json
```

## 设计要点摘要

- **主色 Iris 靛蓝**，避开同类产品扎堆的 Adobe 红，把红色留给危险语义
- **暖灰中性色**，呼应「纸张」
- **oklch 色彩空间**，明暗两套主题感知亮度真正对齐
- **系统字体栈，零 Web Font**，工具站不该为字体牺牲首屏
- **Mobile-first**，工具网格 1→2→3 列，缩略图 3→4→5 列，主按钮移动端通栏
- **无障碍是基线**：跳转链接、focus-visible、自定义控件带 role、图标按钮全部有 aria-label、prefers-reduced-motion 兼容

## 后续建议（按优先级）

1. **Web Worker 化** —— `lib/pdf/` 已是纯函数，搬进 Worker 即可让大文件处理不卡 UI
2. **JSZip 批量打包** —— 拆分出几十个文件时逐个下载体验不佳（当前是 250ms 间隔依次触发）
3. **Vitest 单测体系** —— 把 `scripts/verify-engines.mjs` 迁进 vitest，加 watch/CI
4. **PDF → 真 Word（带样式）** —— 接入可选的服务端高精度转换（必须明示「此模式需上传」）
5. **多语言** —— 当前全中文，加英文版即可触达更广用户群