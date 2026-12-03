import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { api } from '../../shared/api.js'
import type { Role, SafeUser } from '../../shared/api.js'

interface AuthContextValue {
  user: SafeUser | null
  ready: boolean
  login: (email: string, password: string) => Promise<SafeUser>
  register: (payload: { fullName: string; email: string; password: string; classId?: string | null }) => Promise<SafeUser>
  logout: () => Promise<void>
  refresh: () => void
  setUser: (user: SafeUser | null) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SafeUser | null>(() => api.auth.current())
  const [ready] = useState(true)

  const login = useCallback(async (email: string, password: string) => {
    const result = await api.auth.login(email, password)
    setUser(result.user)
    return result.user
  }, [])

  const register = useCallback(
    async (payload: { fullName: string; email: string; password: string; classId?: string | null }) => {
      const created = await api.auth.register(payload)
      const result = await api.auth.login(payload.email, payload.password)
      setUser(result.user ?? created)
      return result.user ?? created
    },
    [],
  )

  const logout = useCallback(async () => {
    await api.auth.logout()
    setUser(null)
  }, [])

  const refresh = useCallback(() => {
    setUser(api.auth.current())
  }, [])

  const value = useMemo(
    () => ({ user, ready, login, register, logout, refresh, setUser }),
    [user, ready, login, register, logout, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth phải dùng bên trong AuthProvider')
  return context
}

export function useRole(): Role | null {
  return useAuth().user?.role ?? null
}
