import React, { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  CAlert,
  CButton,
  CCard,
  CCardBody,
  CCol,
  CContainer,
  CForm,
  CFormInput,
  CFormLabel,
  CInputGroup,
  CInputGroupText,
  CRow,
  CSpinner,
  CTooltip,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
// import { logo } from 'src/assets/brand/logo'
import logo from 'src/assets/brand/logo-panjang.png'
import { eye } from 'src/assets/icons/eye'
import { useAuth } from '../../../context/AuthContext'
import { formatApiErrorMessage } from '../../../services/apiClient'

const Login = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, isLoading, login } = useAuth()

  const [email, setEmail] = useState('admin@eduwisata.id')
  const [password, setPassword] = useState('admin123')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const fromPath = location.state?.from?.pathname || '/dashboard'

  if (!isLoading && isAuthenticated) {
    return <Navigate to={fromPath} replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login(email, password)
      navigate(fromPath, { replace: true })
    } catch (err) {
      setError(formatApiErrorMessage(err, 'Login gagal. Periksa kembali email dan password.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-body-tertiary min-vh-100 d-flex flex-row align-items-center">
      <CContainer>
        <CRow className="justify-content-center">
          <CCol md={8} lg={6} xl={5}>
            <div
              className="d-flex flex-column gap-4"
              style={{ alignItems: 'center', marginBottom: '1rem' }}
            >
              <div
                className="text-center"
                style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
              >
                <img src={logo} alt="Logo" style={{ maxWidth: '150px', height: 'auto' }} />
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'start' }}>
                  <h1 className="h4">Eduwisata Belik Ayu</h1>
                  <h1 className="h4">Content Management System</h1>
                </div>
              </div>
              <CCard className="p-4">
                <CCardBody className="d-flex flex-column gap-3">
                  <div className="text-center">
                    <h2 className="h5 mb-1">Masuk ke Eduwisata CMS</h2>
                    <p className="text-body-secondary small mb-0">
                      Kelola produk, kategori, dan artikel landing page.
                    </p>
                  </div>

                  {error && (
                    <CAlert color="danger" className="mb-0 py-2 small">
                      {error}
                    </CAlert>
                  )}

                  <CForm className="row gy-3" onSubmit={handleSubmit}>
                    <CCol xs={12}>
                      <CFormLabel htmlFor="email">Email</CFormLabel>
                      <CFormInput
                        id="email"
                        type="email"
                        placeholder="admin@eduwisata.id"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </CCol>
                    <CCol xs={12}>
                      <div className="d-flex justify-content-between">
                        <CFormLabel htmlFor="password">Password</CFormLabel>
                        <Link to="/authentication/reset-password" className="small">
                          Lupa password?
                        </Link>
                      </div>
                      <CInputGroup>
                        <CFormInput
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Password Anda"
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                        />
                        <CInputGroupText>
                          <CTooltip content={showPassword ? 'Sembunyikan' : 'Tampilkan'}>
                            <CButton
                              type="button"
                              color="link"
                              className="p-0 link-secondary"
                              aria-label="Toggle password visibility"
                              onClick={() => setShowPassword((prev) => !prev)}
                            >
                              <CIcon icon={eye} size="sm" />
                            </CButton>
                          </CTooltip>
                        </CInputGroupText>
                      </CInputGroup>
                    </CCol>
                    <CCol xs={12}>
                      <CButton
                        color="primary"
                        type="submit"
                        className="w-100"
                        disabled={submitting}
                      >
                        {submitting ? (
                          <>
                            <CSpinner size="sm" className="me-2" />
                            Memproses...
                          </>
                        ) : (
                          'Masuk'
                        )}
                      </CButton>
                    </CCol>
                  </CForm>

                  <div className="border rounded p-2 bg-body-tertiary small text-body-secondary">
                    Akun admin default (seed): <code>admin@eduwisata.id</code> /{' '}
                    <code>admin123</code>
                  </div>
                </CCardBody>
              </CCard>
              <div className="text-center text-body-secondary">
                Belum punya akun? <Link to="/authentication/register">Daftar di sini</Link>
              </div>
            </div>
          </CCol>
        </CRow>
      </CContainer>
    </div>
  )
}

export default Login
