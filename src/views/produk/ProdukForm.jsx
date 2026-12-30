import React, { useMemo, useState } from 'react'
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
import { cilArrowLeft, cilImage, cilImagePlus, cilSave, cilTrash } from '@coreui/icons'
import { useCms } from '../../context/CmsContext'
import { useConfirm } from '../../context/ConfirmDialogContext'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import {
  EMPTY_HONEY_ATTRIBUTE,
  EMPTY_ORCHID_ATTRIBUTE,
  resolveProductCategoryType,
  toDateInputValue,
} from '../../constants/productAttributeOptions'
import ProductSpecificAttributesCard from '../../components/ProductSpecificAttributesCard'
import { formatApiErrorMessage } from '../../services/apiClient'
import { formatRupiah, slugify } from '../../utils/cmsHelpers'

const collectProductImages = (primaryImage, extraImagesText) => {
  const extraUrls = String(extraImagesText || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
  const unique = []
  for (const src of [String(primaryImage || '').trim(), ...extraUrls]) {
    if (src && !unique.includes(src)) {
      unique.push(src)
    }
    if (unique.length >= 4) break
  }
  return unique
}

const buildInitialFormData = (existingProduct, categories) => {
  const initialImages = existingProduct
    ? Array.isArray(existingProduct.images) && existingProduct.images.length > 0
      ? existingProduct.images
      : existingProduct.image
        ? [existingProduct.image]
        : []
    : []

  if (existingProduct) {
    return {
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
  }

  const firstCategoryType = resolveProductCategoryType(categories[0])
  return {
    name: '',
    slug: '',
    categoryId: categories[0]?.id || '',
    price: 0,
    unit: firstCategoryType === 'anggrek' ? 'pot' : 'botol',
    stock: 10,
    status: 'ACTIVE',
    featured: false,
    image: '',
    extraImagesText: '',
    storageLocation:
      firstCategoryType === 'anggrek' ? 'Teras Teduh (Terang Tidak Langsung)' : 'Suhu Ruang Sejuk',
    suitableFor: firstCategoryType === 'anggrek' ? 'Hiasan Rumah & Koleksi' : 'Konsumsi Harian',
    shortDescription: '',
    description: '',
  }
}

const buildInitialOrchidData = (existingProduct) =>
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
    : { ...EMPTY_ORCHID_ATTRIBUTE }

const buildInitialHoneyData = (existingProduct) =>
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
    : { ...EMPTY_HONEY_ATTRIBUTE }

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
  const confirm = useConfirm()

  const [initialState] = useState(() => ({
    formData: buildInitialFormData(existingProduct, categories),
    orchidData: buildInitialOrchidData(existingProduct),
    honeyData: buildInitialHoneyData(existingProduct),
  }))

  const [formData, setFormData] = useState(() => initialState.formData)
  const [orchidData, setOrchidData] = useState(() => initialState.orchidData)
  const [honeyData, setHoneyData] = useState(() => initialState.honeyData)
  const [slugTouched, setSlugTouched] = useState(Boolean(existingProduct))
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const initialSnapshot = useMemo(() => JSON.stringify(initialState), [initialState])
  const currentSnapshot = useMemo(
    () => JSON.stringify({ formData, orchidData, honeyData }),
    [formData, orchidData, honeyData],
  )
  const isDirty = currentSnapshot !== initialSnapshot

  const { markSavedAndAllowNavigation } = useUnsavedChanges(
    isDirty,
    'Anda memiliki perubahan pada form produk yang belum disimpan. Jika meninggalkan atau memuat ulang halaman, isi field form akan hilang. Apakah Anda yakin?',
  )

  const productPhotos = useMemo(
    () => collectProductImages(formData.image, formData.extraImagesText),
    [formData.image, formData.extraImagesText],
  )

  const handleNameChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      name: value,
      slug: slugTouched ? prev.slug : slugify(value),
    }))
  }

  const handleFileUpload = async (e, mode = 'primary') => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const uploaded = await uploadImage(file, 'products')
      setFormData((prev) => {
        if (mode === 'primary' || !prev.image.trim()) {
          return { ...prev, image: uploaded.url }
        }
        const existingExtras = prev.extraImagesText
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean)
        const nextExtras = [...existingExtras, uploaded.url]
          .filter((url, idx, arr) => url !== prev.image.trim() && arr.indexOf(url) === idx)
          .slice(0, 3)
        return { ...prev, extraImagesText: nextExtras.join('\n') }
      })
    } catch (err) {
      setError(formatApiErrorMessage(err, 'Gagal mengunggah gambar produk.'))
    } finally {
      setUploading(false)
    }
  }

  const handleRemovePhotoAt = async (indexToRemove) => {
    const confirmed = await confirm({
      title: 'Hapus Foto Produk',
      message: `Apakah Anda yakin ingin menghapus foto produk #${indexToRemove + 1} dari form ini?`,
      confirmText: 'Ya, Hapus Foto',
      cancelText: 'Batal',
      confirmColor: 'danger',
    })
    if (!confirmed) return

    const remaining = productPhotos.filter((_, idx) => idx !== indexToRemove)
    setFormData((prev) => ({
      ...prev,
      image: remaining[0] || '',
      extraImagesText: remaining.slice(1).join('\n'),
    }))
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

    const combinedImages = collectProductImages(formData.image, formData.extraImagesText)
    if (combinedImages.length === 0) {
      setError('Foto produk wajib diunggah minimal 1 foto.')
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

    const payload = {
      name: formData.name.trim(),
      slug: formData.slug.trim(),
      categoryId: formData.categoryId || null,
      price: Number(formData.price) || 0,
      unit: formData.unit.trim() || (categoryType === 'anggrek' ? 'pot' : 'botol'),
      stock: Number(formData.stock) || 0,
      status: formData.status,
      featured: Boolean(formData.featured),
      image: combinedImages[0],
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

    if (isEdit) {
      const confirmed = await confirm({
        title: 'Konfirmasi Simpan Perubahan Produk',
        message: `Apakah Anda yakin ingin menyimpan perubahan pada produk "${payload.name}"?`,
        confirmText: 'Ya, Simpan Perubahan',
        cancelText: 'Batal',
        confirmColor: 'primary',
      })
      if (!confirmed) return
    }

    setSubmitting(true)
    setError('')
    try {
      if (isEdit) {
        await updateProduct(existingProduct.id, payload)
      } else {
        await addProduct(payload)
      }
      markSavedAndAllowNavigation()
      navigate('/produk')
    } catch (err) {
      setError(formatApiErrorMessage(err, 'Gagal menyimpan produk.'))
    } finally {
      setSubmitting(false)
    }
  }

  const primaryPreviewPhoto = productPhotos[0] || ''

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
              <CCardHeader className="d-flex justify-content-between align-items-center fw-semibold">
                <span>
                  Foto Produk <span className="text-danger">*</span> (Wajib min. 1, maks. 4)
                </span>
                <CBadge color={productPhotos.length > 0 ? 'success' : 'danger'}>
                  {productPhotos.length}/4 Foto
                </CBadge>
              </CCardHeader>
              <CCardBody>
                <div className="small text-body-secondary mb-3">
                  Produk tidak menggunakan foto default. Unggah minimal 1 foto asli produk; jika
                  hanya ada 1 foto maka halaman publik hanya akan menampilkan 1 foto tersebut.
                </div>

                {productPhotos.length > 0 && (
                  <div className="d-flex flex-wrap gap-3 mb-3">
                    {productPhotos.map((src, idx) => (
                      <div
                        key={`${src}-${idx}`}
                        className="position-relative border rounded overflow-hidden bg-body-tertiary"
                        style={{ width: '108px', height: '108px' }}
                      >
                        <img
                          src={src}
                          alt={`Foto produk ${idx + 1}`}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        {idx === 0 && (
                          <CBadge
                            color="primary"
                            className="position-absolute top-0 start-0 m-1"
                            style={{ fontSize: '0.65rem' }}
                          >
                            Utama
                          </CBadge>
                        )}
                        <CButton
                          type="button"
                          color="danger"
                          size="sm"
                          className="position-absolute top-0 end-0 m-1 p-1 lh-1"
                          title={`Hapus foto ${idx + 1}`}
                          onClick={() => handleRemovePhotoAt(idx)}
                        >
                          <CIcon icon={cilTrash} size="sm" />
                        </CButton>
                      </div>
                    ))}
                  </div>
                )}

                <CRow className="g-3">
                  <CCol md={12}>
                    <CFormLabel htmlFor="prod-image-file">
                      Unggah Foto Produk ke Server <span className="text-danger">*</span>
                    </CFormLabel>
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
                            {productPhotos.length === 0
                              ? 'Unggah Foto Utama (Maks. 2 MB)'
                              : 'Ganti Foto Utama'}
                          </>
                        )}
                      </label>
                      <input
                        id="prod-image-file"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="d-none"
                        disabled={uploading}
                        onChange={(e) => handleFileUpload(e, 'primary')}
                      />

                      {productPhotos.length >= 1 && productPhotos.length < 4 && (
                        <>
                          <label
                            className="btn btn-outline-secondary btn-sm mb-0"
                            htmlFor="prod-extra-image-file"
                          >
                            <CIcon icon={cilImagePlus} className="me-1" />
                            Tambah Foto Lainnya ({productPhotos.length}/4)
                          </label>
                          <input
                            id="prod-extra-image-file"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="d-none"
                            disabled={uploading}
                            onChange={(e) => handleFileUpload(e, 'extra')}
                          />
                        </>
                      )}
                    </div>
                  </CCol>
                  <CCol md={12}>
                    <CFormLabel htmlFor="prod-image-url">
                      URL Foto Utama <span className="text-danger">*</span>
                    </CFormLabel>
                    <CFormInput
                      id="prod-image-url"
                      placeholder="Otomatis terisi setelah unggah foto, atau tempel URL foto produk..."
                      value={formData.image}
                      onChange={(e) => setFormData((prev) => ({ ...prev, image: e.target.value }))}
                      required={productPhotos.length === 0}
                    />
                  </CCol>
                  <CCol md={12}>
                    <CFormLabel htmlFor="prod-extra-images">
                      URL Foto Tambahan (Opsional, 1 URL per baris, maks. 3 tambahan)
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
                </CRow>
              </CCardBody>
            </CCard>
          </CCol>

          <CCol lg={4}>
            <CCard className="mb-4">
              <CCardHeader className="fw-semibold">Publikasi &amp; Pengaturan</CCardHeader>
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
                  {primaryPreviewPhoto ? (
                    <CCardImage
                      orientation="top"
                      src={primaryPreviewPhoto}
                      alt={formData.name || 'Pratinjau'}
                      style={{ height: '180px', objectFit: 'cover' }}
                    />
                  ) : (
                    <div
                      className="cms-product-empty-photo rounded-top p-3"
                      style={{ height: '180px' }}
                    >
                      <CIcon icon={cilImage} size="xl" />
                      <span>Belum ada foto produk</span>
                      <span className="small text-danger">Wajib unggah minimal 1 foto</span>
                    </div>
                  )}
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
