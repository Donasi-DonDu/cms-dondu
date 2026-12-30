import { useCallback, useEffect, useRef, useState } from 'react'

import { formatError } from '@/shared/lib/api-client'

export type AdminQueryStatus = 'loading' | 'success' | 'error'

interface QueryState<T> {
  key: string
  status: AdminQueryStatus
  data: T | null
  error: string
}

export function useAdminQuery<T>(key: string, loader: () => Promise<T>) {
  const loaderRef = useRef(loader)
  loaderRef.current = loader

  const [tick, setTick] = useState(0)
  const [state, setState] = useState<QueryState<T>>({
    key,
    status: 'loading',
    data: null,
    error: '',
  })

  useEffect(() => {
    let active = true
    setState({ key, status: 'loading', data: null, error: '' })

    loaderRef.current().then(
      (data) => {
        if (!active) return
        setState({ key, status: 'success', data, error: '' })
      },
      (error: unknown) => {
        if (!active) return
        setState({ key, status: 'error', data: null, error: formatError(error) })
      },
    )

    return () => {
      active = false
    }
  }, [key, tick])

  const reload = useCallback(() => setTick((value) => value + 1), [])

  const current = state.key === key

  return {
    data: current ? state.data : null,
    status: current ? state.status : 'loading',
    error: current ? state.error : '',
    isLoading: !current || state.status === 'loading',
    isRefreshing: current && state.status === 'loading' && state.data !== null,
    reload,
  }
}
