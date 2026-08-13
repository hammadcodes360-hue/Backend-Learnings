import { createContext, useContext, useState, useEffect } from 'react'
import { jwtDecode } from 'jwt-decode'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (token) {
      try {
        const decoded = jwtDecode(token)
        const now = Date.now() / 1000
        if (decoded.exp && decoded.exp > now) {
          setUser(decoded)
          setIsAuthenticated(true)
        } else {
          localStorage.removeItem('accessToken')
        }
      } catch {
        localStorage.removeItem('accessToken')
      }
    }
  }, [])

  const login = (token) => {
    localStorage.setItem('accessToken', token)
    try {
      const decoded = jwtDecode(token)
      setUser(decoded)
      setIsAuthenticated(true)
    } catch {
      // ignore
    }
  }

  const logout = () => {
    localStorage.removeItem('accessToken')
    setUser(null)
    setIsAuthenticated(false)
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuthContext() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider')
  }
  return context
}
