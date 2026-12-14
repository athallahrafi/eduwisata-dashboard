import React, { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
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

const Register = () => {
  const navigate = useNavigate()
  const { isAuthenticated, isLoading, register } = useAuth()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await register(name, email, password)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(formatApiErrorMessage(err, 'Registrasi gagal.'))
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
                  <h2 className="h5 text-center mb-0">Buat Akun Pengelola CMS</h2>
                  {error && (
                    <CAlert color="danger" className="mb-0 py-2 small text-start">
                      {error}
                    </CAlert>
                  )}
                  <CForm className="row gy-3 text-start" onSubmit={handleSubmit}>
                    <CCol xs={12}>
                      <CFormLabel htmlFor="name">Nama Lengkap</CFormLabel>
                      <CFormInput
                        id="name"
                        maxLength={120}
                        placeholder="Nama Anda"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </CCol>
                    <CCol xs={12}>
                      <CFormLabel htmlFor="email">Email</CFormLabel>
                      <CFormInput
                        id="email"
                        type="email"
                        maxLength={191}
                        placeholder="nama@email.com"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </CCol>
                    <CCol xs={12}>
                      <CFormLabel htmlFor="password">Password (min. 6 karakter)</CFormLabel>
                      <CInputGroup>
                        <CFormInput
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          maxLength={100}
                          placeholder="Password Anda"
                          autoComplete="new-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          minLength={6}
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
                            Mendaftarkan...
                          </>
                        ) : (
                          'Daftar Sekarang'
                        )}
                      </CButton>
                    </CCol>
                  </CForm>
                </CCardBody>
              </CCard>
              <div className="text-body-secondary">
                Sudah punya akun? <Link to="/authentication/login">Masuk di sini</Link>
              </div>
            </div>
          </CCol>
        </CRow>
      </CContainer>
    </div>
  )
}

export default Register
