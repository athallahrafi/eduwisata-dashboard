import React, { useMemo, useState } from 'react'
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
  CFormSwitch,
  CFormTextarea,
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
  cilCloudUpload,
  cilCommentSquare,
  cilExternalLink,
  cilPencil,
  cilPlus,
  cilReload,
  cilSearch,
  cilTrash,
} from '@coreui/icons'
import { useCms } from '../../context/CmsContext'
import { useConfirm } from '../../context/ConfirmDialogContext'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import { formatApiErrorMessage } from '../../services/apiClient'
import { formatDate } from '../../utils/cmsHelpers'

const emptyForm = {
  title: '',
  author: '',
  content: '',
  coverImage: '',
  socialUrl: '',
}

const isValidHttpUrl = (value) => {
  if (!value || !value.trim()) return true
  try {
    const parsed = new URL(value.trim())
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

const isValidImageInput = (value) => {
  if (!value || !value.trim()) return true
  const trimmed = value.trim()
  if (trimmed.startsWith('/') || trimmed.startsWith('data:image/')) return true
  return isValidHttpUrl(trimmed)
}

const TestimoniList = () => {
  const confirm = useConfirm()
  const {
    testimonials,
    testimonialsVisible,
    loading,
    error: cmsError,
    refreshAll,
    toggleTestimonialsVisible,
    addTestimonial,
    updateTestimonial,
    deleteTestimonial,
    uploadImage,
  } = useCms()

  const [search, setSearch] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [togglingVisibility, setTogglingVisibility] = useState(false)

  // Modal Tambah / Ubah
  const [formModalVisible, setFormModalVisible] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [initialFormData, setInitialFormData] = useState(emptyForm)
  const [formError, setFormError] = useState('')
  const [uploadingCover, setUploadingCover] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const isModalDirty = useMemo(
    () => formModalVisible && JSON.stringify(formData) !== JSON.stringify(initialFormData),
    [formModalVisible, formData, initialFormData],
  )
  useUnsavedChanges(
    isModalDirty,
    'Anda memiliki perubahan pada form testimoni yang belum disimpan. Meninggalkan atau memuat ulang halaman akan menghapus isi form tersebut. Apakah Anda yakin?',
  )

  // Modal Hapus
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const filteredTestimonials = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = Array.isArray(testimonials) ? testimonials : []
    if (!q) return list
    return list.filter(
      (item) =>
        (item?.title || '').toLowerCase().includes(q) ||
        (item?.author || '').toLowerCase().includes(q) ||
        (item?.content || '').toLowerCase().includes(q),
    )
  }, [testimonials, search])

  const handleToggleVisibility = async () => {
    const nextVisible = !testimonialsVisible
    const confirmed = await confirm({
      title: 'Konfirmasi Ubah Visibilitas Testimoni',
      message: nextVisible
        ? 'Apakah Anda yakin ingin menampilkan bagian testimoni pada landing page?'
        : 'Apakah Anda yakin ingin menyembunyikan bagian testimoni dari landing page?',
      confirmText: nextVisible ? 'Ya, Tampilkan' : 'Ya, Sembunyikan',
      cancelText: 'Batal',
      confirmColor: nextVisible ? 'success' : 'warning',
    })
    if (!confirmed) return

    setTogglingVisibility(true)
    try {
      await toggleTestimonialsVisible(nextVisible)
      setFeedback({
        color: 'success',
        text: nextVisible
          ? 'Bagian testimoni sekarang ditampilkan di landing page (jika minimal 1 testimoni tersedia).'
          : 'Bagian testimoni disembunyikan dari landing page.',
      })
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal mengubah pengaturan visibilitas testimoni.'),
      })
    } finally {
      setTogglingVisibility(false)
    }
  }

  const openCreateModal = () => {
    setEditingId(null)
    setFormData(emptyForm)
    setInitialFormData(emptyForm)
    setFormError('')
    setFormModalVisible(true)
  }

  const openEditModal = (item) => {
    const nextData = {
      title: item.title || '',
      author: item.author || '',
      content: item.content || '',
      coverImage: item.coverImage || '',
      socialUrl: item.socialUrl || '',
    }
    setEditingId(item.id)
    setFormData(nextData)
    setInitialFormData(nextData)
    setFormError('')
    setFormModalVisible(true)
  }

  const handleCloseFormModal = async () => {
    if (submitting || uploadingCover) return
    if (isModalDirty) {
      const confirmed = await confirm({
        title: 'Batalkan Perubahan Testimoni?',
        message:
          'Isi field form testimoni yang belum disimpan akan hilang. Apakah Anda yakin ingin menutup form ini?',
        confirmText: 'Ya, Tutup Form',
        cancelText: 'Kembali Mengisi',
        confirmColor: 'warning',
      })
      if (!confirmed) return
    }
    setFormModalVisible(false)
  }

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploadingCover(true)
    setFormError('')
    try {
      const uploaded = await uploadImage(file)
      setFormData((prev) => ({ ...prev, coverImage: uploaded.url }))
    } catch (err) {
      setFormError(formatApiErrorMessage(err, 'Gagal mengunggah foto sampul testimoni.'))
    } finally {
      setUploadingCover(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    const title = formData.title.trim()
    const author = formData.author.trim()
    const content = formData.content.trim()
    const coverImage = formData.coverImage.trim()
    const socialUrl = formData.socialUrl.trim()

    if (title.length < 2) {
      setFormError('Nama testimoni minimal 2 karakter.')
      return
    }
    if (author.length < 2) {
      setFormError('Nama pemberi testimoni minimal 2 karakter.')
      return
    }
    if (content.length < 5) {
      setFormError('Isi singkat testimoni minimal 5 karakter.')
      return
    }
    if (!isValidImageInput(coverImage)) {
      setFormError('Foto sampul harus berupa URL valid (http:// atau https://).')
      return
    }
    if (!isValidHttpUrl(socialUrl)) {
      setFormError('Link sosial media harus diawali http:// atau https://.')
      return
    }

    if (editingId) {
      const confirmed = await confirm({
        title: 'Konfirmasi Simpan Perubahan Testimoni',
        message: `Apakah Anda yakin ingin menyimpan perubahan pada testimoni "${title}"?`,
        confirmText: 'Ya, Simpan Perubahan',
        cancelText: 'Batal',
        confirmColor: 'primary',
      })
      if (!confirmed) return
    }

    setSubmitting(true)
    setFormError('')
    try {
      if (editingId) {
        await updateTestimonial(editingId, { title, author, content, coverImage, socialUrl })
        setFeedback({ color: 'success', text: `Testimoni "${title}" berhasil diperbarui.` })
      } else {
        await addTestimonial({ title, author, content, coverImage, socialUrl })
        setFeedback({ color: 'success', text: `Testimoni "${title}" berhasil ditambahkan.` })
      }
      setFormModalVisible(false)
    } catch (err) {
      setFormError(formatApiErrorMessage(err, 'Gagal menyimpan testimoni.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    const deletedTitle = deleteTarget.title
    setDeleting(true)
    try {
      await deleteTestimonial(deleteTarget.id)
      setDeleteTarget(null)
      setFeedback({ color: 'info', text: `Testimoni "${deletedTitle}" telah dihapus.` })
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal menghapus testimoni.'),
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
          <h3 className="mb-1">Manajemen Testimoni</h3>
          <p className="text-body-secondary mb-0">
            Atur visibilitas bagian testimoni dan kelola testimoni pengunjung untuk ditampilkan di
            landing page Eduwisata Belik Ayu.
          </p>
        </CCol>
        <CCol xs={12} md={4} className="text-md-end d-flex justify-content-md-end gap-2">
          <CButton color="secondary" variant="outline" onClick={refreshAll} disabled={loading}>
            <CIcon icon={cilReload} className="me-1" />
            Muat Ulang
          </CButton>
          <CButton color="primary" onClick={openCreateModal}>
            <CIcon icon={cilPlus} className="me-2" />
            Tambah Testimoni
          </CButton>
        </CCol>
      </CRow>

      {cmsError && (
        <CAlert color="danger" className="mb-4">
          {cmsError}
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

      {/* Pengaturan Visibilitas Bagian Testimoni */}
      <CCard className="mb-4">
        <CCardBody className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="fw-semibold">Tampilkan Bagian Testimoni di Landing Page</span>
              <CBadge color={testimonialsVisible ? 'success' : 'secondary'}>
                {testimonialsVisible ? 'Ditampilkan' : 'Disembunyikan'}
              </CBadge>
            </div>
            <p className="text-body-secondary small mb-0">
              {testimonialsVisible
                ? testimonials.length === 0
                  ? 'Aktif, namun belum ada data testimoni sehingga bagian testimoni otomatis disembunyikan agar tidak kosong.'
                  : `Bagian testimoni akan menampilkan ${testimonials.length} testimoni pada halaman utama.`
                : 'Bagian testimoni sedang dimatikan dan tidak akan ditampilkan di halaman utama.'}
            </p>
          </div>
          <div className="d-flex align-items-center gap-2">
            {togglingVisibility && <CSpinner size="sm" color="primary" />}
            <CFormSwitch
              id="toggle-testimonials-visible"
              size="lg"
              label={testimonialsVisible ? 'Aktif' : 'Nonaktif'}
              checked={testimonialsVisible}
              disabled={togglingVisibility}
              onChange={handleToggleVisibility}
            />
          </div>
        </CCardBody>
      </CCard>

      <CCard className="mb-4">
        <CCardHeader className="d-flex flex-wrap justify-content-between align-items-center gap-3 py-3">
          <div className="d-flex align-items-center gap-2 fw-semibold">
            <CIcon icon={cilCommentSquare} />
            <span>Daftar Testimoni ({filteredTestimonials.length})</span>
            {loading && <CSpinner size="sm" color="primary" />}
          </div>
          <div style={{ minWidth: '260px', maxWidth: '340px', width: '100%' }}>
            <CInputGroup size="sm">
              <CInputGroupText>
                <CIcon icon={cilSearch} />
              </CInputGroupText>
              <CFormInput
                type="search"
                placeholder="Cari nama, pemberi, atau isi..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </CInputGroup>
          </div>
        </CCardHeader>
        <CCardBody className="p-0">
          <CTable hover responsive align="middle" className="mb-0">
            <CTableHead className="bg-body-tertiary">
              <CTableRow>
                <CTableHeaderCell className="ps-4">Sampul</CTableHeaderCell>
                <CTableHeaderCell>Nama Testimoni</CTableHeaderCell>
                <CTableHeaderCell>Pemberi Testimoni</CTableHeaderCell>
                <CTableHeaderCell>Isi Singkat</CTableHeaderCell>
                <CTableHeaderCell>Sosial Media</CTableHeaderCell>
                <CTableHeaderCell>Dibuat</CTableHeaderCell>
                <CTableHeaderCell className="text-end pe-4">Aksi</CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {loading && filteredTestimonials.length === 0 ? (
                <CTableRow>
                  <CTableDataCell colSpan={7} className="text-center py-5">
                    <CSpinner color="primary" />
                  </CTableDataCell>
                </CTableRow>
              ) : filteredTestimonials.length === 0 ? (
                <CTableRow>
                  <CTableDataCell colSpan={7} className="text-center py-5 text-body-secondary">
                    {search
                      ? 'Tidak ada testimoni yang cocok dengan kata kunci pencarian.'
                      : 'Belum ada testimoni. Klik "Tambah Testimoni" untuk menambahkan data pertama.'}
                  </CTableDataCell>
                </CTableRow>
              ) : (
                filteredTestimonials.map((item) => (
                  <CTableRow key={item.id}>
                    <CTableDataCell className="ps-4">
                      <img
                        src={
                          item.coverImage ||
                          'https://placehold.co/100x100/2D4F3C/FAF7F2?text=100x100'
                        }
                        alt={item.title}
                        width={56}
                        height={56}
                        style={{ width: '56px', height: '56px', objectFit: 'cover' }}
                        className="rounded border"
                      />
                    </CTableDataCell>
                    <CTableDataCell className="fw-semibold">{item.title}</CTableDataCell>
                    <CTableDataCell>{item.author}</CTableDataCell>
                    <CTableDataCell style={{ maxWidth: '320px' }}>
                      <span className="text-body-secondary small">{item.content}</span>
                    </CTableDataCell>
                    <CTableDataCell>
                      {item.socialUrl ? (
                        <a
                          href={item.socialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="small text-decoration-none d-inline-flex align-items-center gap-1"
                        >
                          <span>Lihat Testimoni</span>
                          <CIcon icon={cilExternalLink} size="sm" />
                        </a>
                      ) : (
                        <span className="text-body-secondary small">-</span>
                      )}
                    </CTableDataCell>
                    <CTableDataCell className="small text-body-secondary">
                      {formatDate(item.createdAt)}
                    </CTableDataCell>
                    <CTableDataCell className="text-end pe-4">
                      <div className="d-inline-flex gap-2">
                        <CButton
                          color="info"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditModal(item)}
                          title="Ubah testimoni"
                        >
                          <CIcon icon={cilPencil} className="me-1" />
                          Ubah
                        </CButton>
                        <CButton
                          color="danger"
                          variant="outline"
                          size="sm"
                          onClick={() => setDeleteTarget(item)}
                          title="Hapus testimoni"
                        >
                          <CIcon icon={cilTrash} className="me-1" />
                          Hapus
                        </CButton>
                      </div>
                    </CTableDataCell>
                  </CTableRow>
                ))
              )}
            </CTableBody>
          </CTable>
        </CCardBody>
      </CCard>

      {/* Modal Tambah / Ubah Testimoni */}
      <CModal visible={formModalVisible} onClose={handleCloseFormModal} backdrop="static">
        <CForm onSubmit={handleSave}>
          <CModalHeader>
            <CModalTitle>{editingId ? 'Ubah Testimoni' : 'Tambah Testimoni Baru'}</CModalTitle>
          </CModalHeader>
          <CModalBody>
            {formError && (
              <CAlert color="danger" className="py-2 small">
                {formError}
              </CAlert>
            )}
            <div className="mb-3">
              <CFormLabel htmlFor="testimonial-cover-url">Sampul Foto (100x100px)</CFormLabel>
              <div className="d-flex align-items-center gap-3 mb-2">
                <img
                  src={
                    formData.coverImage || 'https://placehold.co/100x100/2D4F3C/FAF7F2?text=100x100'
                  }
                  alt="Pratinjau sampul testimoni"
                  width={100}
                  height={100}
                  style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                  className="rounded border flex-shrink-0"
                />
                <div className="flex-grow-1">
                  <CFormInput
                    id="testimonial-cover-url"
                    type="text"
                    placeholder="https://... atau unggah foto"
                    value={formData.coverImage}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, coverImage: e.target.value }))
                    }
                    className="mb-2"
                  />
                  <label className="btn btn-sm btn-outline-primary mb-0">
                    {uploadingCover ? (
                      <>
                        <CSpinner size="sm" className="me-1" /> Mengunggah...
                      </>
                    ) : (
                      <>
                        <CIcon icon={cilCloudUpload} className="me-1" /> Unggah Foto Sampul
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      disabled={uploadingCover}
                      onChange={handleCoverUpload}
                    />
                  </label>
                </div>
              </div>
              <div className="form-text">
                Ditampilkan berukuran 100x100px pada kartu testimoni di landing page.
              </div>
            </div>
            <div className="mb-3">
              <CFormLabel htmlFor="testimonial-title">
                Nama Testimoni <span className="text-danger">*</span>
              </CFormLabel>
              <CFormInput
                id="testimonial-title"
                maxLength={160}
                placeholder="Contoh: Outing Class Seru di Belik Ayu"
                value={formData.title}
                onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                required
              />
            </div>
            <div className="mb-3">
              <CFormLabel htmlFor="testimonial-author">
                Siapa yang Memberikan Testimoni <span className="text-danger">*</span>
              </CFormLabel>
              <CFormInput
                id="testimonial-author"
                maxLength={120}
                placeholder="Contoh: Ibu Sari (SDN 1 Playen)"
                value={formData.author}
                onChange={(e) => setFormData((prev) => ({ ...prev, author: e.target.value }))}
                required
              />
            </div>
            <div className="mb-3">
              <CFormLabel htmlFor="testimonial-content">
                Isi Singkat Testimoni <span className="text-danger">*</span>
              </CFormLabel>
              <CFormTextarea
                id="testimonial-content"
                rows={3}
                maxLength={500}
                placeholder="Tulis kesan dan pengalaman singkat pengunjung..."
                value={formData.content}
                onChange={(e) => setFormData((prev) => ({ ...prev, content: e.target.value }))}
                required
              />
            </div>
            <div className="mb-0">
              <CFormLabel htmlFor="testimonial-social-url">Link Sosial Media</CFormLabel>
              <CFormInput
                id="testimonial-social-url"
                type="url"
                maxLength={500}
                placeholder="https://instagram.com/username"
                value={formData.socialUrl}
                onChange={(e) => setFormData((prev) => ({ ...prev, socialUrl: e.target.value }))}
              />
              <div className="form-text">
                Tautan tujuan tombol &ldquo;Lihat Testimoni&rdquo; menuju sosial media pemberi
                testimoni.
              </div>
            </div>
          </CModalBody>
          <CModalFooter>
            <CButton
              color="secondary"
              variant="ghost"
              disabled={submitting || uploadingCover}
              onClick={handleCloseFormModal}
            >
              Batal
            </CButton>
            <CButton color="primary" type="submit" disabled={submitting || uploadingCover}>
              {submitting ? (
                <>
                  <CSpinner size="sm" className="me-1" /> Menyimpan...
                </>
              ) : editingId ? (
                'Simpan Perubahan'
              ) : (
                'Simpan Testimoni'
              )}
            </CButton>
          </CModalFooter>
        </CForm>
      </CModal>

      {/* Modal Konfirmasi Hapus */}
      <CModal visible={Boolean(deleteTarget)} onClose={() => !deleting && setDeleteTarget(null)}>
        <CModalHeader>
          <CModalTitle>Hapus Testimoni</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <p className="mb-0">
            Apakah Anda yakin ingin menghapus testimoni <strong>{deleteTarget?.title}</strong> oleh{' '}
            <strong>{deleteTarget?.author}</strong>?
          </p>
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
            {deleting ? 'Menghapus...' : 'Ya, Hapus Testimoni'}
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default TestimoniList
