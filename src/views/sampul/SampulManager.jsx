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
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CRow,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilCloudUpload, cilHistory, cilImage, cilReload, cilSave } from '@coreui/icons'
import { DEFAULT_PAGE_COVERS } from '../../constants/defaultAppearance'
import { useCms } from '../../context/CmsContext'
import { useConfirm } from '../../context/ConfirmDialogContext'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import { formatApiErrorMessage } from '../../services/apiClient'
import { createSvgPlaceholder } from '../../utils/cmsHelpers'

const COVER_PAGES = [
  {
    key: 'products',
    title: 'Sampul Halaman Produk',
    route: '/produk',
    description: 'Foto sampul banner di bagian atas halaman Produk & Paket Eduwisata.',
  },
  {
    key: 'articles',
    title: 'Sampul Halaman Artikel',
    route: '/artikel',
    description: 'Foto sampul banner di bagian atas halaman Artikel & Berita Eduwisata.',
  },
  {
    key: 'about',
    title: 'Sampul Halaman Tentang',
    route: '/tentang',
    description: 'Foto sampul banner di bagian atas halaman Tentang Eduwisata Belik Ayu.',
  },
  {
    key: 'partnership',
    title: 'Sampul Halaman Kemitraan',
    route: '/kemitraan',
    description: 'Foto sampul banner di bagian atas halaman Program Kemitraan.',
  },
]

const DEFAULT_COVER_PREVIEW = createSvgPlaceholder('Sampul Bawaan Tema', '#2D4F3C', '#1e3629')

const SampulManager = () => {
  const confirm = useConfirm()
  const {
    pageCovers,
    loading,
    error: cmsError,
    refreshAll,
    savePageCovers,
    resetPageCovers,
    uploadImage,
  } = useCms()

  const [edits, setEdits] = useState({})
  const [uploadingKey, setUploadingKey] = useState('')
  const [saving, setSaving] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [resetModalVisible, setResetModalVisible] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const isDirty = Object.keys(edits).length > 0
  useUnsavedChanges(
    isDirty,
    'Anda memiliki perubahan foto sampul halaman yang belum disimpan. Jika meninggalkan atau memuat ulang halaman, perubahan tersebut akan hilang. Apakah Anda yakin?',
  )

  const draft = useMemo(
    () => ({
      ...DEFAULT_PAGE_COVERS,
      ...(pageCovers || {}),
      ...edits,
    }),
    [pageCovers, edits],
  )

  const handleUploadCover = async (key, e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploadingKey(key)
    setFeedback(null)
    try {
      const uploaded = await uploadImage(file)
      setEdits((prev) => ({ ...prev, [key]: uploaded.url }))
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal mengunggah foto sampul halaman.'),
      })
    } finally {
      setUploadingKey('')
    }
  }

  const handleReload = async () => {
    if (isDirty) {
      const confirmed = await confirm({
        title: 'Konfirmasi Muat Ulang Sampul Halaman',
        message:
          'Apakah Anda yakin ingin memuat ulang data? Reload akan menghapus perubahan foto sampul yang belum disimpan.',
        confirmText: 'Ya, Muat Ulang',
        cancelText: 'Batal',
        confirmColor: 'warning',
      })
      if (!confirmed) return
    }
    setEdits({})
    await refreshAll()
  }

  const handleSave = async (e) => {
    e.preventDefault()
    const confirmed = await confirm({
      title: 'Konfirmasi Simpan Perubahan Sampul',
      message:
        'Apakah Anda yakin ingin menyimpan perubahan foto sampul halaman? Perubahan akan langsung diterapkan ke website publik.',
      confirmText: 'Ya, Simpan Sampul',
      cancelText: 'Batal',
      confirmColor: 'primary',
    })
    if (!confirmed) return

    setSaving(true)
    setFeedback(null)
    try {
      await savePageCovers(draft)
      setEdits({})
      setFeedback({
        color: 'success',
        text: 'Foto sampul halaman berhasil disimpan dan langsung aktif di eduwisata-page.',
      })
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal menyimpan foto sampul halaman.'),
      })
    } finally {
      setSaving(false)
    }
  }

  const handleConfirmReset = async () => {
    setResetting(true)
    setFeedback(null)
    try {
      await resetPageCovers()
      setEdits({})
      setResetModalVisible(false)
      setFeedback({
        color: 'info',
        text: 'Seluruh foto sampul halaman telah dikembalikan ke foto bawaan tema.',
      })
    } catch (err) {
      setResetModalVisible(false)
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal mereset foto sampul halaman.'),
      })
    } finally {
      setResetting(false)
    }
  }

  return (
    <>
      <CRow className="mb-4 align-items-center g-3">
        <CCol xs={12} md={7}>
          <h3 className="mb-1">Manajemen Sampul Halaman</h3>
          <p className="text-body-secondary mb-0">
            Ubah foto sampul full-width (tinggi 380px desktop / 320px mobile, sama dengan carousel
            dan peta) untuk halaman Produk, Artikel, Tentang, dan Kemitraan.
          </p>
        </CCol>
        <CCol xs={12} md={5} className="text-md-end d-flex flex-wrap justify-content-md-end gap-2">
          <CButton color="secondary" variant="outline" onClick={handleReload} disabled={loading}>
            <CIcon icon={cilReload} className="me-1" />
            Muat Ulang
          </CButton>
          <CButton
            color="warning"
            variant="outline"
            onClick={() => setResetModalVisible(true)}
            disabled={saving || resetting}
          >
            <CIcon icon={cilHistory} className="me-1" />
            Reset Bawaan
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

      <CForm onSubmit={handleSave}>
        <CRow className="g-4 mb-4">
          {COVER_PAGES.map((item) => {
            const value = draft[item.key] || ''
            const isUploading = uploadingKey === item.key
            return (
              <CCol xs={12} lg={6} key={item.key}>
                <CCard className="h-100">
                  <CCardHeader className="d-flex justify-content-between align-items-center py-3">
                    <div className="d-flex align-items-center gap-2 fw-semibold">
                      <CIcon icon={cilImage} />
                      <span>{item.title}</span>
                    </div>
                    <CBadge color={value ? 'success' : 'info'}>
                      {value ? 'Sampul Kustom' : 'Bawaan Tema'}
                    </CBadge>
                  </CCardHeader>
                  <CCardBody>
                    <p className="text-body-secondary small mb-3">
                      {item.description} (Rute: <code>{item.route}</code>)
                    </p>
                    <img
                      src={value || DEFAULT_COVER_PREVIEW}
                      alt={item.title}
                      style={{ width: '100%', height: '180px', objectFit: 'cover' }}
                      className="rounded border mb-3 d-block"
                    />
                    <div className="mb-2">
                      <CFormLabel htmlFor={`cover-${item.key}`} className="small fw-semibold">
                        URL Foto Sampul
                      </CFormLabel>
                      <CFormInput
                        id={`cover-${item.key}`}
                        type="text"
                        placeholder="Kosongkan untuk foto bawaan, atau isi URL / unggah foto"
                        value={value}
                        onChange={(e) =>
                          setEdits((prev) => ({ ...prev, [item.key]: e.target.value }))
                        }
                      />
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                      <label className="btn btn-sm btn-outline-primary mb-0">
                        {isUploading ? (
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
                          disabled={Boolean(uploadingKey)}
                          onChange={(e) => handleUploadCover(item.key, e)}
                        />
                      </label>
                      {value && (
                        <CButton
                          type="button"
                          color="secondary"
                          variant="outline"
                          size="sm"
                          onClick={() => setEdits((prev) => ({ ...prev, [item.key]: '' }))}
                        >
                          Pakai Bawaan Tema
                        </CButton>
                      )}
                    </div>
                  </CCardBody>
                </CCard>
              </CCol>
            )
          })}
        </CRow>

        <div className="d-flex justify-content-end mb-4">
          <CButton color="primary" type="submit" disabled={saving || Boolean(uploadingKey)}>
            {saving ? (
              <>
                <CSpinner size="sm" className="me-2" /> Menyimpan Sampul...
              </>
            ) : (
              <>
                <CIcon icon={cilSave} className="me-2" /> Simpan Perubahan Sampul
              </>
            )}
          </CButton>
        </div>
      </CForm>

      {/* Modal Konfirmasi Reset Sampul */}
      <CModal visible={resetModalVisible} onClose={() => !resetting && setResetModalVisible(false)}>
        <CModalHeader>
          <CModalTitle>Reset Sampul Halaman ke Bawaan</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <p className="mb-0">
            Apakah Anda yakin ingin mengembalikan seluruh foto sampul halaman (Produk, Artikel,
            Tentang, Kemitraan) ke foto bawaan tema?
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
            {resetting ? 'Mereset...' : 'Ya, Reset Sampul'}
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default SampulManager
