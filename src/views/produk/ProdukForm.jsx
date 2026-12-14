import React, { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import PropTypes from 'prop-types'
import {
  CAlert,
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCardImage,
  CCardText,
  CCardTitle,
  CCol,
  CForm,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CFormSwitch,
  CFormTextarea,
  CRow,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilArrowLeft, cilImagePlus, cilSave, cilTrash } from '@coreui/icons'
import { useCms } from '../../context/CmsContext'
import { formatApiErrorMessage } from '../../services/apiClient'
import { createSvgPlaceholder, formatRupiah, slugify } from '../../utils/cmsHelpers'

const ProdukForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { products, categories, categoryMap, loading, addProduct, updateProduct, uploadImage } =
    useCms()

  const existingProduct = id ? products.find((p) => p.id === id) : null
  const isEdit = Boolean(id)

  if (isEdit && loading && !existingProduct) {
    return (
      <div className="text-center py-5">
        <CSpinner color="primary" />
      </div>
    )
  }

  if (isEdit && !existingProduct) {
    return (
      <CCard>
        <CCardBody className="text-center py-5">
          <h4 className="mb-2">Produk Tidak Ditemukan</h4>
          <p className="text-body-secondary mb-3">
            Produk yang ingin Anda ubah tidak tersedia atau sudah dihapus.
          </p>
          <CButton color="primary" onClick={() => navigate('/produk')}>
            <CIcon icon={cilArrowLeft} className="me-1" />
            Kembali ke Daftar Produk
          </CButton>
        </CCardBody>
      </CCard>
    )
  }

  return (
    <ProdukFormInner
      key={id || 'new'}
      isEdit={isEdit}
      existingProduct={existingProduct}
      categories={categories}
      categoryMap={categoryMap}
      addProduct={addProduct}
      updateProduct={updateProduct}
      uploadImage={uploadImage}
      navigate={navigate}
    />
  )
}

const ProdukFormInner = ({
  isEdit,
  existingProduct,
  categories,
  categoryMap,
  addProduct,
  updateProduct,
  uploadImage,
  navigate,
}) => {
  const [formData, setFormData] = useState(() =>
    existingProduct
      ? {
          name: existingProduct.name || '',
          slug: existingProduct.slug || '',
          categoryId: existingProduct.categoryId || '',
          price: existingProduct.price ?? 0,
          unit: existingProduct.unit || 'paket',
          stock: existingProduct.stock ?? 0,
          status: existingProduct.status || 'ACTIVE',
          featured: Boolean(existingProduct.featured),
          image: existingProduct.image || '',
          shortDescription: existingProduct.shortDescription || '',
          description: existingProduct.description || '',
        }
      : {
          name: '',
          slug: '',
          categoryId: categories[0]?.id || '',
          price: 0,
          unit: 'paket',
          stock: 10,
          status: 'ACTIVE',
          featured: false,
          image: '',
          shortDescription: '',
          description: '',
        },
  )
  const [slugTouched, setSlugTouched] = useState(Boolean(existingProduct))
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleNameChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      name: value,
      slug: slugTouched ? prev.slug : slugify(value),
    }))
  }

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const uploaded = await uploadImage(file)
      setFormData((prev) => ({ ...prev, image: uploaded.url }))
    } catch (err) {
      setError(formatApiErrorMessage(err, 'Gagal mengunggah gambar produk.'))
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      setError('Nama produk wajib diisi.')
      return
    }
    if (Number(formData.price) < 0) {
      setError('Harga produk tidak boleh negatif.')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      if (isEdit) {
        await updateProduct(existingProduct.id, formData)
      } else {
        await addProduct(formData)
      }
      navigate('/produk')
    } catch (err) {
      setError(formatApiErrorMessage(err, 'Gagal menyimpan produk.'))
    } finally {
      setSubmitting(false)
    }
  }

  const previewImage =
    formData.image || createSvgPlaceholder(formData.name.trim() || 'Pratinjau Produk')
  const selectedCategory = categoryMap[formData.categoryId]

  return (
    <>
      <CRow className="mb-4 align-items-center g-3">
        <CCol xs={12} md={8}>
          <CButton
            color="secondary"
            variant="ghost"
            size="sm"
            className="mb-2 ps-0"
            onClick={() => navigate('/produk')}
          >
            <CIcon icon={cilArrowLeft} className="me-1" />
            Kembali ke Daftar Produk
          </CButton>
          <h3 className="mb-1">{isEdit ? 'Ubah Produk' : 'Tambah Produk Baru'}</h3>
          <p className="text-body-secondary mb-0">
            Lengkapi informasi produk untuk ditampilkan di landing page Eduwisata Belik Ayu.
          </p>
        </CCol>
      </CRow>

      {error && (
        <CAlert color="danger" dismissible onClose={() => setError('')} className="mb-4">
          {error}
        </CAlert>
      )}

      <CForm onSubmit={handleSubmit}>
        <CRow className="g-4">
          <CCol lg={8}>
            <CCard className="mb-4">
              <CCardHeader className="fw-semibold">Informasi Dasar Produk</CCardHeader>
              <CCardBody>
                <CRow className="g-3">
                  <CCol md={12}>
                    <CFormLabel htmlFor="prod-name">
                      Nama Produk <span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput
                      id="prod-name"
                      maxLength={180}
                      placeholder="Contoh: Paket Edukasi Tanam Padi & Outbound"
                      value={formData.name}
                      onChange={(e) => handleNameChange(e.target.value)}
                      required
                    />
                  </CCol>
                  <CCol md={6}>
                    <CFormLabel htmlFor="prod-slug">Slug URL</CFormLabel>
                    <CFormInput
                      id="prod-slug"
                      maxLength={200}
                      placeholder="paket-edukasi-tanam-padi"
                      value={formData.slug}
                      onChange={(e) => {
                        setSlugTouched(true)
                        setFormData((prev) => ({ ...prev, slug: slugify(e.target.value) }))
                      }}
                    />
                  </CCol>
                  <CCol md={6}>
                    <CFormLabel htmlFor="prod-category">Kategori Produk</CFormLabel>
                    <CFormSelect
                      id="prod-category"
                      value={formData.categoryId}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, categoryId: e.target.value }))
                      }
                    >
                      <option value="">-- Tanpa Kategori --</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </CFormSelect>
                  </CCol>
                  <CCol md={4}>
                    <CFormLabel htmlFor="prod-price">Harga (IDR)</CFormLabel>
                    <CFormInput
                      id="prod-price"
                      type="number"
                      min="0"
                      step="500"
                      value={formData.price}
                      onChange={(e) => setFormData((prev) => ({ ...prev, price: e.target.value }))}
                    />
                  </CCol>
                  <CCol md={4}>
                    <CFormLabel htmlFor="prod-unit">Satuan</CFormLabel>
                    <CFormInput
                      id="prod-unit"
                      maxLength={50}
                      placeholder="orang / paket / pcs"
                      value={formData.unit}
                      onChange={(e) => setFormData((prev) => ({ ...prev, unit: e.target.value }))}
                    />
                  </CCol>
                  <CCol md={4}>
                    <CFormLabel htmlFor="prod-stock">Stok / Kuota</CFormLabel>
                    <CFormInput
                      id="prod-stock"
                      type="number"
                      min="0"
                      value={formData.stock}
                      onChange={(e) => setFormData((prev) => ({ ...prev, stock: e.target.value }))}
                    />
                  </CCol>
                  <CCol md={12}>
                    <CFormLabel htmlFor="prod-short">
                      Ringkasan Singkat (Tampil di Kartu Landing Page)
                    </CFormLabel>
                    <CFormTextarea
                      id="prod-short"
                      rows={2}
                      maxLength={300}
                      placeholder="Deskripsi singkat 1-2 kalimat untuk kartu produk..."
                      value={formData.shortDescription}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, shortDescription: e.target.value }))
                      }
                    />
                    <div className="form-text text-end">
                      {formData.shortDescription.length}/300 karakter
                    </div>
                  </CCol>
                  <CCol md={12}>
                    <CFormLabel htmlFor="prod-desc">Deskripsi Lengkap</CFormLabel>
                    <CFormTextarea
                      id="prod-desc"
                      rows={5}
                      maxLength={10000}
                      placeholder="Jelaskan fasilitas, manfaat, komposisi, atau ketentuan paket..."
                      value={formData.description}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, description: e.target.value }))
                      }
                    />
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>

            <CCard className="mb-4">
              <CCardHeader className="fw-semibold">Foto / Gambar Produk</CCardHeader>
              <CCardBody>
                <CRow className="g-3">
                  <CCol md={12}>
                    <CFormLabel htmlFor="prod-image-url">URL Gambar</CFormLabel>
                    <CFormInput
                      id="prod-image-url"
                      placeholder="https://... atau unggah gambar ke server di bawah"
                      value={formData.image}
                      onChange={(e) => setFormData((prev) => ({ ...prev, image: e.target.value }))}
                    />
                  </CCol>
                  <CCol md={12}>
                    <CFormLabel htmlFor="prod-image-file">Atau Unggah ke Server Backend</CFormLabel>
                    <div className="d-flex flex-wrap gap-2 align-items-center">
                      <label
                        className="btn btn-outline-primary btn-sm mb-0"
                        htmlFor="prod-image-file"
                      >
                        {uploading ? (
                          <>
                            <CSpinner size="sm" className="me-1" /> Mengunggah...
                          </>
                        ) : (
                          <>
                            <CIcon icon={cilImagePlus} className="me-1" />
                            Unggah Gambar (Maks. 2 MB)
                          </>
                        )}
                      </label>
                      <input
                        id="prod-image-file"
                        type="file"
                        accept="image/*"
                        className="d-none"
                        disabled={uploading}
                        onChange={handleFileUpload}
                      />
                      {formData.image && (
                        <CButton
                          color="danger"
                          variant="ghost"
                          size="sm"
                          onClick={() => setFormData((prev) => ({ ...prev, image: '' }))}
                        >
                          <CIcon icon={cilTrash} className="me-1" />
                          Hapus Gambar
                        </CButton>
                      )}
                    </div>
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>
          </CCol>

          <CCol lg={4}>
            <CCard className="mb-4">
              <CCardHeader className="fw-semibold">Publikasi & Pengaturan</CCardHeader>
              <CCardBody>
                <div className="mb-3">
                  <CFormLabel htmlFor="prod-status">Status Produk</CFormLabel>
                  <CFormSelect
                    id="prod-status"
                    value={formData.status}
                    onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value }))}
                  >
                    <option value="ACTIVE">Aktif (Tampil di Landing Page)</option>
                    <option value="DRAFT">Draft (Disembunyikan)</option>
                  </CFormSelect>
                </div>
                <div className="mb-4">
                  <CFormSwitch
                    id="prod-featured"
                    label="Tampilkan sebagai Produk Unggulan"
                    checked={formData.featured}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, featured: e.target.checked }))
                    }
                  />
                </div>
                {isEdit && existingProduct && (
                  <div className="small text-body-secondary border-top pt-3 mb-3">
                    <div>
                      Dibuat oleh: <strong>{existingProduct.createdByName || '-'}</strong>
                    </div>
                    {existingProduct.updatedByName && (
                      <div>
                        Terakhir disunting: <strong>{existingProduct.updatedByName}</strong>
                      </div>
                    )}
                  </div>
                )}
                <div className="d-grid gap-2">
                  <CButton color="primary" type="submit" disabled={submitting || uploading}>
                    {submitting ? (
                      <>
                        <CSpinner size="sm" className="me-2" />
                        Menyimpan...
                      </>
                    ) : (
                      <>
                        <CIcon icon={cilSave} className="me-2" />
                        {isEdit ? 'Simpan Perubahan' : 'Simpan Produk'}
                      </>
                    )}
                  </CButton>
                  <CButton
                    color="secondary"
                    variant="outline"
                    type="button"
                    disabled={submitting}
                    onClick={() => navigate('/produk')}
                  >
                    Batal
                  </CButton>
                </div>
              </CCardBody>
            </CCard>

            {/* Pratinjau Kartu Landing Page */}
            <CCard>
              <CCardHeader className="fw-semibold">Pratinjau Kartu Landing Page</CCardHeader>
              <CCardBody>
                <CCard className="mx-auto shadow-sm" style={{ maxWidth: '18rem' }}>
                  <CCardImage
                    orientation="top"
                    src={previewImage}
                    alt={formData.name || 'Pratinjau'}
                    style={{ height: '180px', objectFit: 'cover' }}
                  />
                  <CCardBody>
                    <div className="d-flex justify-content-between align-items-center mb-2 gap-1">
                      <CBadge color={selectedCategory?.color || 'secondary'} shape="rounded-pill">
                        {selectedCategory?.name || 'Tanpa Kategori'}
                      </CBadge>
                      <span className="small fw-semibold text-success">
                        {formatRupiah(formData.price)}
                      </span>
                    </div>
                    <CCardTitle className="fs-6 fw-bold">
                      {formData.name.trim() || 'Nama Produk'}
                    </CCardTitle>
                    <CCardText className="small text-body-secondary">
                      {formData.shortDescription.trim() ||
                        'Ringkasan singkat produk akan tampil di sini.'}
                    </CCardText>
                    <CButton
                      color="success"
                      className="w-100 text-white fw-semibold"
                      size="sm"
                      disabled
                    >
                      Lihat Detail
                    </CButton>
                  </CCardBody>
                </CCard>
              </CCardBody>
            </CCard>
          </CCol>
        </CRow>
      </CForm>
    </>
  )
}

ProdukFormInner.propTypes = {
  isEdit: PropTypes.bool.isRequired,
  existingProduct: PropTypes.object,
  categories: PropTypes.array.isRequired,
  categoryMap: PropTypes.object.isRequired,
  addProduct: PropTypes.func.isRequired,
  updateProduct: PropTypes.func.isRequired,
  uploadImage: PropTypes.func.isRequired,
  navigate: PropTypes.func.isRequired,
}

export default ProdukForm
