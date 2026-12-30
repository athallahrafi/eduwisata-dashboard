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
  CFormTextarea,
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
  cilArrowBottom,
  cilArrowTop,
  cilCloudUpload,
  cilHistory,
  cilLayers,
  cilPencil,
  cilPlus,
  cilReload,
  cilTrash,
} from '@coreui/icons'
import { useCms } from '../../context/CmsContext'
import { useConfirm } from '../../context/ConfirmDialogContext'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import { formatApiErrorMessage } from '../../services/apiClient'
import { createSvgPlaceholder } from '../../utils/cmsHelpers'

const DEFAULT_SLIDE_PREVIEW = createSvgPlaceholder('Foto Bawaan Tema', '#2D4F3C', '#1e3629')

const emptySlideForm = {
  imageUrl: '',
  title: '',
  description: '',
  alt: '',
}

const isValidImageInput = (value) => {
  if (!value || !value.trim()) return true
  const trimmed = value.trim()
  if (trimmed.startsWith('/') || trimmed.startsWith('data:image/')) return true
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

const CarouselManager = () => {
  const confirm = useConfirm()
  const {
    carouselSlides,
    loading,
    error: cmsError,
    refreshAll,
    saveCarouselSlides,
    resetCarouselSlides,
    uploadImage,
  } = useCms()

  const [feedback, setFeedback] = useState(null)
  const [savingOrder, setSavingOrder] = useState(false)

  // Modal Tambah / Ubah Slide
  const [modalVisible, setModalVisible] = useState(false)
  const [editingIndex, setEditingIndex] = useState(null)
  const [formData, setFormData] = useState(emptySlideForm)
  const [initialFormData, setInitialFormData] = useState(emptySlideForm)
  const [formError, setFormError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const isModalDirty = useMemo(
    () => modalVisible && JSON.stringify(formData) !== JSON.stringify(initialFormData),
    [modalVisible, formData, initialFormData],
  )
  useUnsavedChanges(
    isModalDirty,
    'Anda memiliki perubahan pada form slide carousel yang belum disimpan. Meninggalkan atau memuat ulang halaman akan menghapus isi form tersebut. Apakah Anda yakin?',
  )

  // Modal Hapus & Reset
  const [deleteIndex, setDeleteIndex] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [resetModalVisible, setResetModalVisible] = useState(false)
  const [resetting, setResetting] = useState(false)

  const slides = Array.isArray(carouselSlides) ? carouselSlides : []

  const openCreateModal = () => {
    setEditingIndex(null)
    setFormData(emptySlideForm)
    setInitialFormData(emptySlideForm)
    setFormError('')
    setModalVisible(true)
  }

  const openEditModal = (slide, index) => {
    const nextData = {
      imageUrl: slide.imageUrl || '',
      title: slide.title || '',
      description: slide.description || '',
      alt: slide.alt || '',
    }
    setEditingIndex(index)
    setFormData(nextData)
    setInitialFormData(nextData)
    setFormError('')
    setModalVisible(true)
  }

  const handleCloseModal = async () => {
    if (submitting || uploading) return
    if (isModalDirty) {
      const confirmed = await confirm({
        title: 'Batalkan Perubahan Slide Carousel?',
        message:
          'Isi field form slide carousel yang belum disimpan akan hilang. Apakah Anda yakin ingin menutup form ini?',
        confirmText: 'Ya, Tutup Form',
        cancelText: 'Kembali Mengisi',
        confirmColor: 'warning',
      })
      if (!confirmed) return
    }
    setModalVisible(false)
  }

  const handleUploadSlideImage = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    setFormError('')
    try {
      const uploaded = await uploadImage(file)
      setFormData((prev) => ({ ...prev, imageUrl: uploaded.url }))
    } catch (err) {
      setFormError(formatApiErrorMessage(err, 'Gagal mengunggah gambar slide carousel.'))
    } finally {
      setUploading(false)
    }
  }

  const handleSaveSlide = async (e) => {
    e.preventDefault()
    const title = formData.title.trim()
    const description = formData.description.trim()
    const imageUrl = formData.imageUrl.trim()
    const alt = formData.alt.trim() || title

    if (!title) {
      setFormError('Judul/keterangan utama slide carousel wajib diisi.')
      return
    }
    if (!isValidImageInput(imageUrl)) {
      setFormError('URL gambar harus diawali http://, https://, atau hasil unggahan.')
      return
    }

    if (editingIndex !== null) {
      const confirmed = await confirm({
        title: 'Konfirmasi Simpan Perubahan Slide',
        message: `Apakah Anda yakin ingin menyimpan perubahan pada slide "${title}"?`,
        confirmText: 'Ya, Simpan Perubahan',
        cancelText: 'Batal',
        confirmColor: 'primary',
      })
      if (!confirmed) return
    }

    const nextSlides = [...slides]
    if (editingIndex !== null) {
      nextSlides[editingIndex] = {
        ...nextSlides[editingIndex],
        imageUrl,
        title,
        description,
        alt,
      }
    } else {
      nextSlides.push({
        id: `slide-${Date.now()}`,
        imageUrl,
        title,
        description,
        alt,
      })
    }

    setSubmitting(true)
    setFormError('')
    try {
      await saveCarouselSlides(nextSlides)
      setModalVisible(false)
      setFeedback({
        color: 'success',
        text:
          editingIndex !== null
            ? `Slide "${title}" berhasil diperbarui.`
            : `Slide "${title}" berhasil ditambahkan ke carousel.`,
      })
    } catch (err) {
      setFormError(formatApiErrorMessage(err, 'Gagal menyimpan slide carousel.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleMoveSlide = async (index, direction) => {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= slides.length) return
    const nextSlides = [...slides]
    const [moved] = nextSlides.splice(index, 1)
    nextSlides.splice(targetIndex, 0, moved)

    setSavingOrder(true)
    setFeedback(null)
    try {
      await saveCarouselSlides(nextSlides)
      setFeedback({ color: 'success', text: 'Urutan slide carousel berhasil diperbarui.' })
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal mengubah urutan slide carousel.'),
      })
    } finally {
      setSavingOrder(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (deleteIndex === null) return
    const targetSlide = slides[deleteIndex]
    const nextSlides = slides.filter((_, idx) => idx !== deleteIndex)

    setDeleting(true)
    try {
      await saveCarouselSlides(nextSlides)
      setDeleteIndex(null)
      setFeedback({
        color: 'info',
        text: `Slide "${targetSlide?.title || `#${deleteIndex + 1}`}" telah dihapus dari carousel.`,
      })
    } catch (err) {
      setDeleteIndex(null)
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal menghapus slide carousel.'),
      })
    } finally {
      setDeleting(false)
    }
  }

  const handleConfirmReset = async () => {
    setResetting(true)
    try {
      await resetCarouselSlides()
      setResetModalVisible(false)
      setFeedback({
        color: 'info',
        text: 'Slide carousel dikembalikan ke 3 slide bawaan tema.',
      })
    } catch (err) {
      setResetModalVisible(false)
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal mereset carousel.'),
      })
    } finally {
      setResetting(false)
    }
  }

  return (
    <>
      <CRow className="mb-4 align-items-center g-3">
        <CCol xs={12} md={7}>
          <h3 className="mb-1">Manajemen Carousel Beranda</h3>
          <p className="text-body-secondary mb-0">
            Tambah, hapus, ubah foto, urutan, dan keterangan slide carousel pada halaman beranda (
            <code>eduwisata-page</code>).
          </p>
        </CCol>
        <CCol xs={12} md={5} className="text-md-end d-flex flex-wrap justify-content-md-end gap-2">
          <CButton color="secondary" variant="outline" onClick={refreshAll} disabled={loading}>
            <CIcon icon={cilReload} className="me-1" />
            Muat Ulang
          </CButton>
          <CButton
            color="warning"
            variant="outline"
            onClick={() => setResetModalVisible(true)}
            disabled={savingOrder}
          >
            <CIcon icon={cilHistory} className="me-1" />
            Reset
          </CButton>
          <CButton color="primary" onClick={openCreateModal}>
            <CIcon icon={cilPlus} className="me-2" />
            Tambah Slide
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

      <CCard className="mb-4">
        <CCardHeader className="d-flex flex-wrap justify-content-between align-items-center gap-2 py-3">
          <div className="d-flex align-items-center gap-2 fw-semibold">
            <CIcon icon={cilLayers} />
            <span>Daftar Slide Carousel ({slides.length})</span>
            {(loading || savingOrder) && <CSpinner size="sm" color="primary" />}
          </div>
          <span className="small text-body-secondary">
            Ukuran tampilan seragam full-width (tinggi 380px desktop / 320px mobile)
          </span>
        </CCardHeader>
        <CCardBody className="p-0">
          <CTable hover responsive align="middle" className="mb-0">
            <CTableHead className="bg-body-tertiary">
              <CTableRow>
                <CTableHeaderCell className="ps-4" style={{ width: '70px' }}>
                  Urutan
                </CTableHeaderCell>
                <CTableHeaderCell style={{ width: '160px' }}>Foto Slide</CTableHeaderCell>
                <CTableHeaderCell>Judul &amp; Keterangan</CTableHeaderCell>
                <CTableHeaderCell>Status Foto</CTableHeaderCell>
                <CTableHeaderCell className="text-end pe-4">Aksi</CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {slides.length === 0 ? (
                <CTableRow>
                  <CTableDataCell colSpan={5} className="text-center py-5 text-body-secondary">
                    Belum ada slide carousel. Klik &ldquo;Tambah Slide&rdquo; untuk menambahkan
                    banner carousel pertama.
                  </CTableDataCell>
                </CTableRow>
              ) : (
                slides.map((slide, idx) => (
                  <CTableRow key={slide.id || idx}>
                    <CTableDataCell className="ps-4">
                      <div className="d-flex align-items-center gap-1">
                        <CBadge color="secondary">#{idx + 1}</CBadge>
                        <div className="d-flex flex-column gap-1">
                          <CButton
                            color="light"
                            size="sm"
                            className="py-0 px-1 border"
                            disabled={idx === 0 || savingOrder}
                            onClick={() => handleMoveSlide(idx, -1)}
                            title="Geser ke atas"
                          >
                            <CIcon icon={cilArrowTop} size="sm" />
                          </CButton>
                          <CButton
                            color="light"
                            size="sm"
                            className="py-0 px-1 border"
                            disabled={idx === slides.length - 1 || savingOrder}
                            onClick={() => handleMoveSlide(idx, 1)}
                            title="Geser ke bawah"
                          >
                            <CIcon icon={cilArrowBottom} size="sm" />
                          </CButton>
                        </div>
                      </div>
                    </CTableDataCell>
                    <CTableDataCell>
                      <img
                        src={slide.imageUrl || DEFAULT_SLIDE_PREVIEW}
                        alt={slide.alt || slide.title}
                        style={{ width: '140px', height: '76px', objectFit: 'cover' }}
                        className="rounded border"
                      />
                    </CTableDataCell>
                    <CTableDataCell style={{ maxWidth: '380px' }}>
                      <div className="fw-semibold mb-1">{slide.title}</div>
                      <div className="small text-body-secondary">
                        {slide.description || 'Tanpa keterangan tambahan'}
                      </div>
                    </CTableDataCell>
                    <CTableDataCell>
                      <CBadge color={slide.imageUrl ? 'success' : 'info'}>
                        {slide.imageUrl ? 'Foto Kustom' : 'Bawaan Tema'}
                      </CBadge>
                    </CTableDataCell>
                    <CTableDataCell className="text-end pe-4">
                      <div className="d-inline-flex gap-2">
                        <CButton
                          color="info"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditModal(slide, idx)}
                        >
                          <CIcon icon={cilPencil} className="me-1" />
                          Ubah
                        </CButton>
                        <CButton
                          color="danger"
                          variant="outline"
                          size="sm"
                          onClick={() => setDeleteIndex(idx)}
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

      {/* Modal Tambah / Ubah Slide Carousel */}
      <CModal visible={modalVisible} onClose={handleCloseModal} backdrop="static">
        <CForm onSubmit={handleSaveSlide}>
          <CModalHeader>
            <CModalTitle>
              {editingIndex !== null ? `Ubah Slide #${editingIndex + 1}` : 'Tambah Slide Carousel'}
            </CModalTitle>
          </CModalHeader>
          <CModalBody>
            {formError && (
              <CAlert color="danger" className="py-2 small">
                {formError}
              </CAlert>
            )}
            <div className="mb-3">
              <CFormLabel htmlFor="carousel-image-url">Foto Slide Carousel</CFormLabel>
              <img
                src={formData.imageUrl || DEFAULT_SLIDE_PREVIEW}
                alt="Pratinjau slide carousel"
                style={{ width: '100%', height: '160px', objectFit: 'cover' }}
                className="rounded border mb-2 d-block"
              />
              <CFormInput
                id="carousel-image-url"
                type="text"
                placeholder="Kosongkan untuk foto bawaan, atau isi URL / unggah gambar"
                value={formData.imageUrl}
                onChange={(e) => setFormData((prev) => ({ ...prev, imageUrl: e.target.value }))}
                className="mb-2"
              />
              <div className="d-flex flex-wrap gap-2">
                <label className="btn btn-sm btn-outline-primary mb-0">
                  {uploading ? (
                    <>
                      <CSpinner size="sm" className="me-1" /> Mengunggah...
                    </>
                  ) : (
                    <>
                      <CIcon icon={cilCloudUpload} className="me-1" /> Unggah Foto Slide
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    disabled={uploading}
                    onChange={handleUploadSlideImage}
                  />
                </label>
                {formData.imageUrl && (
                  <CButton
                    type="button"
                    color="secondary"
                    variant="outline"
                    size="sm"
                    onClick={() => setFormData((prev) => ({ ...prev, imageUrl: '' }))}
                  >
                    Pakai Foto Bawaan
                  </CButton>
                )}
              </div>
            </div>
            <div className="mb-3">
              <CFormLabel htmlFor="carousel-title">
                Judul Slide <span className="text-danger">*</span>
              </CFormLabel>
              <CFormInput
                id="carousel-title"
                maxLength={160}
                placeholder="Contoh: Belajar Bersama Alam"
                value={formData.title}
                onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                required
              />
            </div>
            <div className="mb-3">
              <CFormLabel htmlFor="carousel-description">Keterangan Slide</CFormLabel>
              <CFormTextarea
                id="carousel-description"
                rows={3}
                maxLength={500}
                placeholder="Keterangan singkat yang tampil di atas banner carousel..."
                value={formData.description}
                onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              />
            </div>
            <div className="mb-0">
              <CFormLabel htmlFor="carousel-alt">Teks Alternatif Foto (Alt)</CFormLabel>
              <CFormInput
                id="carousel-alt"
                maxLength={180}
                placeholder="Opsional (otomatis mengikuti judul jika dikosongkan)"
                value={formData.alt}
                onChange={(e) => setFormData((prev) => ({ ...prev, alt: e.target.value }))}
              />
            </div>
          </CModalBody>
          <CModalFooter>
            <CButton
              color="secondary"
              variant="ghost"
              disabled={submitting || uploading}
              onClick={handleCloseModal}
            >
              Batal
            </CButton>
            <CButton color="primary" type="submit" disabled={submitting || uploading}>
              {submitting ? (
                <>
                  <CSpinner size="sm" className="me-1" /> Menyimpan...
                </>
              ) : editingIndex !== null ? (
                'Simpan Perubahan'
              ) : (
                'Tambah Slide'
              )}
            </CButton>
          </CModalFooter>
        </CForm>
      </CModal>

      {/* Modal Konfirmasi Hapus Slide */}
      <CModal visible={deleteIndex !== null} onClose={() => !deleting && setDeleteIndex(null)}>
        <CModalHeader>
          <CModalTitle>Hapus Slide Carousel</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <p className="mb-0">
            Apakah Anda yakin ingin menghapus slide{' '}
            <strong>{slides[deleteIndex]?.title || `#${(deleteIndex ?? 0) + 1}`}</strong> dari
            carousel beranda?
          </p>
        </CModalBody>
        <CModalFooter>
          <CButton
            color="secondary"
            variant="ghost"
            disabled={deleting}
            onClick={() => setDeleteIndex(null)}
          >
            Batal
          </CButton>
          <CButton color="danger" disabled={deleting} onClick={handleConfirmDelete}>
            {deleting ? 'Menghapus...' : 'Ya, Hapus Slide'}
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Modal Konfirmasi Reset Carousel */}
      <CModal visible={resetModalVisible} onClose={() => !resetting && setResetModalVisible(false)}>
        <CModalHeader>
          <CModalTitle>Reset Carousel ke Default</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <p className="mb-0">
            Kembalikan daftar carousel beranda ke 3 slide bawaan awal? Perubahan slide saat ini akan
            ditimpa.
          </p>
        </CModalBody>
        <CModalFooter>
          <CButton
            color="secondary"
            variant="ghost"
            disabled={resetting}
            onClick={() => setResetModalVisible(false)}
          >
            Batal
          </CButton>
          <CButton color="warning" disabled={resetting} onClick={handleConfirmReset}>
            {resetting ? 'Mereset...' : 'Ya, Reset Carousel'}
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default CarouselManager
