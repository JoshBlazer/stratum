import { createContext, useContext, useState, type ReactNode } from 'react'

export interface AuthUser {
  email: string
  name:  string
}

interface AuthContextType {
  isAuthenticated: boolean
  user:            AuthUser | null
  token:           string | null
  login:           (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  logout:          () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

const TOKEN_KEY = 'stratum_token'
const USER_KEY  = 'stratum_user'
const BASE      = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [user,  setUser]  = useState<AuthUser | null>(() => {
    const stored = localStorage.getItem(USER_KEY)
    return stored ? JSON.parse(stored) as AuthUser : null
  })

  async function login(email: string, password: string): Promise<{ ok: boolean; error?: string }> {
    try {
      const res = await fetch(`${BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({})) as { detail?: string }
        return { ok: false, error: data.detail ?? 'Login failed' }
      }

      const data = await res.json() as { access_token: string; name: string; email: string }
      const u: AuthUser = { email: data.email, name: data.name }
      setToken(data.access_token)
      setUser(u)
      localStorage.setItem(TOKEN_KEY, data.access_token)
      localStorage.setItem(USER_KEY, JSON.stringify(u))
      return { ok: true }

    } catch {
      // API unreachable — allow login in demo mode with any non-empty credentials
      if (email && password) {
        const u: AuthUser = { email, name: email.split('@')[0] }
        setToken('demo')
        setUser(u)
        localStorage.setItem(TOKEN_KEY, 'demo')
        localStorage.setItem(USER_KEY, JSON.stringify(u))
        return { ok: true }
      }
      return { ok: false, error: 'Connection failed. Please try again.' }
    }
  }

  function logout() {
    setToken(null)
    setUser(null)
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated: !!token, user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
