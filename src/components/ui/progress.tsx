import { cn } from '@/lib/utils'

interface ProgressProps {
  value: number
  className?: string
  label?: string
  indeterminate?: boolean
}

export function Progress({ value, className, label, indeterminate = false }: ProgressProps) {
  const clamped = Math.min(100, Math.max(0, value))
  return (
    <div
      role="progressbar"
      aria-valuenow={indeterminate ? undefined : Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? '处理进度'}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-muted', className)}
    >
      <div
        className={cn(
          'h-full rounded-full bg-primary transition-[width] duration-300 ease-out',
          indeterminate &&
            'w-1/3 animate-shimmer bg-[linear-gradient(90deg,transparent,var(--color-primary),transparent)] bg-[length:200%_100%]',
        )}
        style={indeterminate ? undefined : { width: `${clamped}%` }}
      />
    </div>
  )
}
