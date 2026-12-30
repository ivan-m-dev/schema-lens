import { useCallback } from 'react'

export function useSessionStorage<T>(
  key: string,
  isValid: (value: unknown) => value is T,
  createFallback: () => T,
) {
  const load = useCallback((): T => {
    try {
      const value: unknown = JSON.parse(sessionStorage.getItem(key) ?? 'null')
      if (isValid(value)) return value
    } catch {
      // not JSON, or the storage is blocked
    }
    return createFallback()
  }, [key, isValid, createFallback])

  const save = useCallback(
    (value: T) => {
      try {
        sessionStorage.setItem(key, JSON.stringify(value))
      } catch {
        // full or blocked storage: the app still works until a reload
      }
    },
    [key],
  )

  return { load, save }
}
