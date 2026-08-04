import type { Metadata } from 'next'
import { ToolShell } from '@/components/pdf/tool-shell'
import { ToWordTool } from '@/components/tools/to-word-tool'
import { getTool } from '@/lib/tools'

const tool = getTool('to-word')!

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
  alternates: { canonical: '/tools/to-word' },
}

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <ToWordTool />
    </ToolShell>
  )
}
