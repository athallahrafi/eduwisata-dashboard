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
  cilArrowBottom,
  cilArrowTop,
  cilBasket,
  cilCloudUpload,
  cilExternalLink,
  cilPencil,
  cilPlus,
  cilReload,
  cilSearch,
  cilTrash,
} from '@coreui/icons'
import OutletBrandIcon from '../../components/OutletBrandIcon'
import { useCms } from '../../context/CmsContext'
import { useConfirm } from '../../context/ConfirmDialogContext'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import { formatApiErrorMessage } from '../../services/apiClient'
import {
  OUTLET_BRAND_MAP,
  OUTLET_BRAND_PRESETS,
  buildOutletPayload,
  isValidLogoUrl,
  isValidOutletUrl,
} from '../../utils/outletHelpers'

const emptyForm = {
  brand: 'shopee',
  name: '',
  url: '',
  logoUrl: '',
  isActive: true,
}

const OutletList = () => {
  const confirm = useConfirm()
  const {
    outlets,
    loading,
    error: cmsError,
    refreshAll,
    addOutlet,
    updateOutlet,
    deleteOutlet,
    reorderOutlets,
    resetOutlets,
    uploadImage,
  } = useCms()

  const [search, setSearch] = useState('')
  const [brandFilter, setBrandFilter] = useState('all')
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
    'Anda memiliki perubahan pada form outlet yang belum disimpan. Meninggalkan atau memuat ulang halaman akan menghapus isi form tersebut. Apakah Anda yakin?',
  )

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [resetModalVisible, setResetModalVisible] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [busyId, setBusyId] = useState(null)

  const orderedOutlets = useMemo(() => {
    const list = Array.isArray(outlets) ? [...outlets] : []
    return list.sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
  }, [outlets])

  const activeOutlets = useMemo(
    () => orderedOutlets.filter((item) => item.isActive !== false),
    [orderedOutlets],
  )

  const filteredOutlets = useMemo(() => {
    const q = search.trim().toLowerCase()
    return orderedOutlets.filter((item) => {
      if (brandFilter !== 'all' && item.brand !== brandFilter) return false
      if (q) {
        const hay = [item.name, item.brand, OUTLET_BRAND_MAP[item.brand]?.label, item.url]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [orderedOutlets, search, brandFilter])

  const selectedPreset = OUTLET_BRAND_MAP[formData.brand] || OUTLET_BRAND_MAP.custom

  const openCreateModal = (presetBrand = 'shopee') => {
    const preset = OUTLET_BRAND_MAP[presetBrand] || OUTLET_BRAND_MAP.custom
    const nextData = {
      brand: preset.id,
      name: preset.id === 'custom' ? '' : preset.label,
      url: preset.id === 'offline_store' ? '/alamat' : '',
      logoUrl: '',
      isActive: true,
    }
    setEditingId(null)
    setFormData(nextData)
    setInitialFormData(nextData)
    setFormError('')
    setFormModalVisible(true)
  }

  const openEditModal = (item) => {
    const nextData = {
      brand: item.brand || 'custom',
      name: item.name || '',
      url: item.url || '',
      logoUrl: item.logoUrl || '',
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
        title: 'Batalkan Perubahan Outlet?',
        message:
          'Isi field form outlet yang belum disimpan akan hilang. Apakah Anda yakin ingin menutup form ini?',
        confirmText: 'Ya, Tutup Form',
        cancelText: 'Kembali Mengisi',
        confirmColor: 'warning',
      })
      if (!confirmed) return
    }
    setFormModalVisible(false)
  }

  const handleBrandChange = (nextBrand) => {
    const prevPreset = OUTLET_BRAND_MAP[formData.brand] || OUTLET_BRAND_MAP.custom
    const nextPreset = OUTLET_BRAND_MAP[nextBrand] || OUTLET_BRAND_MAP.custom
    setFormData((prev) => {
      const shouldUpdateName =
        !editingId && (!prev.name.trim() || prev.name.trim() === prevPreset.label)
      return {
        ...prev,
        brand: nextBrand,
        name: shouldUpdateName ? (nextBrand === 'custom' ? '' : nextPreset.label) : prev.name,
      }
    })
  }

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploadingLogo(true)
    setFormError('')
    try {
      const uploaded = await uploadImage(file, 'outlets')
      setFormData((prev) => ({ ...prev, logoUrl: uploaded.url }))
    } catch (err) {
      setFormError(formatApiErrorMessage(err, 'Gagal mengunggah logo outlet.'))
    } finally {
      setUploadingLogo(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    if (!formData.name.trim()) {
      setFormError('Nama outlet wajib diisi.')
      return
    }
    if (!isValidOutletUrl(formData.brand, formData.url)) {
      setFormError(
        formData.brand === 'offline_store'
          ? 'Link outlet resmi harus berupa path internal (mis. /alamat) atau URL http(s):// yang valid.'
          : formData.brand === 'whatsapp'
            ? 'Masukkan nomor WhatsApp valid (8–15 digit) atau URL https://wa.me/...'
            : 'Link outlet harus berupa URL valid yang diawali http:// atau https://.',
      )
      return
    }
    if (!isValidLogoUrl(formData.logoUrl)) {
      setFormError('URL logo tidak valid. Gunakan http://, https://, path /, atau unggah file.')
      return
    }

    const payload = buildOutletPayload(formData)
    if (editingId) {
      const confirmed = await confirm({
        title: 'Konfirmasi Simpan Perubahan Outlet',
        message: `Apakah Anda yakin ingin menyimpan perubahan pada outlet "${payload.name}"?`,
        confirmText: 'Ya, Simpan Perubahan',
        cancelText: 'Batal',
        confirmColor: 'primary',
      })
      if (!confirmed) return
    }

    setSubmitting(true)
    try {
      if (editingId) {
        await updateOutlet(editingId, payload)
        setFeedback({ type: 'success', text: `Outlet "${payload.name}" berhasil diperbarui.` })
      } else {
        await addOutlet(payload)
        setFeedback({ type: 'success', text: `Outlet "${payload.name}" berhasil ditambahkan.` })
      }
      setFormModalVisible(false)
    } catch (err) {
      setFormError(formatApiErrorMessage(err, 'Gagal menyimpan data outlet.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleActive = async (item) => {
    const nextActive = !(item.isActive !== false)
    const confirmed = await confirm({
      title: 'Konfirmasi Ubah Status Outlet',
      message: `Apakah Anda yakin ingin ${nextActive ? 'mengaktifkan' : 'menonaktifkan'} outlet "${item.name}" pada halaman detail produk?`,
      confirmText: nextActive ? 'Ya, Aktifkan' : 'Ya, Nonaktifkan',
      cancelText: 'Batal',
      confirmColor: nextActive ? 'success' : 'warning',
    })
    if (!confirmed) return

    setBusyId(item.id)
    setFeedback(null)
    try {
      await updateOutlet(item.id, { isActive: nextActive })
      setFeedback({
        type: 'success',
        text: `Outlet "${item.name}" sekarang ${nextActive ? 'aktif' : 'disembunyikan'}.`,
      })
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: formatApiErrorMessage(err, 'Gagal mengubah status outlet.'),
      })
    } finally {
      setBusyId(null)
    }
  }

  const handleMove = async (index, direction) => {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= orderedOutlets.length) return
    const nextOrder = [...orderedOutlets]
    const [moved] = nextOrder.splice(index, 1)
    nextOrder.splice(targetIndex, 0, moved)

    setBusyId(moved.id)
    setFeedback(null)
    try {
      await reorderOutlets(nextOrder.map((item) => item.id))
      setFeedback({ type: 'success', text: `Urutan outlet "${moved.name}" berhasil diperbarui.` })
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: formatApiErrorMessage(err, 'Gagal mengatur urutan outlet.'),
      })
    } finally {
      setBusyId(null)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    setFeedback(null)
    try {
      await deleteOutlet(deleteTarget.id)
      setFeedback({ type: 'success', text: `Outlet "${deleteTarget.name}" berhasil dihapus.` })
      setDeleteTarget(null)
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: formatApiErrorMessage(err, 'Gagal menghapus outlet.'),
      })
    } finally {
      setDeleting(false)
    }
  }

  const handleConfirmReset = async () => {
    setResetting(true)
    setFeedback(null)
    try {
      await resetOutlets()
      setFeedback({
        type: 'success',
        text: 'Daftar outlet berhasil dikembalikan ke bawaan (WhatsApp & Outlet Resmi).',
      })
      setResetModalVisible(false)
    } catch (err) {
      setFeedback({
        type: 'danger',
        text: formatApiErrorMessage(err, 'Gagal mereset daftar outlet.'),
      })
    } finally {
      setResetting(false)
    }
  }

  const isFilteredView = search.trim() !== '' || brandFilter !== 'all'

  return (
    <>
      <CRow className="mb-4">
        <CCol>
          <CCard className="shadow-sm border-0">
            <CCardHeader className="d-flex flex-wrap justify-content-between align-items-center gap-2 py-3">
              <div className="d-flex align-items-center gap-2">
                <CIcon icon={cilBasket} className="text-success" size="lg" />
                <div>
                  <h5 className="mb-0">Outlet Penjualan</h5>
                  <small className="text-body-secondary">
                    Kelola tautan toko online (Shopee, Tokopedia, TikTok Shop, dll.) atau brand
                    kustom yang tampil di bagian &ldquo;Tersedia di&rdquo; halaman detail produk.
                  </small>
                </div>
              </div>
              <div className="d-flex flex-wrap gap-2">
                <CButton color="light" variant="outline" size="sm" onClick={refreshAll}>
                  <CIcon icon={cilReload} className="me-1" />
                  Muat Ulang
                </CButton>
                <CButton
                  color="secondary"
                  variant="outline"
                  size="sm"
                  onClick={() => setResetModalVisible(true)}
                >
                  Reset Default
                </CButton>
                <CButton color="success" size="sm" onClick={() => openCreateModal('shopee')}>
                  <CIcon icon={cilPlus} className="me-1" />
                  Tambah Outlet
                </CButton>
              </div>
            </CCardHeader>

            <CCardBody>
              {cmsError && (
                <CAlert color="danger" className="mb-3">
                  {cmsError}
                </CAlert>
              )}
              {feedback && (
                <CAlert
                  color={feedback.type}
                  dismissible
                  onClose={() => setFeedback(null)}
                  className="mb-3"
                >
                  {feedback.text}
                </CAlert>
              )}

              {/* Quick-Add Brand Presets */}
              <div className="mb-4 p-3 rounded border bg-body-tertiary">
                <div className="fw-semibold small text-uppercase text-body-secondary mb-2">
                  Tambah Cepat Kanal E-Commerce Indonesia
                </div>
                <div className="d-flex flex-wrap gap-2">
                  {OUTLET_BRAND_PRESETS.map((preset) => (
                    <CButton
                      key={preset.id}
                      color="light"
                      size="sm"
                      className="d-inline-flex align-items-center gap-2 border"
                      onClick={() => openCreateModal(preset.id)}
                    >
                      <OutletBrandIcon brand={preset.id} size={18} />
                      <span>+ {preset.label}</span>
                    </CButton>
                  ))}
                </div>
              </div>

              {/* Live Preview Strip */}
              <div className="mb-4 p-3 rounded border">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="fw-semibold small text-body-secondary">
                    Pratinjau di Halaman Detail Produk (&ldquo;Tersedia di&rdquo;)
                  </span>
                  <CBadge color={activeOutlets.length > 0 ? 'success' : 'secondary'}>
                    {activeOutlets.length} Aktif
                  </CBadge>
                </div>
                {activeOutlets.length === 0 ? (
                  <small className="text-body-secondary">
                    Belum ada outlet aktif. Bagian &ldquo;Tersedia di&rdquo; pada halaman detail
                    produk akan disembunyikan otomatis.
                  </small>
                ) : (
                  <div className="d-flex flex-wrap gap-2">
                    {activeOutlets.map((item) => (
                      <span
                        key={item.id}
                        className="d-inline-flex align-items-center gap-2 px-3 py-2 rounded border bg-body"
                        style={{ fontSize: '0.875rem', fontWeight: 600 }}
                      >
                        <OutletBrandIcon
                          brand={item.brand}
                          logoUrl={item.logoUrl}
                          size={18}
                          name={item.name}
                        />
                        <span>{item.name}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Search & Filter */}
              <CRow className="g-2 mb-3">
                <CCol md={7}>
                  <CInputGroup size="sm">
                    <CInputGroupText>
                      <CIcon icon={cilSearch} />
                    </CInputGroupText>
                    <CFormInput
                      placeholder="Cari nama outlet, brand, atau URL..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </CInputGroup>
                </CCol>
                <CCol md={5}>
                  <CFormSelect
                    size="sm"
                    value={brandFilter}
                    onChange={(e) => setBrandFilter(e.target.value)}
                  >
                    <option value="all">Semua Brand ({orderedOutlets.length})</option>
                    {OUTLET_BRAND_PRESETS.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.label}
                      </option>
                    ))}
                  </CFormSelect>
                </CCol>
              </CRow>

              {loading && orderedOutlets.length === 0 ? (
                <div className="text-center py-5">
                  <CSpinner color="success" />
                </div>
              ) : filteredOutlets.length === 0 ? (
                <div className="text-center py-5 text-body-secondary">
                  Tidak ada outlet yang cocok dengan pencarian atau filter.
                </div>
              ) : (
                <div className="table-responsive">
                  <CTable align="middle" hover className="mb-0">
                    <CTableHead color="light">
                      <CTableRow>
                        <CTableHeaderCell style={{ width: '90px' }}>Urutan</CTableHeaderCell>
                        <CTableHeaderCell>Outlet &amp; Brand</CTableHeaderCell>
                        <CTableHeaderCell>Link / Tujuan</CTableHeaderCell>
                        <CTableHeaderCell style={{ width: '130px' }}>Status</CTableHeaderCell>
                        <CTableHeaderCell className="text-end" style={{ width: '120px' }}>
                          Aksi
                        </CTableHeaderCell>
                      </CTableRow>
                    </CTableHead>
                    <CTableBody>
                      {filteredOutlets.map((item, idx) => {
                        const preset = OUTLET_BRAND_MAP[item.brand] || OUTLET_BRAND_MAP.custom
                        const realIndex = orderedOutlets.findIndex((o) => o.id === item.id)
                        const isBusy = busyId === item.id
                        return (
                          <CTableRow key={item.id}>
                            <CTableDataCell>
                              <div className="d-flex align-items-center gap-1">
                                <span className="text-body-secondary small me-1">
                                  {item.order ?? idx + 1}
                                </span>
                                <CButton
                                  color="light"
                                  size="sm"
                                  className="p-1"
                                  disabled={isFilteredView || realIndex <= 0 || isBusy}
                                  onClick={() => handleMove(realIndex, -1)}
                                  title="Geser ke atas"
                                >
                                  <CIcon icon={cilArrowTop} size="sm" />
                                </CButton>
                                <CButton
                                  color="light"
                                  size="sm"
                                  className="p-1"
                                  disabled={
                                    isFilteredView ||
                                    realIndex >= orderedOutlets.length - 1 ||
                                    isBusy
                                  }
                                  onClick={() => handleMove(realIndex, 1)}
                                  title="Geser ke bawah"
                                >
                                  <CIcon icon={cilArrowBottom} size="sm" />
                                </CButton>
                              </div>
                            </CTableDataCell>
                            <CTableDataCell>
                              <div className="d-flex align-items-center gap-2">
                                <OutletBrandIcon
                                  brand={item.brand}
                                  logoUrl={item.logoUrl}
                                  size={28}
                                  name={item.name}
                                />
                                <div>
                                  <div className="fw-semibold">{item.name}</div>
                                  <CBadge
                                    style={{
                                      backgroundColor: preset.color,
                                      color: '#fff',
                                      fontSize: '0.7rem',
                                    }}
                                  >
                                    {preset.label}
                                  </CBadge>
                                  {item.logoUrl && (
                                    <CBadge
                                      color="info"
                                      className="ms-1"
                                      style={{ fontSize: '0.68rem' }}
                                    >
                                      Logo Kustom
                                    </CBadge>
                                  )}
                                </div>
                              </div>
                            </CTableDataCell>
                            <CTableDataCell>
                              {item.external ? (
                                <a
                                  href={item.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-decoration-none d-inline-flex align-items-center gap-1"
                                  style={{ maxWidth: '300px' }}
                                >
                                  <span className="text-truncate">{item.url}</span>
                                  <CIcon icon={cilExternalLink} size="sm" />
                                </a>
                              ) : (
                                <code className="small">{item.url}</code>
                              )}
                            </CTableDataCell>
                            <CTableDataCell>
                              <CFormSwitch
                                id={`outlet-switch-${item.id}`}
                                label={item.isActive !== false ? 'Aktif' : 'Nonaktif'}
                                checked={item.isActive !== false}
                                disabled={isBusy}
                                onChange={() => handleToggleActive(item)}
                              />
                            </CTableDataCell>
                            <CTableDataCell className="text-end">
                              <CButton
                                color="info"
                                variant="ghost"
                                size="sm"
                                className="me-1"
                                onClick={() => openEditModal(item)}
                                title="Ubah outlet"
                              >
                                <CIcon icon={cilPencil} />
                              </CButton>
                              <CButton
                                color="danger"
                                variant="ghost"
                                size="sm"
                                onClick={() => setDeleteTarget(item)}
                                title="Hapus outlet"
                              >
                                <CIcon icon={cilTrash} />
                              </CButton>
                            </CTableDataCell>
                          </CTableRow>
                        )
                      })}
                    </CTableBody>
                  </CTable>
                </div>
              )}
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      {/* Modal Tambah / Edit Outlet */}
      <CModal visible={formModalVisible} onClose={handleCloseFormModal} backdrop="static">
        <CForm onSubmit={handleSubmit}>
          <CModalHeader>
            <CModalTitle>
              {editingId ? 'Ubah Outlet Penjualan' : 'Tambah Outlet Penjualan'}
            </CModalTitle>
          </CModalHeader>
          <CModalBody>
            {formError && <CAlert color="danger">{formError}</CAlert>}

            <div className="mb-3">
              <CFormLabel htmlFor="outlet-brand">Brand / Platform</CFormLabel>
              <CFormSelect
                id="outlet-brand"
                value={formData.brand}
                onChange={(e) => handleBrandChange(e.target.value)}
              >
                {OUTLET_BRAND_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </CFormSelect>
              <small className="text-body-secondary">
                Pilih preset e-commerce Indonesia untuk ikon otomatis, atau pilih{' '}
                <strong>Custom / Lainnya</strong> untuk platform lain.
              </small>
            </div>

            <div className="mb-3">
              <CFormLabel htmlFor="outlet-name">Nama Tombol Outlet</CFormLabel>
              <CFormInput
                id="outlet-name"
                placeholder={`Contoh: ${selectedPreset.label} Official`}
                maxLength={80}
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>

            <div className="mb-3">
              <CFormLabel htmlFor="outlet-url">
                {formData.brand === 'whatsapp'
                  ? 'Nomor WhatsApp / Link wa.me'
                  : 'Link Toko / Outlet'}
              </CFormLabel>
              <CFormInput
                id="outlet-url"
                placeholder={selectedPreset.placeholder}
                maxLength={500}
                value={formData.url}
                onChange={(e) => setFormData((prev) => ({ ...prev, url: e.target.value }))}
                required
              />
              <small className="text-body-secondary">
                {formData.brand === 'whatsapp'
                  ? 'Nomor lokal (mis. 0812-3456-7890) otomatis diubah ke https://wa.me/6281234567890.'
                  : formData.brand === 'offline_store'
                    ? 'Boleh path internal halaman (mis. /alamat) atau URL Google Maps.'
                    : 'Wajib diawali http:// atau https://'}
              </small>
            </div>

            <div className="mb-3">
              <CFormLabel htmlFor="outlet-logo-url">Logo Brand Kustom (Opsional)</CFormLabel>
              <div className="d-flex align-items-center gap-3 mb-2">
                <OutletBrandIcon
                  brand={formData.brand}
                  logoUrl={formData.logoUrl}
                  size={38}
                  name={formData.name}
                />
                <div className="d-flex flex-wrap gap-2">
                  <label className="btn btn-sm btn-outline-primary mb-0">
                    {uploadingLogo ? (
                      <>
                        <CSpinner size="sm" className="me-1" />
                        Mengunggah...
                      </>
                    ) : (
                      <>
                        <CIcon icon={cilCloudUpload} className="me-1" />
                        Unggah Logo
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      hidden
                      disabled={uploadingLogo}
                      onChange={handleLogoUpload}
                    />
                  </label>
                  {formData.logoUrl && (
                    <CButton
                      color="secondary"
                      variant="outline"
                      size="sm"
                      onClick={() => setFormData((prev) => ({ ...prev, logoUrl: '' }))}
                    >
                      Pakai Ikon Bawaan
                    </CButton>
                  )}
                </div>
              </div>
              <CFormInput
                id="outlet-logo-url"
                placeholder="Atau tempel URL logo (https://...)"
                value={formData.logoUrl}
                onChange={(e) => setFormData((prev) => ({ ...prev, logoUrl: e.target.value }))}
              />
              <small className="text-body-secondary">
                Jika dikosongkan, sistem otomatis memakai ikon brand {selectedPreset.label}.
              </small>
            </div>

            <CFormSwitch
              id="outlet-active"
              label="Tampilkan outlet ini di halaman detail produk"
              checked={formData.isActive}
              onChange={(e) => setFormData((prev) => ({ ...prev, isActive: e.target.checked }))}
            />
          </CModalBody>
          <CModalFooter>
            <CButton
              color="secondary"
              variant="outline"
              disabled={submitting || uploadingLogo}
              onClick={handleCloseFormModal}
            >
              Batal
            </CButton>
            <CButton color="success" type="submit" disabled={submitting || uploadingLogo}>
              {submitting ? <CSpinner size="sm" className="me-1" /> : null}
              {editingId ? 'Simpan Perubahan' : 'Tambahkan Outlet'}
            </CButton>
          </CModalFooter>
        </CForm>
      </CModal>

      {/* Modal Konfirmasi Hapus */}
      <CModal visible={Boolean(deleteTarget)} onClose={() => !deleting && setDeleteTarget(null)}>
        <CModalHeader>
          <CModalTitle>Hapus Outlet</CModalTitle>
        </CModalHeader>
        <CModalBody>
          Yakin ingin menghapus outlet <strong>{deleteTarget?.name}</strong>? Tautan ini akan
          dihilang dari halaman detail produk.
        </CModalBody>
        <CModalFooter>
          <CButton
            color="secondary"
            variant="outline"
            disabled={deleting}
            onClick={() => setDeleteTarget(null)}
          >
            Batal
          </CButton>
          <CButton color="danger" disabled={deleting} onClick={handleConfirmDelete}>
            {deleting ? <CSpinner size="sm" className="me-1" /> : null}
            Hapus
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Modal Reset Default */}
      <CModal visible={resetModalVisible} onClose={() => !resetting && setResetModalVisible(false)}>
        <CModalHeader>
          <CModalTitle>Reset Daftar Outlet</CModalTitle>
        </CModalHeader>
        <CModalBody>
          Mengembalikan daftar outlet ke pengaturan bawaan (<strong>WhatsApp</strong> &amp;{' '}
          <strong>Outlet Belik Ayu</strong>) akan menimpa daftar outlet saat ini. Lanjutkan?
        </CModalBody>
        <CModalFooter>
          <CButton
            color="secondary"
            variant="outline"
            disabled={resetting}
            onClick={() => setResetModalVisible(false)}
          >
            Batal
          </CButton>
          <CButton color="warning" disabled={resetting} onClick={handleConfirmReset}>
            {resetting ? <CSpinner size="sm" className="me-1" /> : null}
            Reset Default
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default OutletList
