import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import { authApi } from '../services/cmsApi'
import { getStoredToken, onUnauthorized, setStoredToken } from '../services/apiClient'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => getStoredToken())
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(() => Boolean(getStoredToken()))

  const clearSession = useCallback(() => {
    setStoredToken('')
    setToken('')
    setUser(null)
  }, [])

  const logout = useCallback(async () => {
    if (getStoredToken()) {
      await authApi.logout().catch(() => {})
    }
    clearSession()
  }, [clearSession])

  useEffect(() => {
    onUnauthorized(() => {
      clearSession()
    })
    return () => onUnauthorized(null)
  }, [clearSession])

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
          clearSession()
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
  }, [token, clearSession])

  // Keep user online status fresh while logged in
  useEffect(() => {
    if (!token || !user) return undefined
    const timer = setInterval(() => {
      authApi.ping().catch(() => {})
    }, 60_000)
    return () => clearInterval(timer)
  }, [token, user])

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

  const refreshUser = useCallback(async () => {
    if (!getStoredToken()) return null
    const profile = await authApi.me()
    setUser(profile)
    return profile
  }, [])

  const updateProfile = useCallback(async (payload) => {
    const updated = await authApi.updateProfile(payload)
    setUser(updated)
    return updated
  }, [])

  const changePassword = useCallback(async (payload) => {
    return authApi.changePassword(payload)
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
      refreshUser,
      updateProfile,
      changePassword,
    }),
    [token, user, isLoading, login, register, logout, refreshUser, updateProfile, changePassword],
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
