'use client'

import { useCallback, useState } from 'react'
import type { OutputFile, TaskStatus } from '@/types'

interface TaskState {
  status: TaskStatus
  progress: number
  error: string | null
  outputs: OutputFile[]
  note: string | null
}

const INITIAL: TaskState = {
  status: 'idle',
  progress: 0,
  error: null,
  outputs: [],
  note: null,
}

/**
 * 所有工具页共用的任务状态机。
 * 把 idle / running / error / success 四态收敛到一处，
 * 页面里就不会再出现"忘了处理错误态"这种事。
 */
export function usePdfTask() {
  const [state, setState] = useState<TaskState>(INITIAL)

  const reset = useCallback(() => setState(INITIAL), [])

  const run = useCallback(
    async (
      job: (onProgress: (p: number) => void) => Promise<{ outputs: OutputFile[]; note?: string }>,
    ) => {
      setState({ ...INITIAL, status: 'running' })
      try {
        const { outputs, note } = await job((p) =>
          setState((s) => (s.status === 'running' ? { ...s, progress: p } : s)),
        )
        setState({ status: 'success', progress: 100, error: null, outputs, note: note ?? null })
      } catch (err) {
        setState({
          ...INITIAL,
          status: 'error',
          error: err instanceof Error ? err.message : '处理失败，请换个文件再试试',
        })
      }
    },
    [],
  )

  return { ...state, run, reset }
}
