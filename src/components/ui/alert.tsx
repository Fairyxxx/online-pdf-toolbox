import * as React from 'react'
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

const styles = {
  info: { box: 'border-border bg-muted text-foreground', icon: Info, tone: 'text-muted-foreground' },
  success: { box: 'border-success/30 bg-success-soft text-foreground', icon: CheckCircle2, tone: 'text-success' },
  warning: { box: 'border-warning/35 bg-warning-soft text-foreground', icon: AlertTriangle, tone: 'text-warning' },
  danger: { box: 'border-danger/30 bg-danger-soft text-foreground', icon: XCircle, tone: 'text-danger' },
} as const

export function Alert({
  tone = 'info',
  title,
  children,
  className,
}: {
  tone?: keyof typeof styles
  title?: string
  children?: React.ReactNode
  className?: string
}) {
  const { box, icon: Icon, tone: iconTone } = styles[tone]
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn('flex gap-3 rounded-lg border p-3.5 text-sm', box, className)}
    >
      <Icon className={cn('mt-0.5 size-4 shrink-0', iconTone)} aria-hidden />
      <div className="min-w-0 flex-1">
        {title ? <p className="font-medium">{title}</p> : null}
        {children ? <div className="text-muted-foreground [&:not(:first-child)]:mt-1">{children}</div> : null}
      </div>
    </div>
  )
}
