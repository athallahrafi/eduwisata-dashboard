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
import { cilPencil, cilPlus, cilReload, cilSearch, cilTags, cilTrash } from '@coreui/icons'
import { useCms } from '../../context/CmsContext'
import { useConfirm } from '../../context/ConfirmDialogContext'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import { formatApiErrorMessage } from '../../services/apiClient'
import { formatDate, slugify } from '../../utils/cmsHelpers'

const COLOR_OPTIONS = [
  { value: 'success', label: 'Hijau (Success)' },
  { value: 'primary', label: 'Biru (Primary)' },
  { value: 'warning', label: 'Kuning (Warning)' },
  { value: 'info', label: 'Cyan (Info)' },
  { value: 'danger', label: 'Merah (Danger)' },
  { value: 'secondary', label: 'Abu-abu (Secondary)' },
]

const emptyForm = {
  name: '',
  slug: '',
  color: 'success',
  description: '',
}

const KategoriList = () => {
  const confirm = useConfirm()
  const {
    categories,
    products,
    loading,
    error: cmsError,
    refreshAll,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useCms()

  const [search, setSearch] = useState('')
  const [feedback, setFeedback] = useState(null)

  // Modal Tambah / Edit
  const [formModalVisible, setFormModalVisible] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [initialFormData, setInitialFormData] = useState(emptyForm)
  const [slugTouched, setSlugTouched] = useState(false)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const isModalDirty = useMemo(
    () => formModalVisible && JSON.stringify(formData) !== JSON.stringify(initialFormData),
    [formModalVisible, formData, initialFormData],
  )
  useUnsavedChanges(
    isModalDirty,
    'Anda memiliki perubahan pada form kategori yang belum disimpan. Meninggalkan atau memuat ulang halaman akan menghapus isi form tersebut. Apakah Anda yakin?',
  )

  // Modal Hapus
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [replacementCatId, setReplacementCatId] = useState('')
  const [deleting, setDeleting] = useState(false)

  const productCountByCategory = useMemo(() => {
    return products.reduce((acc, product) => {
      if (product.categoryId) {
        acc[product.categoryId] = (acc[product.categoryId] || 0) + 1
      }
      return acc
    }, {})
  }, [products])

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return categories
    return categories.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        cat.slug.toLowerCase().includes(q) ||
        (cat.description || '').toLowerCase().includes(q),
    )
  }, [categories, search])

  const openCreateModal = () => {
    setEditingId(null)
    setFormData(emptyForm)
    setInitialFormData(emptyForm)
    setSlugTouched(false)
    setFormError('')
    setFormModalVisible(true)
  }

  const openEditModal = (category) => {
    const nextData = {
      name: category.name,
      slug: category.slug,
      color: category.color || 'primary',
      description: category.description || '',
    }
    setEditingId(category.id)
    setFormData(nextData)
    setInitialFormData(nextData)
    setSlugTouched(true)
    setFormError('')
    setFormModalVisible(true)
  }

  const handleCloseFormModal = async () => {
    if (submitting) return
    if (isModalDirty) {
      const confirmed = await confirm({
        title: 'Batalkan Perubahan Kategori?',
        message:
          'Isi field form kategori yang belum disimpan akan hilang. Apakah Anda yakin ingin menutup form ini?',
        confirmText: 'Ya, Tutup Form',
        cancelText: 'Kembali Mengisi',
        confirmColor: 'warning',
      })
      if (!confirmed) return
    }
    setFormModalVisible(false)
  }

  const handleNameChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      name: value,
      slug: slugTouched ? prev.slug : slugify(value),
    }))
  }

  const handleSlugChange = (value) => {
    setSlugTouched(true)
    setFormData((prev) => ({
      ...prev,
      slug: slugify(value),
    }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    const trimmedName = formData.name.trim()
    const finalSlug = slugify(formData.slug || trimmedName)

    if (!trimmedName) {
      setFormError('Nama kategori wajib diisi.')
      return
    }

    if (editingId) {
      const confirmed = await confirm({
        title: 'Konfirmasi Simpan Perubahan Kategori',
        message: `Apakah Anda yakin ingin menyimpan perubahan pada kategori "${trimmedName}"?`,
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
        await updateCategory(editingId, { ...formData, slug: finalSlug })
        setFeedback({ color: 'success', text: `Kategori "${trimmedName}" berhasil diperbarui.` })
      } else {
        await addCategory({ ...formData, slug: finalSlug })
        setFeedback({ color: 'success', text: `Kategori "${trimmedName}" berhasil ditambahkan.` })
      }
      setFormModalVisible(false)
    } catch (err) {
      setFormError(formatApiErrorMessage(err, 'Gagal menyimpan kategori.'))
    } finally {
      setSubmitting(false)
    }
  }

  const openDeleteModal = (category) => {
    setDeleteTarget(category)
    setReplacementCatId('')
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    const deletedName = deleteTarget.name
    setDeleting(true)
    try {
      await deleteCategory(deleteTarget.id, replacementCatId)
      setDeleteTarget(null)
      setFeedback({ color: 'info', text: `Kategori "${deletedName}" telah dihapus.` })
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal menghapus kategori.'),
      })
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  const affectedProductsCount = deleteTarget
    ? (productCountByCategory[deleteTarget.id] ?? deleteTarget.productCount ?? 0)
    : 0

  return (
    <>
      <CRow className="mb-4 align-items-center g-3">
        <CCol xs={12} md={8}>
          <h3 className="mb-1">Manajemen Kategori Produk</h3>
          <p className="text-body-secondary mb-0">
            Kelola kategori untuk mengelompokkan produk dan paket wisata di landing page Eduwisata
            Belik Ayu.
          </p>
        </CCol>
        <CCol xs={12} md={4} className="text-md-end d-flex justify-content-md-end gap-2">
          <CButton color="secondary" variant="outline" onClick={refreshAll} disabled={loading}>
            <CIcon icon={cilReload} className="me-1" />
            Muat Ulang
          </CButton>
          <CButton color="primary" onClick={openCreateModal}>
            <CIcon icon={cilPlus} className="me-2" />
            Tambah Kategori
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
        <CCardHeader className="d-flex flex-wrap justify-content-between align-items-center gap-3 py-3">
          <div className="d-flex align-items-center gap-2 fw-semibold">
            <CIcon icon={cilTags} />
            <span>Daftar Kategori ({filteredCategories.length})</span>
            {loading && <CSpinner size="sm" color="primary" />}
          </div>
          <div style={{ minWidth: '260px', maxWidth: '340px', width: '100%' }}>
            <CInputGroup size="sm">
              <CInputGroupText>
                <CIcon icon={cilSearch} />
              </CInputGroupText>
              <CFormInput
                type="search"
                placeholder="Cari nama, slug, atau deskripsi..."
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
                <CTableHeaderCell className="ps-4">Kategori</CTableHeaderCell>
                <CTableHeaderCell>Slug</CTableHeaderCell>
                <CTableHeaderCell>Deskripsi</CTableHeaderCell>
                <CTableHeaderCell className="text-center">Jumlah Produk</CTableHeaderCell>
                <CTableHeaderCell>Dibuat</CTableHeaderCell>
                <CTableHeaderCell className="text-end pe-4">Aksi</CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {loading && filteredCategories.length === 0 ? (
                <CTableRow>
                  <CTableDataCell colSpan={6} className="text-center py-5">
                    <CSpinner color="primary" />
                  </CTableDataCell>
                </CTableRow>
              ) : filteredCategories.length === 0 ? (
                <CTableRow>
                  <CTableDataCell colSpan={6} className="text-center py-5 text-body-secondary">
                    {search
                      ? 'Tidak ada kategori yang cocok dengan kata kunci pencarian.'
                      : 'Belum ada kategori produk. Klik "Tambah Kategori" untuk membuat kategori pertama.'}
                  </CTableDataCell>
                </CTableRow>
              ) : (
                filteredCategories.map((cat) => {
                  const count = productCountByCategory[cat.id] ?? cat.productCount ?? 0
                  return (
                    <CTableRow key={cat.id}>
                      <CTableDataCell className="ps-4">
                        <CBadge color={cat.color || 'primary'} shape="rounded-pill">
                          {cat.name}
                        </CBadge>
                      </CTableDataCell>
                      <CTableDataCell>
                        <code className="small text-body-secondary">{cat.slug}</code>
                      </CTableDataCell>
                      <CTableDataCell style={{ maxWidth: '340px' }}>
                        <span className="text-body-secondary small">
                          {cat.description || 'Tidak ada deskripsi'}
                        </span>
                      </CTableDataCell>
                      <CTableDataCell className="text-center">
                        <CBadge
                          color={count > 0 ? 'secondary' : 'light'}
                          textColor={count > 0 ? undefined : 'dark'}
                        >
                          {count} produk
                        </CBadge>
                      </CTableDataCell>
                      <CTableDataCell className="small text-body-secondary">
                        {formatDate(cat.createdAt)}
                      </CTableDataCell>
                      <CTableDataCell className="text-end pe-4">
                        <div className="d-inline-flex gap-2">
                          <CButton
                            color="info"
                            variant="outline"
                            size="sm"
                            onClick={() => openEditModal(cat)}
                            title="Ubah kategori"
                          >
                            <CIcon icon={cilPencil} className="me-1" />
                            Ubah
                          </CButton>
                          <CButton
                            color="danger"
                            variant="outline"
                            size="sm"
                            onClick={() => openDeleteModal(cat)}
                            title="Hapus kategori"
                          >
                            <CIcon icon={cilTrash} className="me-1" />
                            Hapus
                          </CButton>
                        </div>
                      </CTableDataCell>
                    </CTableRow>
                  )
                })
              )}
            </CTableBody>
          </CTable>
        </CCardBody>
      </CCard>

      {/* Modal Tambah / Ubah Kategori */}
      <CModal visible={formModalVisible} onClose={handleCloseFormModal} backdrop="static">
        <CForm onSubmit={handleSave}>
          <CModalHeader>
            <CModalTitle>{editingId ? 'Ubah Kategori Produk' : 'Tambah Kategori Baru'}</CModalTitle>
          </CModalHeader>
          <CModalBody>
            {formError && (
              <CAlert color="danger" className="py-2 small">
                {formError}
              </CAlert>
            )}
            <div className="mb-3">
              <CFormLabel htmlFor="cat-name">
                Nama Kategori <span className="text-danger">*</span>
              </CFormLabel>
              <CFormInput
                id="cat-name"
                maxLength={120}
                placeholder="Contoh: Paket Eduwisata"
                value={formData.name}
                onChange={(e) => handleNameChange(e.target.value)}
                required
              />
            </div>
            <div className="mb-3">
              <CFormLabel htmlFor="cat-slug">Slug URL</CFormLabel>
              <CFormInput
                id="cat-slug"
                maxLength={140}
                placeholder="paket-eduwisata"
                value={formData.slug}
                onChange={(e) => handleSlugChange(e.target.value)}
              />
              <div className="form-text">Digunakan untuk filter URL di landing page.</div>
            </div>
            <div className="mb-3">
              <CFormLabel htmlFor="cat-color">Warna Label Badge</CFormLabel>
              <CFormSelect
                id="cat-color"
                value={formData.color}
                onChange={(e) => setFormData((prev) => ({ ...prev, color: e.target.value }))}
              >
                {COLOR_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </CFormSelect>
              <div className="mt-2">
                <span className="small text-body-secondary me-2">Pratinjau label:</span>
                <CBadge color={formData.color} shape="rounded-pill">
                  {formData.name.trim() || 'Nama Kategori'}
                </CBadge>
              </div>
            </div>
            <div className="mb-0">
              <CFormLabel htmlFor="cat-desc">Deskripsi</CFormLabel>
              <CFormTextarea
                id="cat-desc"
                rows={3}
                maxLength={2000}
                placeholder="Penjelasan singkat mengenai kelompok produk ini..."
                value={formData.description}
                onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              />
            </div>
          </CModalBody>
          <CModalFooter>
            <CButton
              color="secondary"
              variant="ghost"
              disabled={submitting}
              onClick={handleCloseFormModal}
            >
              Batal
            </CButton>
            <CButton color="primary" type="submit" disabled={submitting}>
              {submitting ? (
                <>
                  <CSpinner size="sm" className="me-1" /> Menyimpan...
                </>
              ) : editingId ? (
                'Simpan Perubahan'
              ) : (
                'Simpan Kategori'
              )}
            </CButton>
          </CModalFooter>
        </CForm>
      </CModal>

      {/* Modal Konfirmasi Hapus */}
      <CModal visible={Boolean(deleteTarget)} onClose={() => !deleting && setDeleteTarget(null)}>
        <CModalHeader>
          <CModalTitle>Hapus Kategori</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <p className="mb-2">
            Apakah Anda yakin ingin menghapus kategori <strong>{deleteTarget?.name}</strong>?
          </p>
          {affectedProductsCount > 0 ? (
            <div className="border rounded p-3 bg-body-tertiary mt-3">
              <p className="small text-warning-emphasis mb-2">
                Terdapat <strong>{affectedProductsCount} produk</strong> yang menggunakan kategori
                ini. Pilih kategori pengganti atau biarkan tanpa kategori:
              </p>
              <CFormSelect
                size="sm"
                value={replacementCatId}
                onChange={(e) => setReplacementCatId(e.target.value)}
              >
                <option value="">-- Tanpa Kategori --</option>
                {categories
                  .filter((c) => c.id !== deleteTarget?.id)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      Pindahkan ke: {c.name}
                    </option>
                  ))}
              </CFormSelect>
            </div>
          ) : (
            <p className="text-body-secondary small mb-0">
              Kategori ini belum digunakan oleh produk mana pun.
            </p>
          )}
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
            {deleting ? 'Menghapus...' : 'Ya, Hapus Kategori'}
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default KategoriList
