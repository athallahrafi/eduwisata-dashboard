import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CAlert,
  CAvatar,
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CForm,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CFormSwitch,
  CInputGroup,
  CInputGroupText,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CRow,
  CSpinner,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilCheckCircle,
  cilClock,
  cilLockLocked,
  cilPencil,
  cilPeople,
  cilReload,
  cilSearch,
  cilTrash,
  cilUserPlus,
} from '@coreui/icons'
import defaultAvatar from '../../assets/images/eduwisata.png'
import { useAuth } from '../../context/AuthContext'
import { useCms } from '../../context/CmsContext'
import { useConfirm } from '../../context/ConfirmDialogContext'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import { userApi } from '../../services/cmsApi'
import { formatApiErrorMessage } from '../../services/apiClient'
import { formatDateTime } from '../../utils/cmsHelpers'
import { PASSWORD_HINT_TEXT, validateStrongPassword } from '../../utils/passwordValidation'

const DaftarPengguna = () => {
  const { user: currentUser } = useAuth()
  const confirm = useConfirm()
  const { users: ctxUsers, onlineUsersCount: ctxOnlineCount, refreshUsers } = useCms()

  const isAdmin = currentUser?.role === 'ADMIN'
  const [localUsers, setLocalUsers] = useState(null)
  const [localOnlineCount, setLocalOnlineCount] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const [createOpen, setCreateOpen] = useState(false)
  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'EDITOR',
    isActive: true,
  })
  const [savingCreate, setSavingCreate] = useState(false)

  const [editTarget, setEditTarget] = useState(null)
  const [editForm, setEditForm] = useState({ name: '', role: 'EDITOR', isActive: true })
  const [initialEditForm, setInitialEditForm] = useState({
    name: '',
    role: 'EDITOR',
    isActive: true,
  })
  const [savingEdit, setSavingEdit] = useState(false)

  const [resetTarget, setResetTarget] = useState(null)
  const [newPassword, setNewPassword] = useState('')
  const [savingReset, setSavingReset] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const isCreateDirty =
    createOpen &&
    Boolean(
      createForm.name.trim() ||
      createForm.email.trim() ||
      createForm.password ||
      createForm.role !== 'EDITOR' ||
      createForm.isActive !== true,
    )
  const isEditDirty =
    Boolean(editTarget) && JSON.stringify(editForm) !== JSON.stringify(initialEditForm)
  const isResetDirty = Boolean(resetTarget) && Boolean(newPassword)

  useUnsavedChanges(
    isCreateDirty || isEditDirty || isResetDirty,
    'Anda memiliki isi form pengguna yang belum disimpan. Meninggalkan atau memuat ulang halaman akan menghapus isi form tersebut. Apakah Anda yakin?',
  )

  const loadUsers = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const res = await userApi.list()
      setLocalUsers(res?.items || [])
      setLocalOnlineCount(res?.onlineCount ?? 0)
      await refreshUsers()
    } catch (err) {
      setLoadError(
        formatApiErrorMessage(
          err,
          'Gagal memuat daftar pengguna. Pastikan server backend terbaru berjalan.',
        ),
      )
    } finally {
      setLoading(false)
    }
  }, [refreshUsers])

  useEffect(() => {
    let active = true
    userApi
      .list()
      .then((res) => {
        if (!active) return
        setLocalUsers(res?.items || [])
        setLocalOnlineCount(res?.onlineCount ?? 0)
        setLoadError('')
        refreshUsers()
      })
      .catch((err) => {
        if (!active) return
        setLoadError(
          formatApiErrorMessage(
            err,
            'Gagal memuat daftar pengguna. Pastikan server backend terbaru berjalan.',
          ),
        )
      })
    return () => {
      active = false
    }
  }, [refreshUsers])

  const users = localUsers ?? ctxUsers
  const onlineUsersCount = localOnlineCount ?? ctxOnlineCount

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return users
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q),
    )
  }, [users, search])

  const openCreateModal = () => {
    setCreateForm({
      name: '',
      email: '',
      password: '',
      role: 'EDITOR',
      isActive: true,
    })
    setCreateOpen(true)
  }

  const handleCreateUser = async (e) => {
    e.preventDefault()
    if (!isAdmin) return
    const pwErr = validateStrongPassword(createForm.password)
    if (pwErr) {
      setFeedback({ color: 'danger', text: pwErr })
      return
    }
    setSavingCreate(true)
    setFeedback(null)
    try {
      const created = await userApi.create({
        name: createForm.name.trim(),
        email: createForm.email.trim(),
        password: createForm.password,
        role: createForm.role,
        isActive: createForm.isActive,
      })
      await loadUsers()
      setFeedback({
        color: 'success',
        text: `Pengguna "${created.name}" (${created.role}) berhasil ditambahkan.`,
      })
      setCreateOpen(false)
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal menambahkan pengguna baru.'),
      })
    } finally {
      setSavingCreate(false)
    }
  }

  const handleCloseCreateModal = async () => {
    if (savingCreate) return
    if (isCreateDirty) {
      const confirmed = await confirm({
        title: 'Batalkan Tambah Pengguna?',
        message:
          'Isi field form pengguna baru yang belum disimpan akan hilang. Apakah Anda yakin ingin menutup form ini?',
        confirmText: 'Ya, Tutup Form',
        cancelText: 'Kembali Mengisi',
        confirmColor: 'warning',
      })
      if (!confirmed) return
    }
    setCreateOpen(false)
  }

  const openEditModal = (target) => {
    const nextEdit = {
      name: target.name || '',
      role: target.role || 'EDITOR',
      isActive: Boolean(target.isActive),
    }
    setEditTarget(target)
    setEditForm(nextEdit)
    setInitialEditForm(nextEdit)
  }

  const handleCloseEditModal = async () => {
    if (savingEdit) return
    if (isEditDirty) {
      const confirmed = await confirm({
        title: 'Batalkan Perubahan Pengguna?',
        message:
          'Perubahan data pengguna yang belum disimpan akan hilang. Apakah Anda yakin ingin menutup form ini?',
        confirmText: 'Ya, Tutup Form',
        cancelText: 'Kembali Mengisi',
        confirmColor: 'warning',
      })
      if (!confirmed) return
    }
    setEditTarget(null)
  }

  const handleCloseResetModal = async () => {
    if (savingReset) return
    if (isResetDirty) {
      const confirmed = await confirm({
        title: 'Batalkan Reset Password?',
        message: 'Password baru yang telah diketik belum disimpan. Yakin ingin menutup form ini?',
        confirmText: 'Ya, Tutup Form',
        cancelText: 'Kembali Mengisi',
        confirmColor: 'warning',
      })
      if (!confirmed) return
    }
    setResetTarget(null)
    setNewPassword('')
  }

  const handleSaveEdit = async (e) => {
    e.preventDefault()
    if (!editTarget) return
    const confirmed = await confirm({
      title: 'Konfirmasi Simpan Perubahan Pengguna',
      message: `Apakah Anda yakin ingin menyimpan perubahan data/role untuk pengguna "${editTarget.name}"?`,
      confirmText: 'Ya, Simpan Perubahan',
      cancelText: 'Batal',
      confirmColor: 'primary',
    })
    if (!confirmed) return

    setSavingEdit(true)
    setFeedback(null)
    try {
      await userApi.update(editTarget.id, editForm)
      await loadUsers()
      setFeedback({
        color: 'success',
        text: `Data pengguna "${editTarget.name}" berhasil diperbarui.`,
      })
      setEditTarget(null)
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal memperbarui data pengguna.'),
      })
    } finally {
      setSavingEdit(false)
    }
  }

  const handleConfirmResetPassword = async (e) => {
    e.preventDefault()
    if (!resetTarget) return
    const pwErr = validateStrongPassword(newPassword)
    if (pwErr) {
      setFeedback({ color: 'danger', text: pwErr })
      return
    }
    const confirmed = await confirm({
      title: 'Konfirmasi Reset Password Pengguna',
      message: `Apakah Anda yakin ingin mereset password untuk "${resetTarget.name}" (${resetTarget.email})?`,
      confirmText: 'Ya, Reset Password',
      cancelText: 'Batal',
      confirmColor: 'warning',
    })
    if (!confirmed) return

    setSavingReset(true)
    setFeedback(null)
    try {
      await userApi.resetPassword(resetTarget.id, newPassword)
      setFeedback({
        color: 'success',
        text: `Password untuk "${resetTarget.name}" berhasil direset.`,
      })
      setResetTarget(null)
      setNewPassword('')
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal mereset password pengguna.'),
      })
    } finally {
      setSavingReset(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    setFeedback(null)
    try {
      await userApi.remove(deleteTarget.id)
      await loadUsers()
      setFeedback({
        color: 'info',
        text: `Pengguna "${deleteTarget.name}" telah dihapus.`,
      })
      setDeleteTarget(null)
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal menghapus pengguna.'),
      })
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <CRow className="mb-4 align-items-center g-3">
        <CCol xs={12} md={8}>
          <h3 className="mb-1">Daftar Pengguna</h3>
          <p className="text-body-secondary mb-0">
            Pantau pengguna terdaftar, role akses, status login aktif, dan waktu terakhir aktif.
          </p>
        </CCol>
        <CCol xs={12} md={4} className="text-md-end d-flex justify-content-md-end gap-2">
          <CButton color="secondary" variant="outline" onClick={loadUsers} disabled={loading}>
            <CIcon icon={cilReload} className="me-1" />
            Muat Ulang
          </CButton>
          {isAdmin && (
            <CButton color="primary" onClick={openCreateModal}>
              <CIcon icon={cilUserPlus} className="me-1" />
              Tambah Pengguna
            </CButton>
          )}
        </CCol>
      </CRow>

      <CRow className="g-3 mb-4">
        <CCol sm={6} md={4}>
          <CCard className="border-start border-start-4 border-start-primary">
            <CCardBody className="py-3 d-flex justify-content-between align-items-center">
              <div>
                <div className="text-body-secondary small text-uppercase fw-semibold">
                  Total Pengguna
                </div>
                <div className="fs-4 fw-bold">{users.length}</div>
              </div>
              <CIcon icon={cilPeople} size="xl" className="text-primary opacity-75" />
            </CCardBody>
          </CCard>
        </CCol>
        <CCol sm={6} md={4}>
          <CCard className="border-start border-start-4 border-start-success">
            <CCardBody className="py-3 d-flex justify-content-between align-items-center">
              <div>
                <div className="text-body-secondary small text-uppercase fw-semibold">
                  Sedang Login / Aktif
                </div>
                <div className="fs-4 fw-bold text-success">{onlineUsersCount}</div>
              </div>
              <CIcon icon={cilCheckCircle} size="xl" className="text-success opacity-75" />
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      {loadError && (
        <CAlert color="danger" className="mb-4">
          {loadError}
        </CAlert>
      )}

      {feedback && (
        <CAlert
          color={feedback.color}
          dismissible
          onClose={() => setFeedback(null)}
          className="mb-4"
        >
          {feedback.text}
        </CAlert>
      )}

      <CCard className="mb-4">
        <CCardHeader className="py-3">
          <CRow className="align-items-center g-2">
            <CCol md={5}>
              <CInputGroup size="sm">
                <CInputGroupText>
                  <CIcon icon={cilSearch} />
                </CInputGroupText>
                <CFormInput
                  type="search"
                  placeholder="Cari nama, email, atau role pengguna..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </CInputGroup>
            </CCol>
            <CCol md={7} className="text-md-end small text-body-secondary">
              {isAdmin
                ? 'Mode Admin: Anda dapat menambah pengguna, mengubah role, mereset password, atau menghapus pengguna.'
                : 'Mode Lihat Saja: Anda hanya dapat melihat daftar pengguna. Pengelolaan pengguna khusus ADMIN.'}
            </CCol>
          </CRow>
        </CCardHeader>
        <CCardBody className="p-0">
          {loading && users.length === 0 ? (
            <div className="text-center py-5">
              <CSpinner color="primary" />
            </div>
          ) : (
            <CTable hover responsive align="middle" className="mb-0">
              <CTableHead className="bg-body-tertiary">
                <CTableRow>
                  <CTableHeaderCell className="ps-4">Pengguna</CTableHeaderCell>
                  <CTableHeaderCell>Role</CTableHeaderCell>
                  <CTableHeaderCell>Status Kehadiran</CTableHeaderCell>
                  {isAdmin && (
                    <CTableHeaderCell className="text-end pe-4">Aksi Admin</CTableHeaderCell>
                  )}
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {filteredUsers.length === 0 ? (
                  <CTableRow>
                    <CTableDataCell
                      colSpan={isAdmin ? 4 : 3}
                      className="text-center py-4 text-body-secondary"
                    >
                      Tidak ada pengguna yang sesuai.
                    </CTableDataCell>
                  </CTableRow>
                ) : (
                  filteredUsers.map((u) => {
                    const isSelf = u.id === currentUser?.id
                    return (
                      <CTableRow key={u.id}>
                        <CTableDataCell className="ps-4">
                          <div className="d-flex align-items-center gap-3">
                            <CAvatar size="md">
                              <img
                                src={u.avatar || defaultAvatar}
                                alt={u.name}
                                className="avatar-img"
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                onError={(e) => {
                                  e.currentTarget.src = defaultAvatar
                                }}
                              />
                            </CAvatar>
                            <div>
                              <div className="fw-semibold">
                                {u.name}{' '}
                                {isSelf && (
                                  <CBadge color="secondary" className="ms-1">
                                    Anda
                                  </CBadge>
                                )}
                                {!u.isActive && (
                                  <CBadge color="danger" className="ms-1">
                                    Nonaktif
                                  </CBadge>
                                )}
                              </div>
                              <div className="small text-body-secondary">{u.email}</div>
                            </div>
                          </div>
                        </CTableDataCell>
                        <CTableDataCell>
                          <CBadge color={u.role === 'ADMIN' ? 'primary' : 'info'}>{u.role}</CBadge>
                        </CTableDataCell>
                        <CTableDataCell>
                          {u.isCurrentlyOnline ? (
                            <CBadge color="success" shape="rounded-pill">
                              <CIcon icon={cilCheckCircle} className="me-1" />
                              Aktif (Sedang Login)
                            </CBadge>
                          ) : (
                            <div className="d-flex flex-column">
                              <CBadge
                                color="secondary"
                                shape="rounded-pill"
                                className="align-self-start"
                              >
                                <CIcon icon={cilClock} className="me-1" />
                                Tidak Login
                              </CBadge>
                              <span className="small text-body-secondary mt-1">
                                Terakhir aktif:{' '}
                                {u.lastActiveAt
                                  ? formatDateTime(u.lastActiveAt)
                                  : 'Belum pernah login'}
                              </span>
                            </div>
                          )}
                        </CTableDataCell>
                        {isAdmin && (
                          <CTableDataCell className="text-end pe-4">
                            <div className="d-inline-flex gap-1">
                              <CButton
                                color="info"
                                variant="ghost"
                                size="sm"
                                title="Edit role / data pengguna"
                                onClick={() => openEditModal(u)}
                              >
                                <CIcon icon={cilPencil} />
                              </CButton>
                              <CButton
                                color="warning"
                                variant="ghost"
                                size="sm"
                                title="Reset password pengguna"
                                onClick={() => {
                                  setResetTarget(u)
                                  setNewPassword('')
                                }}
                              >
                                <CIcon icon={cilLockLocked} />
                              </CButton>
                              <CButton
                                color="danger"
                                variant="ghost"
                                size="sm"
                                disabled={isSelf}
                                title={
                                  isSelf ? 'Tidak dapat menghapus akun sendiri' : 'Hapus pengguna'
                                }
                                onClick={() => setDeleteTarget(u)}
                              >
                                <CIcon icon={cilTrash} />
                              </CButton>
                            </div>
                          </CTableDataCell>
                        )}
                      </CTableRow>
                    )
                  })
                )}
              </CTableBody>
            </CTable>
          )}
        </CCardBody>
      </CCard>

      {/* Modal Tambah Pengguna (Khusus ADMIN) */}
      <CModal visible={createOpen} onClose={handleCloseCreateModal} backdrop="static">
        <CModalHeader>
          <CModalTitle>Tambah Pengguna Baru</CModalTitle>
        </CModalHeader>
        <CForm onSubmit={handleCreateUser}>
          <CModalBody>
            <div className="mb-3">
              <CFormLabel htmlFor="create-user-name">Nama Lengkap</CFormLabel>
              <CFormInput
                id="create-user-name"
                maxLength={120}
                placeholder="Nama pengguna"
                value={createForm.name}
                onChange={(e) => setCreateForm((prev) => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>
            <div className="mb-3">
              <CFormLabel htmlFor="create-user-email">Alamat Email</CFormLabel>
              <CFormInput
                id="create-user-email"
                type="email"
                maxLength={191}
                placeholder="pengguna@eduwisata.id"
                value={createForm.email}
                onChange={(e) => setCreateForm((prev) => ({ ...prev, email: e.target.value }))}
                required
              />
            </div>
            <div className="mb-3">
              <CFormLabel htmlFor="create-user-password">Password Awal</CFormLabel>
              <CFormInput
                id="create-user-password"
                type="password"
                maxLength={100}
                placeholder="Minimal 10 karakter"
                value={createForm.password}
                onChange={(e) => setCreateForm((prev) => ({ ...prev, password: e.target.value }))}
                required
              />
              <div className="form-text">{PASSWORD_HINT_TEXT}</div>
            </div>
            <div className="mb-3">
              <CFormLabel htmlFor="create-user-role">Role Pengguna</CFormLabel>
              <CFormSelect
                id="create-user-role"
                value={createForm.role}
                onChange={(e) => setCreateForm((prev) => ({ ...prev, role: e.target.value }))}
              >
                <option value="EDITOR">EDITOR</option>
                <option value="ADMIN">ADMIN</option>
              </CFormSelect>
            </div>
            <CFormSwitch
              id="create-user-active"
              label="Akun Langsung Aktif"
              checked={createForm.isActive}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, isActive: e.target.checked }))}
            />
          </CModalBody>
          <CModalFooter>
            <CButton
              color="secondary"
              variant="ghost"
              disabled={savingCreate}
              onClick={handleCloseCreateModal}
            >
              Batal
            </CButton>
            <CButton color="primary" type="submit" disabled={savingCreate}>
              {savingCreate ? 'Menyimpan...' : 'Buat Akun'}
            </CButton>
          </CModalFooter>
        </CForm>
      </CModal>

      {/* Modal Edit Pengguna / Role */}
      <CModal visible={Boolean(editTarget)} onClose={handleCloseEditModal} backdrop="static">
        <CModalHeader>
          <CModalTitle>Edit Pengguna</CModalTitle>
        </CModalHeader>
        <CForm onSubmit={handleSaveEdit}>
          <CModalBody>
            <div className="mb-3">
              <CFormLabel htmlFor="edit-user-name">Nama</CFormLabel>
              <CFormInput
                id="edit-user-name"
                maxLength={120}
                value={editForm.name}
                onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>
            <div className="mb-3">
              <CFormLabel htmlFor="edit-user-role">Role Pengguna</CFormLabel>
              <CFormSelect
                id="edit-user-role"
                value={editForm.role}
                disabled={editTarget?.id === currentUser?.id}
                onChange={(e) => setEditForm((prev) => ({ ...prev, role: e.target.value }))}
              >
                <option value="ADMIN">ADMIN</option>
                <option value="EDITOR">EDITOR</option>
              </CFormSelect>
              {editTarget?.id === currentUser?.id && (
                <div className="form-text">Anda tidak dapat mengubah role akun sendiri.</div>
              )}
            </div>
            <CFormSwitch
              id="edit-user-active"
              label="Akun Aktif"
              checked={editForm.isActive}
              disabled={editTarget?.id === currentUser?.id}
              onChange={(e) => setEditForm((prev) => ({ ...prev, isActive: e.target.checked }))}
            />
          </CModalBody>
          <CModalFooter>
            <CButton
              color="secondary"
              variant="ghost"
              disabled={savingEdit}
              onClick={handleCloseEditModal}
            >
              Batal
            </CButton>
            <CButton color="primary" type="submit" disabled={savingEdit}>
              {savingEdit ? 'Menyimpan...' : 'Simpan Perubahan'}
            </CButton>
          </CModalFooter>
        </CForm>
      </CModal>

      {/* Modal Reset Password */}
      <CModal visible={Boolean(resetTarget)} onClose={handleCloseResetModal} backdrop="static">
        <CModalHeader>
          <CModalTitle>Reset Password Pengguna</CModalTitle>
        </CModalHeader>
        <CForm onSubmit={handleConfirmResetPassword}>
          <CModalBody>
            <p className="small text-body-secondary">
              Atur password baru untuk <strong>{resetTarget?.name}</strong> ({resetTarget?.email}).
            </p>
            <CFormLabel htmlFor="admin-reset-pass">Password Baru</CFormLabel>
            <CFormInput
              id="admin-reset-pass"
              type="password"
              maxLength={100}
              placeholder="Minimal 10 karakter"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <div className="form-text">{PASSWORD_HINT_TEXT}</div>
          </CModalBody>
          <CModalFooter>
            <CButton
              color="secondary"
              variant="ghost"
              disabled={savingReset}
              onClick={handleCloseResetModal}
            >
              Batal
            </CButton>
            <CButton color="warning" type="submit" disabled={savingReset}>
              {savingReset ? 'Mereset...' : 'Reset Password'}
            </CButton>
          </CModalFooter>
        </CForm>
      </CModal>

      {/* Modal Hapus Pengguna */}
      <CModal visible={Boolean(deleteTarget)} onClose={() => !deleting && setDeleteTarget(null)}>
        <CModalHeader>
          <CModalTitle>Hapus Pengguna</CModalTitle>
        </CModalHeader>
        <CModalBody>
          Apakah Anda yakin ingin menghapus pengguna <strong>{deleteTarget?.name}</strong>? Tindakan
          ini permanen.
        </CModalBody>
        <CModalFooter>
          <CButton
            color="secondary"
            variant="ghost"
            disabled={deleting}
            onClick={() => setDeleteTarget(null)}
          >
            Batal
          </CButton>
          <CButton color="danger" disabled={deleting} onClick={handleConfirmDelete}>
            {deleting ? 'Menghapus...' : 'Ya, Hapus Pengguna'}
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default DaftarPengguna
