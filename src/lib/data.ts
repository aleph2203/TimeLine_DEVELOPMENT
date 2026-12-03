import { useEffect, useRef, useState } from 'react'
import { ApiError } from '../../shared/api.js'

export interface QueryResult<T> {
  data: T | null
  loading: boolean
  error: string | null
  reload: () => void
  setData: (updater: T | ((current: T | null) => T | null)) => void
}

export function toMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error) return error.message
  return 'Đã xảy ra lỗi không xác định.'
}

export function useApiQuery<T>(
  factory: () => Promise<T>,
  deps: unknown[] = [],
  options: { enabled?: boolean } = {},
): QueryResult<T> {
  const enabled = options.enabled !== false
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(enabled)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)
  const factoryRef = useRef(factory)
  factoryRef.current = factory
  const depKey = JSON.stringify(deps)

  useEffect(() => {
    if (!enabled) {
      setLoading(false)
      return
    }
    let alive = true
    setLoading(true)
    setError(null)
    factoryRef
      .current()
      .then((result) => {
        if (alive) {
          setData(result)
          setLoading(false)
        }
      })
      .catch((err) => {
        if (alive) {
          setError(toMessage(err))
          setLoading(false)
        }
      })
    return () => {
      alive = false
    }
  }, [enabled, version, depKey])

  return {
    data,
    loading,
    error,
    reload: () => setVersion((value) => value + 1),
    setData: (updater) =>
      setData((current) =>
        typeof updater === 'function'
          ? (updater as (value: T | null) => T | null)(current)
          : updater,
      ),
  }
}

export function useAsyncAction() {
  const [pending, setPending] = useState(false)
  const run = async <T,>(operation: () => Promise<T>): Promise<T> => {
    setPending(true)
    try {
      return await operation()
    } finally {
      setPending(false)
    }
  }
  return { pending, run }
}
