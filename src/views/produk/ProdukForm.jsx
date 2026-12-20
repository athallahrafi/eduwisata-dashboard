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
import {
  EMPTY_HONEY_ATTRIBUTE,
  EMPTY_ORCHID_ATTRIBUTE,
  resolveProductCategoryType,
  toDateInputValue,
} from '../../constants/productAttributeOptions'
import ProductSpecificAttributesCard from '../../components/ProductSpecificAttributesCard'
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
  const initialImages = existingProduct
    ? Array.isArray(existingProduct.images) && existingProduct.images.length > 0
      ? existingProduct.images
      : existingProduct.image
        ? [existingProduct.image]
        : []
    : []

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
          image: initialImages[0] || '',
          extraImagesText: initialImages.slice(1).join('\n'),
          storageLocation: existingProduct.storageLocation || '',
          suitableFor: existingProduct.suitableFor || '',
          shortDescription: existingProduct.shortDescription || '',
          description: existingProduct.description || '',
        }
      : {
          name: '',
          slug: '',
          categoryId: categories[0]?.id || '',
          price: 0,
          unit: resolveProductCategoryType(categories[0]) === 'anggrek' ? 'pot' : 'botol',
          stock: 10,
          status: 'ACTIVE',
          featured: false,
          image: '',
          extraImagesText: '',
          storageLocation:
            resolveProductCategoryType(categories[0]) === 'anggrek'
              ? 'Teras Teduh (Terang Tidak Langsung)'
              : 'Suhu Ruang Sejuk',
          suitableFor:
            resolveProductCategoryType(categories[0]) === 'anggrek'
              ? 'Hiasan Rumah & Koleksi'
              : 'Konsumsi Harian',
          shortDescription: '',
          description: '',
        },
  )

  const [orchidData, setOrchidData] = useState(() =>
    existingProduct?.orchidAttribute
      ? {
          localName: existingProduct.orchidAttribute.localName || '',
          scientificName: existingProduct.orchidAttribute.scientificName || '',
          orchidType: existingProduct.orchidAttribute.orchidType || 'spesies',
          flowerColor: existingProduct.orchidAttribute.flowerColor || 'putih',
          flowerPattern: existingProduct.orchidAttribute.flowerPattern || 'polos',
          growthStage: existingProduct.orchidAttribute.growthStage || 'dewasa',
          bloomStatus: existingProduct.orchidAttribute.bloomStatus || 'berbunga',
          potSize: existingProduct.orchidAttribute.potSize || 'Pot 12 cm',
          careDifficulty: existingProduct.orchidAttribute.careDifficulty || 'pemula',
          lightRequirement: existingProduct.orchidAttribute.lightRequirement || 'sedang',
          careNotes: existingProduct.orchidAttribute.careNotes || '',
        }
      : { ...EMPTY_ORCHID_ATTRIBUTE },
  )

  const [honeyData, setHoneyData] = useState(() =>
    existingProduct?.honeyAttribute
      ? {
          beeSpecies: existingProduct.honeyAttribute.beeSpecies || '',
          nectarSource: existingProduct.honeyAttribute.nectarSource || '',
          color: existingProduct.honeyAttribute.color || 'cokelat',
          taste: existingProduct.honeyAttribute.taste || 'asam_segar',
          packageVolumeMl: existingProduct.honeyAttribute.packageVolumeMl ?? 250,
          packageType: existingProduct.honeyAttribute.packageType || 'botol_kaca',
          originLocation: existingProduct.honeyAttribute.originLocation || '',
          harvestDate: toDateInputValue(existingProduct.honeyAttribute.harvestDate),
          expiryDate: toDateInputValue(existingProduct.honeyAttribute.expiryDate),
          pirtNumber: existingProduct.honeyAttribute.pirtNumber || '',
          halalStatus: Boolean(existingProduct.honeyAttribute.halalStatus),
          usageNote: existingProduct.honeyAttribute.usageNote || '',
        }
      : { ...EMPTY_HONEY_ATTRIBUTE },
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

  const selectedCategory =
    categoryMap[formData.categoryId] ||
    (existingProduct?.categoryId === formData.categoryId ? existingProduct.category : null)
  const categoryType = resolveProductCategoryType(selectedCategory)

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
    if (Number(formData.stock) < 0) {
      setError('Stok produk tidak boleh negatif.')
      return
    }

    if (categoryType === 'anggrek') {
      if (!orchidData.localName.trim() || !orchidData.potSize.trim()) {
        setError('Nama umum dan ukuran pot wajib diisi untuk produk Anggrek.')
        return
      }
    }

    if (categoryType === 'madu_lanceng') {
      if (
        !honeyData.beeSpecies.trim() ||
        !honeyData.nectarSource.trim() ||
        !honeyData.originLocation.trim() ||
        !honeyData.expiryDate
      ) {
        setError(
          'Spesies lebah, sumber nektar, asal kebun, dan tanggal kedaluwarsa wajib diisi untuk Madu Lanceng.',
        )
        return
      }
      if (Number(honeyData.packageVolumeMl) <= 0) {
        setError('Volume kemasan madu harus lebih dari 0 ml.')
        return
      }
      if (honeyData.harvestDate && honeyData.expiryDate < honeyData.harvestDate) {
        setError('Tanggal kedaluwarsa tidak boleh sebelum tanggal panen.')
        return
      }
    }

    const extraUrls = formData.extraImagesText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
    const combinedImages = [formData.image.trim(), ...extraUrls].filter(Boolean).slice(0, 4)

    const payload = {
      name: formData.name.trim(),
      slug: formData.slug.trim(),
      categoryId: formData.categoryId || null,
      price: Number(formData.price) || 0,
      unit: formData.unit.trim() || (categoryType === 'anggrek' ? 'pot' : 'botol'),
      stock: Number(formData.stock) || 0,
      status: formData.status,
      featured: Boolean(formData.featured),
      image: combinedImages[0] || null,
      images: combinedImages,
      storageLocation: formData.storageLocation.trim() || null,
      suitableFor: formData.suitableFor.trim() || null,
      shortDescription: formData.shortDescription.trim() || null,
      description: formData.description.trim() || null,
    }

    if (categoryType === 'anggrek') {
      payload.orchidAttribute = {
        ...orchidData,
        localName: orchidData.localName.trim(),
        scientificName: orchidData.scientificName.trim() || null,
        potSize: orchidData.potSize.trim(),
        careNotes: orchidData.careNotes.trim() || null,
      }
    } else if (categoryType === 'madu_lanceng') {
      payload.honeyAttribute = {
        ...honeyData,
        beeSpecies: honeyData.beeSpecies.trim(),
        nectarSource: honeyData.nectarSource.trim(),
        packageVolumeMl: Number(honeyData.packageVolumeMl),
        originLocation: honeyData.originLocation.trim(),
        harvestDate: honeyData.harvestDate || null,
        expiryDate: honeyData.expiryDate,
        pirtNumber: honeyData.pirtNumber.trim() || null,
        halalStatus: Boolean(honeyData.halalStatus),
        usageNote: honeyData.usageNote.trim() || null,
      }
    }

    setSubmitting(true)
    setError('')
    try {
      if (isEdit) {
        await updateProduct(existingProduct.id, payload)
      } else {
        await addProduct(payload)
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
                      onChange={(e) => {
                        const nextCatId = e.target.value
                        const nextType = resolveProductCategoryType(categoryMap[nextCatId])
                        setFormData((prev) => ({
                          ...prev,
                          categoryId: nextCatId,
                          unit: !isEdit
                            ? nextType === 'anggrek'
                              ? 'pot'
                              : nextType === 'madu_lanceng'
                                ? 'botol'
                                : prev.unit
                            : prev.unit,
                        }))
                      }}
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
                  <CCol md={6}>
                    <CFormLabel htmlFor="prod-storage-loc">
                      Simpan di (Info Detail Produk)
                    </CFormLabel>
                    <CFormInput
                      id="prod-storage-loc"
                      maxLength={160}
                      placeholder="Contoh: Suhu Ruang Sejuk atau Teras Teduh"
                      value={formData.storageLocation}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, storageLocation: e.target.value }))
                      }
                    />
                  </CCol>
                  <CCol md={6}>
                    <CFormLabel htmlFor="prod-suitable-for">
                      Cocok untuk (Info Detail Produk)
                    </CFormLabel>
                    <CFormInput
                      id="prod-suitable-for"
                      maxLength={160}
                      placeholder="Contoh: Konsumsi Harian atau Hiasan Rumah"
                      value={formData.suitableFor}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, suitableFor: e.target.value }))
                      }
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

            <ProductSpecificAttributesCard
              categoryType={categoryType}
              orchidData={orchidData}
              honeyData={honeyData}
              onOrchidChange={(patch) => setOrchidData((prev) => ({ ...prev, ...patch }))}
              onHoneyChange={(patch) => setHoneyData((prev) => ({ ...prev, ...patch }))}
            />

            <CCard className="mb-4">
              <CCardHeader className="fw-semibold">Foto / Gambar Produk (Maks. 4)</CCardHeader>
              <CCardBody>
                <CRow className="g-3">
                  <CCol md={12}>
                    <CFormLabel htmlFor="prod-image-url">URL Foto Utama</CFormLabel>
                    <CFormInput
                      id="prod-image-url"
                      placeholder="https://... atau unggah gambar ke server di bawah"
                      value={formData.image}
                      onChange={(e) => setFormData((prev) => ({ ...prev, image: e.target.value }))}
                    />
                  </CCol>
                  <CCol md={12}>
                    <CFormLabel htmlFor="prod-extra-images">
                      URL Foto Tambahan (Opsional, 1 URL per baris, maks 3 tambahan)
                    </CFormLabel>
                    <CFormTextarea
                      id="prod-extra-images"
                      rows={2}
                      placeholder="https://..."
                      value={formData.extraImagesText}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, extraImagesText: e.target.value }))
                      }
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
