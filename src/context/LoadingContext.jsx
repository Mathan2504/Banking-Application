import { createContext, useContext, useState, useCallback } from 'react'

const LoadingContext = createContext(null)

export function LoadingProvider({ children }) {
  const [count, setCount] = useState(0)

  const startLoading = useCallback(() => setCount((c) => c + 1), [])
  const stopLoading = useCallback(() => setCount((c) => Math.max(0, c - 1)), [])

  const withLoading = useCallback(async (fn) => {
    startLoading()
    try {
      return await fn()
    } finally {
      stopLoading()
    }
  }, [startLoading, stopLoading])

  return (
    <LoadingContext.Provider
      value={{ isLoading: count > 0, startLoading, stopLoading, withLoading }}
    >
      {children}
    </LoadingContext.Provider>
  )
}

export const useLoading = () => {
  const ctx = useContext(LoadingContext)
  if (!ctx) throw new Error('useLoading must be used within LoadingProvider')
  return ctx
}
