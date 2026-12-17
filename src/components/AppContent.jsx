import React, { Suspense } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { CAlert, CButton, CContainer, CSpinner } from '@coreui/react'
import { useAuth } from '../context/AuthContext'
import { routes } from '../routes'

const AccessDeniedView = () => {
  const navigate = useNavigate()
  return (
    <CAlert color="danger" className="my-4">
      <h5 className="alert-heading">Akses Ditolak (403)</h5>
      <p className="mb-3">
        Halaman ini hanya dapat diakses oleh pengguna dengan role <strong>ADMIN</strong>.
      </p>
      <CButton color="primary" size="sm" onClick={() => navigate('/dashboard', { replace: true })}>
        Kembali ke Dashboard
      </CButton>
    </CAlert>
  )
}

const AppContent = () => {
  const { user } = useAuth()

  return (
    <CContainer className="px-4" lg>
      <Suspense fallback={<CSpinner color="primary" />}>
        <Routes>
          {routes.map((route, idx) => {
            if (!route.element) return null
            const isAllowed = !route.roles || (user?.role && route.roles.includes(user.role))
            return (
              <Route
                key={idx}
                path={route.path}
                exact={route.exact}
                name={route.name}
                element={isAllowed ? <route.element /> : <AccessDeniedView />}
              />
            )
          })}
          <Route path="/" element={<Navigate to="dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    </CContainer>
  )
}

export default React.memo(AppContent)
