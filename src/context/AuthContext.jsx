import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import { authApi } from '../services/cmsApi'
import { getStoredToken, onUnauthorized, setStoredToken } from '../services/apiClient'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => getStoredToken())
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(() => Boolean(getStoredToken()))

  const logout = useCallback(() => {
    setStoredToken('')
    setToken('')
    setUser(null)
  }, [])

  useEffect(() => {
    onUnauthorized(() => {
      logout()
    })
    return () => onUnauthorized(null)
  }, [logout])

  useEffect(() => {
    let active = true
    const verifyToken = async () => {
      if (!token) {
        setIsLoading(false)
        return
      }
      try {
        const profile = await authApi.me()
        if (active) {
          setUser(profile)
        }
      } catch {
        if (active) {
          logout()
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    verifyToken()
    return () => {
      active = false
    }
  }, [token, logout])

  const login = useCallback(async (email, password) => {
    const session = await authApi.login({ email, password })
    setStoredToken(session.accessToken)
    setToken(session.accessToken)
    setUser(session.user)
    return session
  }, [])

  const register = useCallback(async (name, email, password) => {
    const session = await authApi.register({ name, email, password })
    setStoredToken(session.accessToken)
    setToken(session.accessToken)
    setUser(session.user)
    return session
  }, [])

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      isLoading,
      login,
      register,
      logout,
    }),
    [token, user, isLoading, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider')
  }
  return ctx
}
