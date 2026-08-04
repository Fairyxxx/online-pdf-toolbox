import type { Metadata } from 'next'
import { ToolShell } from '@/components/pdf/tool-shell'
import { CompressTool } from '@/components/tools/compress-tool'
import { getTool } from '@/lib/tools'

const tool = getTool('compress')!

export const metadata: Metadata = {
  title: tool.name,
  description: tool.description,
  alternates: { canonical: '/tools/compress' },
}

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <CompressTool />
    </ToolShell>
  )
}
