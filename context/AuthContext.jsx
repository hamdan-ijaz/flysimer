import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { getToken, setToken as persistToken } from '../lib/api/client.js'
import { AuthApi } from '../lib/api/resources.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = getToken()
    if (!token) {
      setLoading(false)
      return
    }
    AuthApi.me()
      .then((res) => setUser(res?.data ?? res))
      .catch((err) => {
        // Only clear a token that the server actually rejected (401) - a
        // network blip, a 5xx, or a request that landed mid-deploy (no
        // `status` at all, since fetch() itself threw rather than returning
        // a response) must not wipe out an otherwise-valid session. This
        // was logging real users out on every transient hiccup.
        if (err?.status === 401) persistToken(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback((token, userData) => {
    persistToken(token)
    setUser(userData)
  }, [])

  const logout = useCallback(async () => {
    try {
      await AuthApi.logout()
    } catch {
      // token already invalid/expired - clear local state regardless
    }
    persistToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
