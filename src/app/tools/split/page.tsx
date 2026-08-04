import type { Metadata } from 'next'
import { ToolShell } from '@/components/pdf/tool-shell'
import { SplitTool } from '@/components/tools/split-tool'
import { getTool } from '@/lib/tools'

const tool = getTool('split')!

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
  alternates: { canonical: '/tools/split' },
}

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <SplitTool />
    </ToolShell>
  )
}
