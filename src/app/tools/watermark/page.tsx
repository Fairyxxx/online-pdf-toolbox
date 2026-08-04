import type { Metadata } from 'next'
import { ToolShell } from '@/components/pdf/tool-shell'
import { WatermarkTool } from '@/components/tools/watermark-tool'
import { getTool } from '@/lib/tools'

const tool = getTool('watermark')!

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
  alternates: { canonical: '/tools/watermark' },
}

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <WatermarkTool />
    </ToolShell>
  )
}
