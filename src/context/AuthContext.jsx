import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

const DEFAULT_USER = {
  id: 1,
  name: 'Admin User',
  email: 'admin@mathanbank.com',
  role: 'Administrator',
  avatarInitials: 'AU',
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('mathan_user')
    return saved ? JSON.parse(saved) : DEFAULT_USER
  })

  const login = (userData) => {
    setUser(userData)
    localStorage.setItem('mathan_user', JSON.stringify(userData))
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('mathan_user')
    localStorage.removeItem('mathan_token')
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
