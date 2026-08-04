# 在线 PDF 工具箱

合并、拆分、压缩、转 Word、加水印 —— 五个高频 PDF 操作，**全部在浏览器里完成，文件不会上传到任何服务器**。

## 快速开始

```bash
npm install
npm run dev        # http://localhost:3000
```

其他命令：

```bash
npm run typecheck  # TypeScript 严格检查
npm run build      # 生产构建，静态导出到 out/
npm start          # 预览生产构建（需先 build）
```

> **国内网络提示**：项目内 `.npmrc` 已把 registry 切到 npmmirror 并清空失效代理，正常执行 `npm install` 即可。
> 若在其它机器遇到长时间无响应，多半是环境 `HTTP_PROXY` 指向了未监听的端口，可临时用 `HTTP_PROXY= HTTPS_PROXY= npm install` 绕过。
> **构建卡住提示**：个别网络环境会卡在 telemetry 上报，可加 `NEXT_TELEMETRY_DISABLED=1 npm run build`。

## 技术栈

Next.js 15 (App Router, 静态导出) · React 19 · TypeScript strict · Tailwind CSS v4 · pdf-lib · pdfjs-dist · docx · jszip · lucide-react

## 功能一览

| 工具 | 实现 | 能力 | 已知限制 |
|------|------|------|---------|
| 合并 | pdf-lib 拷页 | 任意数量文件、**拖拽排序** + 上移/下移、重复文件检测 | 加密文档需先解密 |
| 拆分 | 可视化选页 / 页码表达式 / 逐页 / 按份 | 全选/反选/清空，最多渲染 60 张缩略图，**多文件结果可打包 ZIP 下载** | 超长文档靠后页面仅显示页码 |
| 压缩 | 轻度（结构优化）/ 标准 / 强力（光栅化） | 压缩前后体积与压缩率对比 | 后两档会丢失文字层，UI 已明确提示 |
| 转 Word | pdf.js 提取文本层 + docx 生成 | 还原段落与分页，输出 .docx | 表格/多栏排版无法还原；扫描件需 OCR |
| 水印 | Canvas 转 PNG 后嵌入 | 中文/任意字符、颜色、透明度、角度、平铺/对角/居中、**指定页码范围** | —— 无需嵌入字体 |

## 工程设施（正式版）

- **PWA**：Service Worker（断网可用）+ manifest + SVG 图标，移动端可添加到主屏幕
- **SEO**：robots.txt、sitemap.xml、逐页 metadata、**canonical**、**JSON-LD 结构化数据**、OG 标签（站点地址用 `NEXT_PUBLIC_SITE_URL` 配置）
- **稳定性**：全局错误边界（error.tsx）、路由级 loading、四态任务状态机（idle/running/error/success）
- **无障碍**：语义化标签、aria 属性、键盘导航、focus-visible 焦点环、prefers-reduced-motion
- **响应式**：mobile-first，移动端汉堡菜单，桌面端完整导航
- **明暗双主题**：跟随系统，可手动切换，oklch 色彩体系

## 文档

- [项目初始化方案](./docs/01-项目初始化方案.md) —— 技术选型、目录结构、关键决策
- [UI/UX 设计规范](./docs/02-UIUX设计规范.md) —— 色彩、排版、交互、响应式、无障碍

## 测试

```bash
node scripts/verify-engines.mjs   # 引擎冒烟（合并/拆分/压缩/异常路径，12 项断言）
node scripts/e2e-smoke.mjs        # 浏览器 E2E（puppeteer-core + 系统 Edge/Chrome，14 项断言）
```

> E2E 依赖一个本地静态服务器：`npx serve out -l 3211`（脚本内置 BASE 指向该端口）。

## 部署

`npm run build` 产出纯静态的 `out/` 目录，丢到 Vercel / Netlify / Cloudflare Pages / 任意对象存储都能跑，无需 Node 运行时。
部署时设置环境变量 `NEXT_PUBLIC_SITE_URL=https://你的域名` 以生成正确的 sitemap、canonical 与 OG 链接。
