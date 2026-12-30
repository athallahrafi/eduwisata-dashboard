import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import PropTypes from 'prop-types'
import { CButton } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilCheckCircle, cilInfo, cilWarning } from '@coreui/icons'

const ConfirmDialogContext = createContext(null)

const DEFAULT_OPTIONS = {
  title: 'Konfirmasi Tindakan',
  message: 'Apakah Anda yakin ingin melanjutkan tindakan ini?',
  details: null,
  confirmText: 'Ya, Lanjutkan',
  cancelText: 'Batal',
  confirmColor: 'primary',
}

const getVisualMeta = (color) => {
  if (color === 'danger') {
    return { icon: cilWarning, badgeClass: 'bg-danger-subtle text-danger' }
  }
  if (color === 'warning') {
    return { icon: cilWarning, badgeClass: 'bg-warning-subtle text-warning-emphasis' }
  }
  if (color === 'success') {
    return { icon: cilCheckCircle, badgeClass: 'bg-success-subtle text-success' }
  }
  return { icon: cilInfo, badgeClass: 'bg-primary-subtle text-primary' }
}

export const ConfirmDialogProvider = ({ children }) => {
  const queueRef = useRef([])
  const [activeRequest, setActiveRequest] = useState(null)
  const cancelBtnRef = useRef(null)

  const showNext = useCallback(() => {
    const next = queueRef.current.shift() || null
    setActiveRequest(next)
  }, [])

  const confirm = useCallback((options = {}) => {
    return new Promise((resolve) => {
      const request = {
        options: { ...DEFAULT_OPTIONS, ...options },
        resolve,
      }
      setActiveRequest((current) => {
        if (!current) {
          return request
        }
        queueRef.current.push(request)
        return current
      })
    })
  }, [])

  const handleClose = useCallback(
    (result) => {
      if (!activeRequest) return
      const resolver = activeRequest.resolve
      showNext()
      resolver(result)
    },
    [activeRequest, showNext],
  )

  useEffect(() => {
    if (!activeRequest) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        handleClose(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    cancelBtnRef.current?.focus()
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeRequest, handleClose])

  useEffect(() => {
    return () => {
      queueRef.current.forEach((req) => req.resolve(false))
      queueRef.current = []
    }
  }, [])

  const contextValue = useMemo(() => ({ confirm }), [confirm])

  const visual = activeRequest ? getVisualMeta(activeRequest.options.confirmColor) : null

  return (
    <ConfirmDialogContext.Provider value={contextValue}>
      {children}
      {activeRequest &&
        typeof document !== 'undefined' &&
        createPortal(
          <>
            <div className="modal-backdrop fade show cms-confirm-backdrop" aria-hidden="true" />
            <div
              className="modal fade show d-block cms-confirm-modal"
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="cms-confirm-dialog-title"
              aria-describedby="cms-confirm-dialog-desc"
              tabIndex={-1}
              onClick={(event) => {
                if (event.target === event.currentTarget) {
                  handleClose(false)
                }
              }}
            >
              <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content shadow-lg border-0">
                  <div className="modal-header align-items-center gap-2">
                    <span
                      className={`d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0 ${visual.badgeClass}`}
                      style={{ width: '34px', height: '34px' }}
                      aria-hidden="true"
                    >
                      <CIcon icon={visual.icon} />
                    </span>
                    <h5 id="cms-confirm-dialog-title" className="modal-title mb-0 fs-6 fw-bold">
                      {activeRequest.options.title}
                    </h5>
                    <button
                      type="button"
                      className="btn-close ms-auto"
                      aria-label="Tutup"
                      onClick={() => handleClose(false)}
                    />
                  </div>
                  <div id="cms-confirm-dialog-desc" className="modal-body">
                    <div className="mb-0">{activeRequest.options.message}</div>
                    {activeRequest.options.details && (
                      <div className="alert alert-warning py-2 px-3 small mt-3 mb-0">
                        {activeRequest.options.details}
                      </div>
                    )}
                  </div>
                  <div className="modal-footer">
                    <CButton
                      ref={cancelBtnRef}
                      type="button"
                      color="secondary"
                      variant="outline"
                      onClick={() => handleClose(false)}
                    >
                      {activeRequest.options.cancelText}
                    </CButton>
                    <CButton
                      type="button"
                      color={activeRequest.options.confirmColor}
                      className={
                        activeRequest.options.confirmColor === 'success' ? 'text-white' : undefined
                      }
                      onClick={() => handleClose(true)}
                    >
                      {activeRequest.options.confirmText}
                    </CButton>
                  </div>
                </div>
              </div>
            </div>
          </>,
          document.body,
        )}
    </ConfirmDialogContext.Provider>
  )
}

ConfirmDialogProvider.propTypes = {
  children: PropTypes.node.isRequired,
}

export const useConfirm = () => {
  const ctx = useContext(ConfirmDialogContext)
  if (!ctx) {
    throw new Error('useConfirm harus digunakan di dalam ConfirmDialogProvider')
  }
  return ctx.confirm
}
