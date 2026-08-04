import type { Metadata } from 'next'
import { ToolShell } from '@/components/pdf/tool-shell'
import { MergeTool } from '@/components/tools/merge-tool'
import { getTool } from '@/lib/tools'

const tool = getTool('merge')!

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
  alternates: { canonical: '/tools/merge' },
}

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <MergeTool />
    </ToolShell>
  )
}
