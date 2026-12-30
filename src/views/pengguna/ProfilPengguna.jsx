import React, { useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import {
  CAlert,
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CForm,
  CFormInput,
  CFormLabel,
  CRow,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilImagePlus, cilLockLocked, cilSave, cilTrash, cilUser } from '@coreui/icons'
import defaultAvatar from '../../assets/images/eduwisata.png'
import { useAuth } from '../../context/AuthContext'
import { useCms } from '../../context/CmsContext'
import { useConfirm } from '../../context/ConfirmDialogContext'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import { formatApiErrorMessage } from '../../services/apiClient'
import { formatDateTime } from '../../utils/cmsHelpers'
import { PASSWORD_HINT_TEXT, validateStrongPassword } from '../../utils/passwordValidation'

const ProfilPengguna = () => {
  const { user, isLoading, updateProfile, changePassword } = useAuth()
  const { uploadImage, refreshUsers } = useCms()

  if (isLoading && !user) {
    return (
      <div className="text-center py-5">
        <CSpinner color="primary" />
      </div>
    )
  }

  if (!user) {
    return (
      <CAlert color="warning">
        Data profil pengguna belum tersedia. Pastikan server backend terbaru sedang berjalan.
      </CAlert>
    )
  }

  return (
    <ProfilPenggunaInner
      key={`${user.id}-${user.updatedAt || ''}`}
      user={user}
      updateProfile={updateProfile}
      changePassword={changePassword}
      uploadImage={uploadImage}
      refreshUsers={refreshUsers}
    />
  )
}

const ProfilPenggunaInner = ({
  user,
  updateProfile,
  changePassword,
  uploadImage,
  refreshUsers,
}) => {
  const confirm = useConfirm()

  const [profileForm, setProfileForm] = useState(() => ({
    name: user?.name || '',
    email: user?.email || '',
    avatar: user?.avatar || '',
    currentPassword: '',
  }))
  const isEmailChanged =
    profileForm.email.trim().toLowerCase() !== (user?.email || '').trim().toLowerCase()
  const [profileFeedback, setProfileFeedback] = useState(null)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [passwordFeedback, setPasswordFeedback] = useState(null)
  const [savingPassword, setSavingPassword] = useState(false)

  const isDirty = useMemo(() => {
    const profileChanged =
      profileForm.name !== (user?.name || '') ||
      profileForm.email !== (user?.email || '') ||
      profileForm.avatar !== (user?.avatar || '') ||
      Boolean(profileForm.currentPassword)
    const passwordChanged = Boolean(
      passwordForm.currentPassword || passwordForm.newPassword || passwordForm.confirmPassword,
    )
    return profileChanged || passwordChanged
  }, [profileForm, passwordForm, user])

  useUnsavedChanges(
    isDirty,
    'Anda memiliki perubahan profil atau password yang belum disimpan. Jika meninggalkan atau memuat ulang halaman, isi field form akan hilang. Apakah Anda yakin?',
  )

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setUploadingAvatar(true)
    setProfileFeedback(null)
    try {
      const uploaded = await uploadImage(file)
      const updated = await updateProfile({ avatar: uploaded.url })
      setProfileForm((prev) => ({ ...prev, avatar: updated.avatar || uploaded.url }))
      await refreshUsers()
      setProfileFeedback({ color: 'success', text: 'Avatar berhasil diunggah dan disimpan.' })
    } catch (err) {
      setProfileFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal mengunggah foto avatar.'),
      })
    } finally {
      setUploadingAvatar(false)
    }
  }

  const handleRemoveAvatar = async () => {
    const confirmed = await confirm({
      title: 'Hapus Foto Avatar',
      message:
        'Apakah Anda yakin ingin menghapus foto avatar saat ini dan mengembalikannya ke gambar default?',
      confirmText: 'Ya, Reset Avatar',
      cancelText: 'Batal',
      confirmColor: 'danger',
    })
    if (!confirmed) return

    setSavingProfile(true)
    setProfileFeedback(null)
    try {
      await updateProfile({ avatar: null })
      setProfileForm((prev) => ({ ...prev, avatar: '' }))
      await refreshUsers()
      setProfileFeedback({
        color: 'info',
        text: 'Avatar dikembalikan ke gambar default (eduwisata.png).',
      })
    } catch (err) {
      setProfileFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal menghapus avatar.'),
      })
    } finally {
      setSavingProfile(false)
    }
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    if (!profileForm.name.trim()) {
      setProfileFeedback({ color: 'danger', text: 'Nama lengkap wajib diisi.' })
      return
    }
    if (!profileForm.email.trim()) {
      setProfileFeedback({ color: 'danger', text: 'Alamat email wajib diisi.' })
      return
    }
    if (isEmailChanged && !profileForm.currentPassword) {
      setProfileFeedback({
        color: 'danger',
        text: 'Masukkan password saat ini untuk memverifikasi perubahan email.',
      })
      return
    }

    const confirmed = await confirm({
      title: 'Konfirmasi Simpan Perubahan Profil',
      message: isEmailChanged
        ? `Apakah Anda yakin ingin memperbarui profil dan mengubah alamat email menjadi "${profileForm.email.trim()}"?`
        : 'Apakah Anda yakin ingin menyimpan perubahan informasi profil Anda?',
      confirmText: 'Ya, Simpan Profil',
      cancelText: 'Batal',
      confirmColor: 'primary',
    })
    if (!confirmed) return

    setSavingProfile(true)
    setProfileFeedback(null)
    try {
      const payload = {
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
        avatar: profileForm.avatar?.trim() || null,
      }
      if (isEmailChanged) {
        payload.currentPassword = profileForm.currentPassword
      }
      const updated = await updateProfile(payload)
      setProfileForm({
        name: updated.name || '',
        email: updated.email || '',
        avatar: updated.avatar || '',
        currentPassword: '',
      })
      await refreshUsers()
      setProfileFeedback({ color: 'success', text: 'Informasi profil berhasil diperbarui.' })
    } catch (err) {
      setProfileFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal memperbarui profil.'),
      })
    } finally {
      setSavingProfile(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (!passwordForm.currentPassword) {
      setPasswordFeedback({ color: 'danger', text: 'Password saat ini wajib diisi.' })
      return
    }
    const pwErr = validateStrongPassword(passwordForm.newPassword)
    if (pwErr) {
      setPasswordFeedback({ color: 'danger', text: pwErr })
      return
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordFeedback({
        color: 'danger',
        text: 'Konfirmasi password baru tidak cocok.',
      })
      return
    }

    const confirmed = await confirm({
      title: 'Konfirmasi Ubah Password',
      message:
        'Apakah Anda yakin ingin memperbarui password akun Anda? Sesi lama akan diganti dengan kredensial baru.',
      confirmText: 'Ya, Perbarui Password',
      cancelText: 'Batal',
      confirmColor: 'warning',
    })
    if (!confirmed) return

    setSavingPassword(true)
    setPasswordFeedback(null)
    try {
      await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      })
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setPasswordFeedback({ color: 'success', text: 'Password berhasil diperbarui.' })
    } catch (err) {
      setPasswordFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal memperbarui password.'),
      })
    } finally {
      setSavingPassword(false)
    }
  }

  const avatarSrc = profileForm.avatar || defaultAvatar

  return (
    <>
      <CRow className="mb-4 align-items-center">
        <CCol>
          <h3 className="mb-1">Profil Pengguna</h3>
          <p className="text-body-secondary mb-0">
            Kelola informasi akun, foto avatar, dan reset password Anda.
          </p>
        </CCol>
      </CRow>

      <CRow className="g-4">
        <CCol lg={4}>
          <CCard className="h-100">
            <CCardHeader className="fw-semibold">
              <CIcon icon={cilUser} className="me-2" />
              Foto Avatar &amp; Info Akun
            </CCardHeader>
            <CCardBody className="d-flex flex-column align-items-center text-center">
              <img
                src={avatarSrc}
                alt={user?.name || 'Avatar Pengguna'}
                onError={(e) => {
                  e.currentTarget.src = defaultAvatar
                }}
                style={{ width: '120px', height: '120px', objectFit: 'cover' }}
                className="rounded-circle border shadow-sm mb-3"
              />
              <h5 className="mb-1">{user?.name || '-'}</h5>
              <div className="small text-body-secondary mb-2">{user?.email || '-'}</div>
              <div className="d-flex gap-2 mb-3">
                <CBadge color={user?.role === 'ADMIN' ? 'primary' : 'info'}>
                  {user?.role || 'EDITOR'}
                </CBadge>
                <CBadge color="success">Sedang Aktif</CBadge>
              </div>
              <div className="small text-body-secondary mb-4">
                Terakhir aktif: {formatDateTime(user?.lastActiveAt)}
              </div>

              <div className="d-flex flex-wrap justify-content-center gap-2 mt-auto">
                <label
                  className="btn btn-outline-primary btn-sm mb-0"
                  htmlFor="profile-avatar-file"
                >
                  {uploadingAvatar ? (
                    <>
                      <CSpinner size="sm" className="me-1" /> Mengunggah...
                    </>
                  ) : (
                    <>
                      <CIcon icon={cilImagePlus} className="me-1" />
                      Unggah Avatar
                    </>
                  )}
                </label>
                <input
                  id="profile-avatar-file"
                  type="file"
                  accept="image/*"
                  className="d-none"
                  disabled={uploadingAvatar}
                  onChange={handleAvatarUpload}
                />
                {profileForm.avatar && (
                  <CButton
                    color="danger"
                    variant="ghost"
                    size="sm"
                    disabled={savingProfile || uploadingAvatar}
                    onClick={handleRemoveAvatar}
                  >
                    <CIcon icon={cilTrash} className="me-1" />
                    Reset Default
                  </CButton>
                )}
              </div>
              <div className="form-text mt-2">
                Jika belum mengunggah foto, avatar default menggunakan eduwisata.png.
              </div>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol lg={8}>
          <CCard className="mb-4">
            <CCardHeader className="fw-semibold">Edit Informasi Pengguna</CCardHeader>
            <CCardBody>
              {profileFeedback && (
                <CAlert
                  color={profileFeedback.color}
                  dismissible
                  onClose={() => setProfileFeedback(null)}
                >
                  {profileFeedback.text}
                </CAlert>
              )}
              <CForm onSubmit={handleSaveProfile}>
                <CRow className="g-3">
                  <CCol md={6}>
                    <CFormLabel htmlFor="prof-name">
                      Nama Lengkap <span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput
                      id="prof-name"
                      maxLength={120}
                      value={profileForm.name}
                      onChange={(e) =>
                        setProfileForm((prev) => ({ ...prev, name: e.target.value }))
                      }
                      required
                    />
                  </CCol>
                  <CCol md={6}>
                    <CFormLabel htmlFor="prof-email">
                      Alamat Email <span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput
                      id="prof-email"
                      type="email"
                      maxLength={191}
                      value={profileForm.email}
                      onChange={(e) =>
                        setProfileForm((prev) => ({ ...prev, email: e.target.value }))
                      }
                      required
                    />
                  </CCol>
                  <CCol xs={12}>
                    <CFormLabel htmlFor="prof-avatar-url">URL Avatar (Opsional)</CFormLabel>
                    <CFormInput
                      id="prof-avatar-url"
                      maxLength={2000}
                      placeholder="Otomatis terisi saat unggah file, atau masukkan URL gambar..."
                      value={profileForm.avatar}
                      onChange={(e) =>
                        setProfileForm((prev) => ({ ...prev, avatar: e.target.value }))
                      }
                    />
                  </CCol>
                  {isEmailChanged && (
                    <CCol xs={12}>
                      <CFormLabel htmlFor="prof-email-cur-pass">
                        Password Saat Ini (Verifikasi Perubahan Email){' '}
                        <span className="text-danger">*</span>
                      </CFormLabel>
                      <CFormInput
                        id="prof-email-cur-pass"
                        type="password"
                        placeholder="Masukkan password saat ini"
                        value={profileForm.currentPassword}
                        onChange={(e) =>
                          setProfileForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                        }
                        required
                      />
                    </CCol>
                  )}
                  <CCol xs={12} className="text-end">
                    <CButton
                      color="primary"
                      type="submit"
                      disabled={savingProfile || uploadingAvatar}
                    >
                      {savingProfile ? (
                        <>
                          <CSpinner size="sm" className="me-2" />
                          Menyimpan...
                        </>
                      ) : (
                        <>
                          <CIcon icon={cilSave} className="me-2" />
                          Simpan Profil
                        </>
                      )}
                    </CButton>
                  </CCol>
                </CRow>
              </CForm>
            </CCardBody>
          </CCard>

          <CCard>
            <CCardHeader className="fw-semibold">
              <CIcon icon={cilLockLocked} className="me-2" />
              Reset / Ubah Password
            </CCardHeader>
            <CCardBody>
              {passwordFeedback && (
                <CAlert
                  color={passwordFeedback.color}
                  dismissible
                  onClose={() => setPasswordFeedback(null)}
                >
                  {passwordFeedback.text}
                </CAlert>
              )}
              <CForm onSubmit={handleChangePassword}>
                <CRow className="g-3">
                  <CCol md={4}>
                    <CFormLabel htmlFor="prof-cur-pass">Password Saat Ini</CFormLabel>
                    <CFormInput
                      id="prof-cur-pass"
                      type="password"
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                      }
                      required
                    />
                  </CCol>
                  <CCol md={4}>
                    <CFormLabel htmlFor="prof-new-pass">Password Baru</CFormLabel>
                    <CFormInput
                      id="prof-new-pass"
                      type="password"
                      maxLength={100}
                      placeholder="Minimal 10 karakter"
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
                      }
                      required
                    />
                    <div className="form-text">{PASSWORD_HINT_TEXT}</div>
                  </CCol>
                  <CCol md={4}>
                    <CFormLabel htmlFor="prof-conf-pass">Konfirmasi Password</CFormLabel>
                    <CFormInput
                      id="prof-conf-pass"
                      type="password"
                      maxLength={100}
                      value={passwordForm.confirmPassword}
                      onChange={(e) =>
                        setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                      }
                      required
                    />
                  </CCol>
                  <CCol xs={12} className="text-end">
                    <CButton color="warning" type="submit" disabled={savingPassword}>
                      {savingPassword ? (
                        <>
                          <CSpinner size="sm" className="me-2" />
                          Memproses...
                        </>
                      ) : (
                        <>
                          <CIcon icon={cilLockLocked} className="me-2" />
                          Perbarui Password
                        </>
                      )}
                    </CButton>
                  </CCol>
                </CRow>
              </CForm>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </>
  )
}

ProfilPenggunaInner.propTypes = {
  user: PropTypes.object.isRequired,
  updateProfile: PropTypes.func.isRequired,
  changePassword: PropTypes.func.isRequired,
  uploadImage: PropTypes.func.isRequired,
  refreshUsers: PropTypes.func.isRequired,
}

export default ProfilPengguna
