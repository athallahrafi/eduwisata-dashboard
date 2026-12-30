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
  cilArrowBottom,
  cilArrowTop,
  cilCloudUpload,
  cilExternalLink,
  cilHandshake,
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

const emptyForm = {
  name: '',
  logoUrl: '',
  sector: '',
  cooperationField: '',
  cooperationScope: '',
  story: '',
  impactMetric: '',
  period: '',
  websiteUrl: '',
  isActive: true,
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

const isValidLogoInput = (value) => {
  if (!value || !value.trim()) return true
  const trimmed = value.trim()
  if (trimmed.startsWith('/') || trimmed.startsWith('data:image/')) return true
  return isValidHttpUrl(trimmed)
}

const MitraList = () => {
  const confirm = useConfirm()
  const {
    partners,
    loading,
    error: cmsError,
    refreshAll,
    addPartner,
    updatePartner,
    deletePartner,
    reorderPartners,
    resetPartners,
    uploadImage,
  } = useCms()

  const [search, setSearch] = useState('')
  const [feedback, setFeedback] = useState(null)

  const [formModalVisible, setFormModalVisible] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [initialFormData, setInitialFormData] = useState(emptyForm)
  const [formError, setFormError] = useState('')
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const isModalDirty = useMemo(
    () => formModalVisible && JSON.stringify(formData) !== JSON.stringify(initialFormData),
    [formModalVisible, formData, initialFormData],
  )
  useUnsavedChanges(
    isModalDirty,
    'Anda memiliki perubahan pada form mitra yang belum disimpan. Meninggalkan atau memuat ulang halaman akan menghapus isi form tersebut. Apakah Anda yakin?',
  )

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [resetModalVisible, setResetModalVisible] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [busyId, setBusyId] = useState(null)

  const orderedPartners = useMemo(() => {
    const list = Array.isArray(partners) ? [...partners] : []
    return list.sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
  }, [partners])

  const filteredPartners = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return orderedPartners
    return orderedPartners.filter((item) => {
      const text = [
        item.name,
        item.sector,
        item.cooperationField,
        item.cooperationScope,
        item.impactMetric,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return text.includes(q)
    })
  }, [orderedPartners, search])

  const activeCount = useMemo(
    () => orderedPartners.filter((item) => item.isActive !== false).length,
    [orderedPartners],
  )

  const openCreateModal = () => {
    setEditingId(null)
    setFormData(emptyForm)
    setInitialFormData(emptyForm)
    setFormError('')
    setFormModalVisible(true)
  }

  const openEditModal = (item) => {
    const nextData = {
      name: item.name || '',
      logoUrl: item.logoUrl || '',
      sector: item.sector || '',
      cooperationField: item.cooperationField || '',
      cooperationScope: item.cooperationScope || '',
      story: item.story || '',
      impactMetric: item.impactMetric || '',
      period: item.period || '',
      websiteUrl: item.websiteUrl || '',
      isActive: item.isActive !== false,
    }
    setEditingId(item.id)
    setFormData(nextData)
    setInitialFormData(nextData)
    setFormError('')
    setFormModalVisible(true)
  }

  const handleCloseFormModal = async () => {
    if (submitting || uploadingLogo) return
    if (isModalDirty) {
      const confirmed = await confirm({
        title: 'Batalkan Perubahan Data Mitra?',
        message:
          'Isi field form mitra yang belum disimpan akan hilang. Apakah Anda yakin ingin menutup form ini?',
        confirmText: 'Ya, Tutup Form',
        cancelText: 'Kembali Mengisi',
        confirmColor: 'warning',
      })
      if (!confirmed) return
    }
    setFormModalVisible(false)
  }

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploadingLogo(true)
    setFormError('')
    try {
      const uploaded = await uploadImage(file)
      const url = uploaded?.url || uploaded?.fileUrl || ''
      if (!url) {
        setFormError('Upload berhasil tetapi URL logo tidak ditemukan.')
        return
      }
      setFormData((prev) => ({ ...prev, logoUrl: url }))
    } catch (err) {
      setFormError(formatApiErrorMessage(err, 'Gagal mengunggah logo perusahaan.'))
    } finally {
      setUploadingLogo(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    const name = formData.name.trim()
    const cooperationField = formData.cooperationField.trim()
    const cooperationScope = formData.cooperationScope.trim()
    const logoUrl = formData.logoUrl.trim()
    const websiteUrl = formData.websiteUrl.trim()

    if (!name) {
      setFormError('Nama perusahaan wajib diisi.')
      return
    }
    if (!cooperationField) {
      setFormError('Bidang kerja sama wajib diisi (misal: CSR Lingkungan, Pemberdayaan UMKM).')
      return
    }
    if (cooperationScope.length < 3) {
      setFormError('Deskripsi kerja sama dalam apa minimal 3 karakter.')
      return
    }
    if (!isValidLogoInput(logoUrl)) {
      setFormError('URL logo harus diawali http://, https://, /, atau data:image/.')
      return
    }
    if (!isValidHttpUrl(websiteUrl)) {
      setFormError('Link website/laporan CSR harus berupa URL http:// atau https://.')
      return
    }

    const payload = {
      name,
      logoUrl,
      sector: formData.sector.trim() || 'Mitra Strategis',
      cooperationField,
      cooperationScope,
      story: formData.story.trim() || cooperationScope,
      impactMetric: formData.impactMetric.trim(),
      period: formData.period.trim(),
      websiteUrl,
      isActive: Boolean(formData.isActive),
    }

    if (editingId) {
      const confirmed = await confirm({
        title: 'Konfirmasi Simpan Perubahan Mitra',
        message: `Apakah Anda yakin ingin menyimpan perubahan pada data mitra "${name}"?`,
        confirmText: 'Ya, Simpan Perubahan',
        cancelText: 'Batal',
        confirmColor: 'primary',
      })
      if (!confirmed) return
    }

    setSubmitting(true)
    try {
      if (editingId) {
        await updatePartner(editingId, payload)
        setFeedback({ color: 'success', text: `Data mitra "${name}" berhasil diperbarui.` })
      } else {
        await addPartner(payload)
        setFeedback({ color: 'success', text: `Mitra "${name}" berhasil ditambahkan.` })
      }
      setFormModalVisible(false)
    } catch (err) {
      setFormError(formatApiErrorMessage(err, 'Gagal menyimpan data mitra.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleActive = async (item) => {
    const nextActive = item.isActive === false
    const confirmed = await confirm({
      title: 'Konfirmasi Ubah Status Mitra',
      message: `Apakah Anda yakin ingin ${nextActive ? 'menampilkan' : 'menyembunyikan'} mitra "${item.name}" pada halaman Kemitraan?`,
      confirmText: nextActive ? 'Ya, Tampilkan' : 'Ya, Sembunyikan',
      cancelText: 'Batal',
      confirmColor: nextActive ? 'success' : 'warning',
    })
    if (!confirmed) return

    setBusyId(item.id)
    try {
      await updatePartner(item.id, { isActive: nextActive })
      setFeedback({
        color: 'success',
        text: `Mitra "${item.name}" sekarang ${nextActive ? 'ditampilkan' : 'disembunyikan'} di halaman Kemitraan.`,
      })
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal mengubah status mitra.'),
      })
    } finally {
      setBusyId(null)
    }
  }

  const handleMoveOrder = async (index, direction) => {
    if (search.trim()) return
    const targetIdx = index + direction
    if (targetIdx < 0 || targetIdx >= orderedPartners.length) return
    const nextOrder = [...orderedPartners]
    const [moved] = nextOrder.splice(index, 1)
    nextOrder.splice(targetIdx, 0, moved)

    setBusyId(moved.id)
    try {
      await reorderPartners(nextOrder.map((p) => p.id))
      setFeedback({ color: 'success', text: `Urutan mitra "${moved.name}" berhasil diperbarui.` })
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal mengubah urutan mitra.'),
      })
    } finally {
      setBusyId(null)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deletePartner(deleteTarget.id)
      setFeedback({ color: 'success', text: `Mitra "${deleteTarget.name}" berhasil dihapus.` })
      setDeleteTarget(null)
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal menghapus data mitra.'),
      })
    } finally {
      setDeleting(false)
    }
  }

  const handleConfirmReset = async () => {
    setResetting(true)
    try {
      await resetPartners()
      setFeedback({
        color: 'success',
        text: 'Daftar mitra berhasil dikosongkan.',
      })
      setResetModalVisible(false)
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal mereset daftar mitra.'),
      })
    } finally {
      setResetting(false)
    }
  }

  return (
    <>
      {cmsError && (
        <CAlert color="danger" className="mb-3">
          {cmsError}
        </CAlert>
      )}

      {feedback && (
        <CAlert
          color={feedback.color}
          dismissible
          onClose={() => setFeedback(null)}
          className="mb-3"
        >
          {feedback.text}
        </CAlert>
      )}

      <CRow className="g-3 mb-4">
        <CCol sm={6} lg={4}>
          <CCard className="h-100">
            <CCardBody>
              <div className="text-body-secondary small fw-semibold text-uppercase">
                Total Mitra
              </div>
              <div className="fs-3 fw-bold mt-1">{orderedPartners.length}</div>
              <div className="small text-body-secondary">Perusahaan &amp; institusi terdaftar</div>
            </CCardBody>
          </CCard>
        </CCol>
        <CCol sm={6} lg={4}>
          <CCard className="h-100">
            <CCardBody>
              <div className="text-body-secondary small fw-semibold text-uppercase">
                Mitra Aktif
              </div>
              <div className="fs-3 fw-bold text-success mt-1">{activeCount}</div>
              <div className="small text-body-secondary">Tampil di marquee &amp; detail CSR</div>
            </CCardBody>
          </CCard>
        </CCol>
        <CCol sm={12} lg={4}>
          <CCard className="h-100">
            <CCardBody className="d-flex flex-column justify-content-between gap-2">
              <div>
                <div className="text-body-secondary small fw-semibold text-uppercase">
                  Halaman Publik
                </div>
                <div className="small text-body-secondary mt-1">
                  Ditampilkan di <code>/kemitraan</code> sebagai Logo Marquee &amp; Showcase CSR.
                </div>
              </div>
              <div className="d-flex gap-2 flex-wrap">
                <CButton color="primary" size="sm" onClick={openCreateModal}>
                  <CIcon icon={cilPlus} className="me-1" />
                  Tambah Mitra
                </CButton>
                <CButton
                  color="secondary"
                  variant="outline"
                  size="sm"
                  disabled={orderedPartners.length === 0}
                  onClick={() => setResetModalVisible(true)}
                >
                  Kosongkan Daftar
                </CButton>
              </div>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      <CCard>
        <CCardHeader className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div className="d-flex align-items-center gap-2">
            <CIcon icon={cilHandshake} />
            <strong>Daftar Mitra &amp; Program Kerja Sama / CSR</strong>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <CInputGroup size="sm" style={{ width: '240px' }}>
              <CInputGroupText>
                <CIcon icon={cilSearch} />
              </CInputGroupText>
              <CFormInput
                placeholder="Cari mitra / bidang CSR..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </CInputGroup>
            <CButton color="light" size="sm" onClick={refreshAll} disabled={loading}>
              <CIcon icon={cilReload} className="me-1" />
              Muat Ulang
            </CButton>
            <CButton color="primary" size="sm" onClick={openCreateModal}>
              <CIcon icon={cilPlus} className="me-1" />
              Tambah
            </CButton>
          </div>
        </CCardHeader>

        <CCardBody className="p-0">
          {loading ? (
            <div className="text-center py-5">
              <CSpinner color="primary" />
            </div>
          ) : filteredPartners.length === 0 ? (
            <div className="text-center py-5 text-body-secondary">
              Belum ada data mitra yang cocok dengan pencarian Anda.
            </div>
          ) : (
            <CTable hover responsive align="middle" className="mb-0">
              <CTableHead color="light">
                <CTableRow>
                  <CTableHeaderCell style={{ width: '90px' }}>Urutan</CTableHeaderCell>
                  <CTableHeaderCell style={{ width: '130px' }}>Logo</CTableHeaderCell>
                  <CTableHeaderCell>Perusahaan &amp; Sektor</CTableHeaderCell>
                  <CTableHeaderCell>Kerja Sama Dalam Apa</CTableHeaderCell>
                  <CTableHeaderCell style={{ width: '110px' }}>Tampil</CTableHeaderCell>
                  <CTableHeaderCell className="text-end" style={{ width: '120px' }}>
                    Aksi
                  </CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {filteredPartners.map((item, idx) => {
                  const isBusy = busyId === item.id
                  const isFirst = idx === 0 || Boolean(search.trim())
                  const isLast = idx === filteredPartners.length - 1 || Boolean(search.trim())
                  return (
                    <CTableRow key={item.id}>
                      <CTableDataCell>
                        <div className="d-flex align-items-center gap-1">
                          <span className="fw-semibold small me-1">#{idx + 1}</span>
                          <CButton
                            color="light"
                            size="sm"
                            disabled={isFirst || isBusy}
                            title="Pindah ke atas"
                            onClick={() => handleMoveOrder(idx, -1)}
                          >
                            <CIcon icon={cilArrowTop} size="sm" />
                          </CButton>
                          <CButton
                            color="light"
                            size="sm"
                            disabled={isLast || isBusy}
                            title="Pindah ke bawah"
                            onClick={() => handleMoveOrder(idx, 1)}
                          >
                            <CIcon icon={cilArrowBottom} size="sm" />
                          </CButton>
                        </div>
                      </CTableDataCell>

                      <CTableDataCell>
                        <div
                          className="border rounded bg-white d-flex align-items-center justify-content-center p-2"
                          style={{ width: '112px', height: '48px' }}
                        >
                          {item.logoUrl ? (
                            <img
                              src={item.logoUrl}
                              alt={`Logo ${item.name}`}
                              style={{ maxWidth: '100%', maxHeight: '32px', objectFit: 'contain' }}
                            />
                          ) : (
                            <span className="small text-body-secondary fw-bold">{item.name}</span>
                          )}
                        </div>
                      </CTableDataCell>

                      <CTableDataCell>
                        <div className="fw-semibold">{item.name}</div>
                        <div className="small text-body-secondary">{item.sector}</div>
                        {item.period && (
                          <CBadge color="light" textColor="dark" className="border mt-1">
                            {item.period}
                          </CBadge>
                        )}
                      </CTableDataCell>

                      <CTableDataCell style={{ maxWidth: '380px' }}>
                        <CBadge color="success" className="mb-1">
                          {item.cooperationField}
                        </CBadge>
                        <div className="small">{item.cooperationScope}</div>
                        {item.impactMetric && (
                          <div className="small text-primary fw-semibold mt-1">
                            Dampak: {item.impactMetric}
                          </div>
                        )}
                      </CTableDataCell>

                      <CTableDataCell>
                        <CFormSwitch
                          checked={item.isActive !== false}
                          disabled={isBusy}
                          aria-label={`Tampilkan ${item.name}`}
                          onChange={() => handleToggleActive(item)}
                        />
                      </CTableDataCell>

                      <CTableDataCell className="text-end">
                        <div className="d-inline-flex gap-1">
                          {item.websiteUrl && (
                            <CButton
                              color="light"
                              size="sm"
                              href={item.websiteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Buka website / laporan CSR"
                            >
                              <CIcon icon={cilExternalLink} />
                            </CButton>
                          )}
                          <CButton
                            color="info"
                            variant="outline"
                            size="sm"
                            onClick={() => openEditModal(item)}
                            title="Edit mitra"
                          >
                            <CIcon icon={cilPencil} />
                          </CButton>
                          <CButton
                            color="danger"
                            variant="outline"
                            size="sm"
                            onClick={() => setDeleteTarget(item)}
                            title="Hapus mitra"
                          >
                            <CIcon icon={cilTrash} />
                          </CButton>
                        </div>
                      </CTableDataCell>
                    </CTableRow>
                  )
                })}
              </CTableBody>
            </CTable>
          )}
        </CCardBody>
      </CCard>

      {/* Modal Tambah / Edit Mitra */}
      <CModal size="lg" visible={formModalVisible} onClose={handleCloseFormModal} backdrop="static">
        <CModalHeader>
          <CModalTitle>{editingId ? 'Ubah Data Mitra' : 'Tambah Mitra Baru'}</CModalTitle>
        </CModalHeader>
        <CForm onSubmit={handleSubmit}>
          <CModalBody>
            {formError && (
              <CAlert color="danger" className="mb-3">
                {formError}
              </CAlert>
            )}

            <CRow className="g-3">
              <CCol md={6}>
                <CFormLabel htmlFor="mitra-name">Nama Perusahaan *</CFormLabel>
                <CFormInput
                  id="mitra-name"
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Contoh: Google, Meta, Bank BPD DIY"
                  required
                />
              </CCol>
              <CCol md={6}>
                <CFormLabel htmlFor="mitra-sector">Sektor / Industri</CFormLabel>
                <CFormInput
                  id="mitra-sector"
                  value={formData.sector}
                  onChange={(e) => setFormData((prev) => ({ ...prev, sector: e.target.value }))}
                  placeholder="Contoh: Teknologi & Informasi"
                />
              </CCol>

              <CCol xs={12}>
                <CFormLabel htmlFor="mitra-logo">
                  Logo Perusahaan (URL atau Upload Gambar)
                </CFormLabel>
                <div className="d-flex flex-wrap gap-2 align-items-center">
                  <CFormInput
                    id="mitra-logo"
                    value={formData.logoUrl}
                    onChange={(e) => setFormData((prev) => ({ ...prev, logoUrl: e.target.value }))}
                    placeholder="https://... atau unggah logo PNG/SVG/WEBP"
                    style={{ flex: '1 1 260px' }}
                  />
                  <label className="btn btn-outline-secondary btn-sm mb-0 d-inline-flex align-items-center gap-1">
                    <CIcon icon={cilCloudUpload} />
                    <span>{uploadingLogo ? 'Mengunggah...' : 'Unggah Logo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      disabled={uploadingLogo}
                      onChange={handleLogoUpload}
                    />
                  </label>
                </div>
                {formData.logoUrl && (
                  <div
                    className="mt-2 p-2 border rounded bg-white d-inline-flex align-items-center justify-content-center"
                    style={{ minWidth: '140px', height: '54px' }}
                  >
                    <img
                      src={formData.logoUrl}
                      alt="Pratinjau logo"
                      style={{ maxHeight: '36px', maxWidth: '160px', objectFit: 'contain' }}
                    />
                  </div>
                )}
              </CCol>

              <CCol md={6}>
                <CFormLabel htmlFor="mitra-field">Bidang Kerja Sama *</CFormLabel>
                <CFormInput
                  id="mitra-field"
                  value={formData.cooperationField}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, cooperationField: e.target.value }))
                  }
                  placeholder="Contoh: CSR Lingkungan, Edukasi & Konservasi"
                  required
                />
              </CCol>
              <CCol md={6}>
                <CFormLabel htmlFor="mitra-period">Periode Kerja Sama</CFormLabel>
                <CFormInput
                  id="mitra-period"
                  value={formData.period}
                  onChange={(e) => setFormData((prev) => ({ ...prev, period: e.target.value }))}
                  placeholder="Contoh: 2024 – Sekarang"
                />
              </CCol>

              <CCol xs={12}>
                <CFormLabel htmlFor="mitra-scope">Kerja Sama Dalam Apa *</CFormLabel>
                <CFormTextarea
                  id="mitra-scope"
                  rows={2}
                  value={formData.cooperationScope}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, cooperationScope: e.target.value }))
                  }
                  placeholder="Jelaskan fokus kerja sama atau program CSR yang dijalankan bersama"
                  required
                />
              </CCol>

              <CCol md={6}>
                <CFormLabel htmlFor="mitra-impact">Highlight Dampak / Hasil</CFormLabel>
                <CFormInput
                  id="mitra-impact"
                  value={formData.impactMetric}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, impactMetric: e.target.value }))
                  }
                  placeholder="Contoh: 600+ Siswa Terfasilitasi"
                />
              </CCol>
              <CCol md={6}>
                <CFormLabel htmlFor="mitra-website">
                  URL Website / Laporan CSR (Opsional)
                </CFormLabel>
                <CFormInput
                  id="mitra-website"
                  value={formData.websiteUrl}
                  onChange={(e) => setFormData((prev) => ({ ...prev, websiteUrl: e.target.value }))}
                  placeholder="https://..."
                />
              </CCol>

              <CCol xs={12}>
                <CFormLabel htmlFor="mitra-story">Cerita Dampak CSR Lengkap</CFormLabel>
                <CFormTextarea
                  id="mitra-story"
                  rows={3}
                  value={formData.story}
                  onChange={(e) => setFormData((prev) => ({ ...prev, story: e.target.value }))}
                  placeholder="Narasi detail cerita dampak kerja sama untuk tampilan detail ala kisah pelanggan/mitra"
                />
              </CCol>

              <CCol xs={12}>
                <CFormSwitch
                  id="mitra-active"
                  label="Tampilkan mitra ini di halaman publik /kemitraan"
                  checked={formData.isActive}
                  onChange={(e) => setFormData((prev) => ({ ...prev, isActive: e.target.checked }))}
                />
              </CCol>
            </CRow>
          </CModalBody>
          <CModalFooter>
            <CButton
              color="secondary"
              variant="outline"
              onClick={handleCloseFormModal}
              disabled={submitting || uploadingLogo}
            >
              Batal
            </CButton>
            <CButton type="submit" color="primary" disabled={submitting || uploadingLogo}>
              {submitting ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Mitra'}
            </CButton>
          </CModalFooter>
        </CForm>
      </CModal>

      {/* Modal Konfirmasi Hapus */}
      <CModal visible={Boolean(deleteTarget)} onClose={() => !deleting && setDeleteTarget(null)}>
        <CModalHeader>
          <CModalTitle>Hapus Mitra</CModalTitle>
        </CModalHeader>
        <CModalBody>
          Apakah Anda yakin ingin menghapus data mitra <strong>{deleteTarget?.name}</strong>?
        </CModalBody>
        <CModalFooter>
          <CButton
            color="secondary"
            variant="outline"
            onClick={() => setDeleteTarget(null)}
            disabled={deleting}
          >
            Batal
          </CButton>
          <CButton color="danger" onClick={handleConfirmDelete} disabled={deleting}>
            {deleting ? 'Menghapus...' : 'Hapus'}
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Modal Konfirmasi Reset */}
      <CModal visible={resetModalVisible} onClose={() => !resetting && setResetModalVisible(false)}>
        <CModalHeader>
          <CModalTitle>Kosongkan Daftar Mitra</CModalTitle>
        </CModalHeader>
        <CModalBody>
          Seluruh daftar mitra saat ini akan dikosongkan dan bagian mitra di halaman kemitraan
          publik akan disembunyikan sampai Anda menambahkan mitra baru. Lanjutkan?
        </CModalBody>
        <CModalFooter>
          <CButton
            color="secondary"
            variant="outline"
            onClick={() => setResetModalVisible(false)}
            disabled={resetting}
          >
            Batal
          </CButton>
          <CButton color="warning" onClick={handleConfirmReset} disabled={resetting}>
            {resetting ? 'Mengosongkan...' : 'Ya, Kosongkan'}
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default MitraList
