import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useBlocker, useLocation } from 'react-router-dom'
import PropTypes from 'prop-types'
import { useAuth } from './AuthContext'
import { useConfirm } from './ConfirmDialogContext'

const DEFAULT_LEAVE_MESSAGE =
  'Apakah Anda yakin ingin meninggalkan halaman ini? Perubahan pada isi field form yang belum disimpan akan hilang.'

const UnsavedChangesContext = createContext(null)

export const UnsavedChangesProvider = ({ children }) => {
  const { isAuthenticated } = useAuth()
  const confirm = useConfirm()
  const location = useLocation()

  const dirtyMapRef = useRef(new Map())
  const bypassRef = useRef(false)
  const isAuthenticatedRef = useRef(isAuthenticated)
  const promptActiveRef = useRef(false)
  const [dirtyCount, setDirtyCount] = useState(0)

  useEffect(() => {
    isAuthenticatedRef.current = isAuthenticated
    if (!isAuthenticated && dirtyMapRef.current.size > 0) {
      dirtyMapRef.current.clear()
      setDirtyCount(0)
    }
  }, [isAuthenticated])

  // Reset one-shot bypass flag after location transition finishes
  useEffect(() => {
    bypassRef.current = false
  }, [location.key])

  const setDirty = useCallback((sourceId, isDirty, message = DEFAULT_LEAVE_MESSAGE) => {
    const map = dirtyMapRef.current
    if (isDirty) {
      map.set(sourceId, message || DEFAULT_LEAVE_MESSAGE)
    } else {
      map.delete(sourceId)
    }
    setDirtyCount(map.size)
  }, [])

  const clearAllUnsavedChanges = useCallback(() => {
    dirtyMapRef.current.clear()
    setDirtyCount(0)
  }, [])

  const allowNextNavigation = useCallback(() => {
    bypassRef.current = true
  }, [])

  const hasUnsavedChanges = isAuthenticated && dirtyCount > 0

  // Browser reload / refresh / tab close warning
  useEffect(() => {
    if (!hasUnsavedChanges) return undefined

    const handleBeforeUnload = (event) => {
      event.preventDefault()
      event.returnValue = ''
      return ''
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [hasUnsavedChanges])

  // In-app React Router navigation blocker (sidebar, breadcrumb, Back/Batal buttons)
  const blocker = useBlocker(({ currentLocation, nextLocation }) => {
    if (!isAuthenticatedRef.current) return false
    if (bypassRef.current) return false
    if (dirtyMapRef.current.size === 0) return false
    return (
      currentLocation.pathname !== nextLocation.pathname ||
      currentLocation.search !== nextLocation.search
    )
  })

  useEffect(() => {
    if (blocker.state !== 'blocked' || promptActiveRef.current) return
    promptActiveRef.current = true

    const firstMessage = dirtyMapRef.current.values().next().value || DEFAULT_LEAVE_MESSAGE

    confirm({
      title: 'Perubahan Belum Disimpan',
      message: firstMessage,
      confirmText: 'Ya, Tinggalkan Halaman',
      cancelText: 'Tetap di Halaman',
      confirmColor: 'warning',
    }).then((confirmed) => {
      promptActiveRef.current = false
      if (confirmed) {
        dirtyMapRef.current.clear()
        setDirtyCount(0)
        blocker.proceed()
      } else {
        blocker.reset()
      }
    })
  }, [blocker, confirm])

  const value = useMemo(
    () => ({
      hasUnsavedChanges,
      setDirty,
      clearAllUnsavedChanges,
      allowNextNavigation,
    }),
    [hasUnsavedChanges, setDirty, clearAllUnsavedChanges, allowNextNavigation],
  )

  return <UnsavedChangesContext.Provider value={value}>{children}</UnsavedChangesContext.Provider>
}

UnsavedChangesProvider.propTypes = {
  children: PropTypes.node.isRequired,
}

export const useUnsavedChangesContext = () => {
  const ctx = useContext(UnsavedChangesContext)
  if (!ctx) {
    throw new Error('useUnsavedChangesContext harus digunakan di dalam UnsavedChangesProvider')
  }
  return ctx
}

/**
 * Registers a form or modal's dirty state with global reload (`beforeunload`)
 * and in-app navigation guards.
 */
export const useUnsavedChanges = (isDirty, message = DEFAULT_LEAVE_MESSAGE) => {
  const sourceId = useId()
  const { setDirty, allowNextNavigation, clearAllUnsavedChanges } = useUnsavedChangesContext()

  useEffect(() => {
    setDirty(sourceId, Boolean(isDirty), message)
    return () => {
      setDirty(sourceId, false)
    }
  }, [sourceId, isDirty, message, setDirty])

  const markSavedAndAllowNavigation = useCallback(() => {
    setDirty(sourceId, false)
    allowNextNavigation()
  }, [sourceId, setDirty, allowNextNavigation])

  return {
    markSavedAndAllowNavigation,
    clearAllUnsavedChanges,
  }
}
