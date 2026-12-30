import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CAlert,
  CBadge,
  CButton,
  CButtonGroup,
  CCard,
  CCardBody,
  CCardFooter,
  CCardHeader,
  CCardImage,
  CCardText,
  CCardTitle,
  CCol,
  CFormInput,
  CFormSelect,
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
  cilCart,
  cilFindInPage,
  cilGrid,
  cilHistory,
  cilImage,
  cilList,
  cilPencil,
  cilPlus,
  cilReload,
  cilSearch,
  cilStar,
  cilTrash,
} from '@coreui/icons'
import { useCms } from '../../context/CmsContext'
import { useConfirm } from '../../context/ConfirmDialogContext'
import {
  ATTRIBUTE_LABELS,
  CARE_DIFFICULTY_OPTIONS,
  FLOWER_COLOR_OPTIONS,
  GROWTH_STAGE_OPTIONS,
  resolveProductCategoryType,
} from '../../constants/productAttributeOptions'
import { productApi } from '../../services/cmsApi'
import { formatApiErrorMessage } from '../../services/apiClient'
import { formatDate, formatDateTime, formatRupiah } from '../../utils/cmsHelpers'

const ProdukList = () => {
  const navigate = useNavigate()
  const confirm = useConfirm()
  const {
    products,
    categories,
    categoryMap,
    loading,
    error: cmsError,
    refreshAll,
    deleteProduct,
    toggleProductStatus,
    toggleProductFeatured,
  } = useCms()

  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterFlowerColor, setFilterFlowerColor] = useState('all')
  const [filterGrowthStage, setFilterGrowthStage] = useState('all')
  const [filterCareDifficulty, setFilterCareDifficulty] = useState('all')
  const [filterHoneyVolume, setFilterHoneyVolume] = useState('all')
  const [viewMode, setViewMode] = useState('table')
  const [feedback, setFeedback] = useState(null)

  const [previewProduct, setPreviewProduct] = useState(null)
  const [previewPhotoIndex, setPreviewPhotoIndex] = useState(0)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deletedModalVisible, setDeletedModalVisible] = useState(false)
  const [deletedProducts, setDeletedProducts] = useState([])
  const [loadingDeleted, setLoadingDeleted] = useState(false)

  const openDeletedHistory = async () => {
    setDeletedModalVisible(true)
    setLoadingDeleted(true)
    try {
      const res = await productApi.list({ onlyDeleted: 'true', limit: 100 })
      setDeletedProducts(res?.items || [])
    } catch {
      setDeletedProducts([])
    } finally {
      setLoadingDeleted(false)
    }
  }

  const stats = useMemo(() => {
    const activeCount = products.filter((p) => p.status === 'ACTIVE').length
    const featuredCount = products.filter((p) => p.featured).length
    const draftCount = products.filter((p) => p.status !== 'ACTIVE').length
    return {
      total: products.length,
      active: activeCount,
      featured: featuredCount,
      draft: draftCount,
    }
  }, [products])

  const selectedFilterCategoryType = useMemo(() => {
    if (filterCategory === 'all' || filterCategory === 'uncategorized') return null
    return resolveProductCategoryType(categoryMap[filterCategory])
  }, [filterCategory, categoryMap])

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase()
    return products.filter((prod) => {
      const matchesSearch =
        !q ||
        prod.name.toLowerCase().includes(q) ||
        (prod.shortDescription || '').toLowerCase().includes(q) ||
        (prod.slug || '').toLowerCase().includes(q) ||
        (prod.orchidAttribute?.localName || '').toLowerCase().includes(q) ||
        (prod.honeyAttribute?.nectarSource || '').toLowerCase().includes(q)

      const matchesCategory =
        filterCategory === 'all' ||
        (filterCategory === 'uncategorized'
          ? !prod.categoryId || !categoryMap[prod.categoryId]
          : prod.categoryId === filterCategory)

      const matchesStatus = filterStatus === 'all' || prod.status === filterStatus

      let matchesAttr = true
      if (selectedFilterCategoryType === 'anggrek') {
        const oa = prod.orchidAttribute
        if (filterFlowerColor !== 'all' && oa?.flowerColor !== filterFlowerColor) {
          matchesAttr = false
        }
        if (filterGrowthStage !== 'all' && oa?.growthStage !== filterGrowthStage) {
          matchesAttr = false
        }
        if (filterCareDifficulty !== 'all' && oa?.careDifficulty !== filterCareDifficulty) {
          matchesAttr = false
        }
      } else if (selectedFilterCategoryType === 'madu_lanceng') {
        const ha = prod.honeyAttribute
        if (
          filterHoneyVolume !== 'all' &&
          Number(ha?.packageVolumeMl) !== Number(filterHoneyVolume)
        ) {
          matchesAttr = false
        }
      }

      return matchesSearch && matchesCategory && matchesStatus && matchesAttr
    })
  }, [
    products,
    search,
    filterCategory,
    filterStatus,
    categoryMap,
    selectedFilterCategoryType,
    filterFlowerColor,
    filterGrowthStage,
    filterCareDifficulty,
    filterHoneyVolume,
  ])

  const handleToggleStatus = async (prod) => {
    const nextLabel = prod.status === 'ACTIVE' ? 'Draft (Disembunyikan)' : 'Aktif (Ditampilkan)'
    const confirmed = await confirm({
      title: 'Konfirmasi Ubah Status Produk',
      message: `Apakah Anda yakin ingin mengubah status produk "${prod.name}" menjadi ${nextLabel}?`,
      confirmText: 'Ya, Ubah Status',
      cancelText: 'Batal',
      confirmColor: 'primary',
    })
    if (!confirmed) return

    try {
      await toggleProductStatus(prod.id)
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal mengubah status produk.'),
      })
    }
  }

  const handleToggleFeatured = async (prod) => {
    const nextAction = prod.featured
      ? 'menghapus dari daftar Produk Unggulan'
      : 'menjadikan sebagai Produk Unggulan'
    const confirmed = await confirm({
      title: 'Konfirmasi Ubah Produk Unggulan',
      message: `Apakah Anda yakin ingin ${nextAction} untuk produk "${prod.name}"?`,
      confirmText: 'Ya, Ubah',
      cancelText: 'Batal',
      confirmColor: 'warning',
    })
    if (!confirmed) return

    try {
      await toggleProductFeatured(prod.id)
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal mengubah flag unggulan.'),
      })
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    const deletedName = deleteTarget.name
    setDeleting(true)
    try {
      await deleteProduct(deleteTarget.id)
      setDeleteTarget(null)
      setFeedback({ color: 'info', text: `Produk "${deletedName}" berhasil dihapus.` })
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal menghapus produk.'),
      })
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  const renderCategoryBadge = (prod) => {
    const cat = categoryMap[prod.categoryId] || prod.category
    if (!cat) {
      return (
        <CBadge color="secondary" shape="rounded-pill">
          Tanpa Kategori
        </CBadge>
      )
    }
    return (
      <CBadge color={cat.color || 'primary'} shape="rounded-pill">
        {cat.name}
      </CBadge>
    )
  }

  const getProductKeySummary = (prod) => {
    if (prod.orchidAttribute) {
      const color =
        ATTRIBUTE_LABELS.flowerColor[prod.orchidAttribute.flowerColor] ||
        prod.orchidAttribute.flowerColor
      const stage =
        ATTRIBUTE_LABELS.growthStage[prod.orchidAttribute.growthStage] ||
        prod.orchidAttribute.growthStage
      const diff =
        ATTRIBUTE_LABELS.careDifficulty[prod.orchidAttribute.careDifficulty] ||
        prod.orchidAttribute.careDifficulty
      return `${color} • ${stage} • ${diff}`
    }
    if (prod.honeyAttribute) {
      return `${prod.honeyAttribute.packageVolumeMl} ml • ${prod.honeyAttribute.nectarSource} • ${prod.honeyAttribute.beeSpecies}`
    }
    return prod.shortDescription || '-'
  }

  const getProductPhotos = (prod) => {
    const candidates = []
    if (Array.isArray(prod?.images)) candidates.push(...prod.images)
    if (typeof prod?.image === 'string' && prod.image.trim()) {
      candidates.unshift(prod.image.trim())
    }
    const unique = []
    for (const src of candidates) {
      if (typeof src === 'string' && src.trim() && !unique.includes(src.trim())) {
        unique.push(src.trim())
      }
      if (unique.length >= 4) break
    }
    return unique
  }

  const getProductImage = (prod) => getProductPhotos(prod)[0] || ''

  const openPreviewProduct = (prod) => {
    setPreviewPhotoIndex(0)
    setPreviewProduct(prod)
  }

  return (
    <>
      <CRow className="mb-4 align-items-center g-3">
        <CCol xs={12} md={8}>
          <h3 className="mb-1">Manajemen Produk</h3>
          <p className="text-body-secondary mb-0">
            Kelola katalog produk dan paket eduwisata yang ditampilkan pada landing page.
          </p>
        </CCol>
        <CCol xs={12} md={4} className="text-md-end d-flex flex-wrap justify-content-md-end gap-2">
          <CButton color="secondary" variant="outline" onClick={openDeletedHistory}>
            <CIcon icon={cilHistory} className="me-1" />
            Riwayat Hapus
          </CButton>
          <CButton color="secondary" variant="outline" onClick={refreshAll} disabled={loading}>
            <CIcon icon={cilReload} className="me-1" />
            Muat Ulang
          </CButton>
          <CButton color="primary" onClick={() => navigate('/produk/tambah')}>
            <CIcon icon={cilPlus} className="me-2" />
            Tambah Produk
          </CButton>
        </CCol>
      </CRow>

      {/* Ringkasan Produk */}
      <CRow className="g-3 mb-4">
        <CCol sm={6} xl={3}>
          <CCard className="border-start border-start-4 border-start-primary">
            <CCardBody className="py-3">
              <div className="text-body-secondary small text-uppercase fw-semibold">
                Total Produk
              </div>
              <div className="fs-4 fw-bold">{stats.total}</div>
            </CCardBody>
          </CCard>
        </CCol>
        <CCol sm={6} xl={3}>
          <CCard className="border-start border-start-4 border-start-success">
            <CCardBody className="py-3">
              <div className="text-body-secondary small text-uppercase fw-semibold">
                Produk Aktif
              </div>
              <div className="fs-4 fw-bold text-success">{stats.active}</div>
            </CCardBody>
          </CCard>
        </CCol>
        <CCol sm={6} xl={3}>
          <CCard className="border-start border-start-4 border-start-warning">
            <CCardBody className="py-3">
              <div className="text-body-secondary small text-uppercase fw-semibold">
                Unggulan Landing Page
              </div>
              <div className="fs-4 fw-bold text-warning">{stats.featured}</div>
            </CCardBody>
          </CCard>
        </CCol>
        <CCol sm={6} xl={3}>
          <CCard className="border-start border-start-4 border-start-secondary">
            <CCardBody className="py-3">
              <div className="text-body-secondary small text-uppercase fw-semibold">Draft</div>
              <div className="fs-4 fw-bold">{stats.draft}</div>
            </CCardBody>
          </CCard>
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
        <CCardHeader className="py-3">
          <CRow className="g-3 align-items-center">
            <CCol xs={12} lg={4}>
              <CInputGroup size="sm">
                <CInputGroupText>
                  <CIcon icon={cilSearch} />
                </CInputGroupText>
                <CFormInput
                  type="search"
                  placeholder="Cari nama atau deskripsi produk..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </CInputGroup>
            </CCol>
            <CCol xs={6} sm={4} lg={3}>
              <CFormSelect
                size="sm"
                aria-label="Filter kategori"
                value={filterCategory}
                onChange={(e) => {
                  setFilterCategory(e.target.value)
                  setFilterFlowerColor('all')
                  setFilterGrowthStage('all')
                  setFilterCareDifficulty('all')
                  setFilterHoneyVolume('all')
                }}
              >
                <option value="all">Semua Kategori</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
                <option value="uncategorized">Tanpa Kategori</option>
              </CFormSelect>
            </CCol>
            <CCol xs={6} sm={4} lg={3}>
              <CFormSelect
                size="sm"
                aria-label="Filter status"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">Semua Status</option>
                <option value="ACTIVE">Aktif</option>
                <option value="DRAFT">Draft</option>
              </CFormSelect>
            </CCol>
            <CCol xs={12} sm={4} lg={2} className="text-sm-end">
              <CButtonGroup size="sm" role="group" aria-label="Mode tampilan produk">
                <CButton
                  color="primary"
                  variant={viewMode === 'table' ? undefined : 'outline'}
                  onClick={() => setViewMode('table')}
                  title="Tampilan Tabel"
                >
                  <CIcon icon={cilList} className="me-1" />
                  Tabel
                </CButton>
                <CButton
                  color="primary"
                  variant={viewMode === 'grid' ? undefined : 'outline'}
                  onClick={() => setViewMode('grid')}
                  title="Tampilan Kartu"
                >
                  <CIcon icon={cilGrid} className="me-1" />
                  Kartu
                </CButton>
              </CButtonGroup>
            </CCol>
          </CRow>
          {selectedFilterCategoryType === 'anggrek' && (
            <CRow className="g-2 mt-2 pt-2 border-top">
              <CCol sm={4}>
                <CFormSelect
                  size="sm"
                  aria-label="Filter warna bunga"
                  value={filterFlowerColor}
                  onChange={(e) => setFilterFlowerColor(e.target.value)}
                >
                  <option value="all">Semua Warna Bunga</option>
                  {FLOWER_COLOR_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </CFormSelect>
              </CCol>
              <CCol sm={4}>
                <CFormSelect
                  size="sm"
                  aria-label="Filter fase pertumbuhan"
                  value={filterGrowthStage}
                  onChange={(e) => setFilterGrowthStage(e.target.value)}
                >
                  <option value="all">Semua Fase</option>
                  {GROWTH_STAGE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </CFormSelect>
              </CCol>
              <CCol sm={4}>
                <CFormSelect
                  size="sm"
                  aria-label="Filter kesulitan perawatan"
                  value={filterCareDifficulty}
                  onChange={(e) => setFilterCareDifficulty(e.target.value)}
                >
                  <option value="all">Semua Tingkat Perawatan</option>
                  {CARE_DIFFICULTY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </CFormSelect>
              </CCol>
            </CRow>
          )}
          {selectedFilterCategoryType === 'madu_lanceng' && (
            <CRow className="g-2 mt-2 pt-2 border-top">
              <CCol sm={4}>
                <CFormSelect
                  size="sm"
                  aria-label="Filter volume kemasan madu"
                  value={filterHoneyVolume}
                  onChange={(e) => setFilterHoneyVolume(e.target.value)}
                >
                  <option value="all">Semua Ukuran Kemasan</option>
                  <option value="150">150 ml</option>
                  <option value="250">250 ml</option>
                  <option value="500">500 ml</option>
                </CFormSelect>
              </CCol>
            </CRow>
          )}
        </CCardHeader>

        <CCardBody className={viewMode === 'table' ? 'p-0' : 'p-4'}>
          {loading && filteredProducts.length === 0 ? (
            <div className="text-center py-5">
              <CSpinner color="primary" />
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-5 text-body-secondary">
              <CIcon icon={cilCart} size="3xl" className="mb-3 opacity-50" />
              <p className="mb-3">
                {search || filterCategory !== 'all' || filterStatus !== 'all'
                  ? 'Tidak ada produk yang cocok dengan filter yang dipilih.'
                  : 'Belum ada produk terdaftar.'}
              </p>
              <CButton color="primary" size="sm" onClick={() => navigate('/produk/tambah')}>
                <CIcon icon={cilPlus} className="me-1" />
                Tambah Produk Baru
              </CButton>
            </div>
          ) : viewMode === 'table' ? (
            <CTable hover responsive align="middle" className="mb-0">
              <CTableHead className="bg-body-tertiary">
                <CTableRow>
                  <CTableHeaderCell className="ps-4">Produk</CTableHeaderCell>
                  <CTableHeaderCell>Kategori</CTableHeaderCell>
                  <CTableHeaderCell>Harga</CTableHeaderCell>
                  <CTableHeaderCell className="text-center">Stok</CTableHeaderCell>
                  <CTableHeaderCell>Pengelola</CTableHeaderCell>
                  <CTableHeaderCell className="text-center">Status</CTableHeaderCell>
                  <CTableHeaderCell className="text-center">Unggulan</CTableHeaderCell>
                  <CTableHeaderCell className="text-end pe-4">Aksi</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {filteredProducts.map((prod) => (
                  <CTableRow key={prod.id}>
                    <CTableDataCell className="ps-4">
                      <div className="d-flex align-items-center gap-3">
                        {getProductImage(prod) ? (
                          <img
                            src={getProductImage(prod)}
                            alt={prod.name}
                            className="rounded border object-fit-cover flex-shrink-0"
                            style={{ width: '64px', height: '44px' }}
                          />
                        ) : (
                          <div
                            className="cms-product-empty-photo rounded flex-shrink-0"
                            style={{ width: '64px', height: '44px' }}
                            title="Belum ada foto produk"
                          >
                            <CIcon icon={cilImage} size="sm" />
                          </div>
                        )}
                        <div style={{ minWidth: '180px' }}>
                          <div className="fw-semibold">{prod.name}</div>
                          <div
                            className="small text-body-secondary text-truncate"
                            style={{ maxWidth: '280px' }}
                          >
                            {getProductKeySummary(prod)}
                          </div>
                        </div>
                      </div>
                    </CTableDataCell>
                    <CTableDataCell>{renderCategoryBadge(prod)}</CTableDataCell>
                    <CTableDataCell className="text-nowrap">
                      <span className="fw-semibold">{formatRupiah(prod.price)}</span>
                      {prod.unit && (
                        <span className="small text-body-secondary"> / {prod.unit}</span>
                      )}
                    </CTableDataCell>
                    <CTableDataCell className="text-center">{prod.stock}</CTableDataCell>
                    <CTableDataCell className="small text-body-secondary">
                      <div>Dibuat: {prod.createdByName || '-'}</div>
                      {prod.updatedByName && <div>Disunting: {prod.updatedByName}</div>}
                    </CTableDataCell>
                    <CTableDataCell className="text-center">
                      <CButton
                        color={prod.status === 'ACTIVE' ? 'success' : 'secondary'}
                        variant="outline"
                        size="sm"
                        shape="rounded-pill"
                        onClick={() => handleToggleStatus(prod)}
                        title="Klik untuk ubah status"
                      >
                        {prod.status === 'ACTIVE' ? 'Aktif' : 'Draft'}
                      </CButton>
                    </CTableDataCell>
                    <CTableDataCell className="text-center">
                      <CButton
                        color={prod.featured ? 'warning' : 'secondary'}
                        variant={prod.featured ? undefined : 'ghost'}
                        size="sm"
                        onClick={() => handleToggleFeatured(prod)}
                        title={
                          prod.featured
                            ? 'Tampil di unggulan landing page'
                            : 'Jadikan unggulan landing page'
                        }
                      >
                        <CIcon icon={cilStar} />
                      </CButton>
                    </CTableDataCell>
                    <CTableDataCell className="text-end pe-4">
                      <div className="d-inline-flex gap-1">
                        <CButton
                          color="secondary"
                          variant="ghost"
                          size="sm"
                          onClick={() => openPreviewProduct(prod)}
                          title="Pratinjau produk"
                        >
                          <CIcon icon={cilFindInPage} />
                        </CButton>
                        <CButton
                          color="info"
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/produk/edit/${prod.id}`)}
                          title="Ubah produk"
                        >
                          <CIcon icon={cilPencil} />
                        </CButton>
                        <CButton
                          color="danger"
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteTarget(prod)}
                          title="Hapus produk"
                        >
                          <CIcon icon={cilTrash} />
                        </CButton>
                      </div>
                    </CTableDataCell>
                  </CTableRow>
                ))}
              </CTableBody>
            </CTable>
          ) : (
            <CRow xs={{ cols: 1 }} md={{ cols: 2 }} xl={{ cols: 3 }} className="g-4">
              {filteredProducts.map((prod) => (
                <CCol key={prod.id}>
                  <CCard className="h-100 shadow-sm">
                    <div className="position-relative">
                      {getProductImage(prod) ? (
                        <CCardImage
                          orientation="top"
                          src={getProductImage(prod)}
                          alt={prod.name}
                          style={{ height: '185px', objectFit: 'cover' }}
                        />
                      ) : (
                        <div
                          className="cms-product-empty-photo rounded-top"
                          style={{ height: '185px' }}
                        >
                          <CIcon icon={cilImage} size="xl" />
                          <span>Foto produk belum tersedia</span>
                        </div>
                      )}
                      <div className="position-absolute top-0 end-0 p-2 d-flex gap-1">
                        {prod.featured && <CBadge color="warning">Unggulan</CBadge>}
                        <CBadge color={prod.status === 'ACTIVE' ? 'success' : 'secondary'}>
                          {prod.status === 'ACTIVE' ? 'Aktif' : 'Draft'}
                        </CBadge>
                      </div>
                    </div>
                    <CCardBody className="d-flex flex-column">
                      <div className="mb-2 d-flex justify-content-between align-items-center gap-2">
                        {renderCategoryBadge(prod)}
                        <span className="small fw-semibold text-success">
                          {formatRupiah(prod.price)}
                          {prod.unit ? `/${prod.unit}` : ''}
                        </span>
                      </div>
                      <CCardTitle className="fs-6 fw-bold">{prod.name}</CCardTitle>
                      <CCardText className="small text-body-secondary flex-grow-1">
                        {prod.shortDescription || 'Belum ada ringkasan produk.'}
                      </CCardText>
                    </CCardBody>
                    <CCardFooter className="bg-transparent d-flex justify-content-between align-items-center">
                      <CButton
                        color="success"
                        size="sm"
                        className="text-white"
                        onClick={() => openPreviewProduct(prod)}
                      >
                        <CIcon icon={cilFindInPage} className="me-1" />
                        Lihat Detail
                      </CButton>
                      <div className="d-flex gap-1">
                        <CButton
                          color="info"
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/produk/edit/${prod.id}`)}
                          title="Ubah"
                        >
                          <CIcon icon={cilPencil} />
                        </CButton>
                        <CButton
                          color="danger"
                          variant="outline"
                          size="sm"
                          onClick={() => setDeleteTarget(prod)}
                          title="Hapus"
                        >
                          <CIcon icon={cilTrash} />
                        </CButton>
                      </div>
                    </CCardFooter>
                  </CCard>
                </CCol>
              ))}
            </CRow>
          )}
        </CCardBody>
      </CCard>

      {/* Modal Pratinjau Produk */}
      <CModal size="lg" visible={Boolean(previewProduct)} onClose={() => setPreviewProduct(null)}>
        <CModalHeader>
          <CModalTitle>Pratinjau Produk</CModalTitle>
        </CModalHeader>
        {previewProduct && (
          <CModalBody>
            <CRow className="g-4">
              <CCol md={5}>
                {(() => {
                  const previewPhotos = getProductPhotos(previewProduct)
                  const activePreviewPhoto =
                    previewPhotos[previewPhotoIndex] || previewPhotos[0] || ''
                  return (
                    <>
                      {activePreviewPhoto ? (
                        <img
                          src={activePreviewPhoto}
                          alt={previewProduct.name}
                          className="img-fluid rounded border w-100 object-fit-cover"
                          style={{ maxHeight: '260px' }}
                        />
                      ) : (
                        <div
                          className="cms-product-empty-photo rounded w-100"
                          style={{ height: '220px' }}
                        >
                          <CIcon icon={cilImage} size="xl" />
                          <span>Foto produk belum tersedia</span>
                        </div>
                      )}
                      {previewPhotos.length > 1 && (
                        <div className="d-flex flex-wrap gap-2 mt-2">
                          {previewPhotos.map((src, idx) => (
                            <button
                              key={`${src}-${idx}`}
                              type="button"
                              className={`p-0 border rounded overflow-hidden ${
                                idx === previewPhotoIndex ? 'border-primary border-2' : ''
                              }`}
                              style={{ width: '56px', height: '56px', background: 'transparent' }}
                              onClick={() => setPreviewPhotoIndex(idx)}
                            >
                              <img
                                src={src}
                                alt={`${previewProduct.name} ${idx + 1}`}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              />
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )
                })()}
              </CCol>
              <CCol md={7}>
                <div className="d-flex flex-wrap gap-2 mb-2">
                  {renderCategoryBadge(previewProduct)}
                  <CBadge color={previewProduct.status === 'ACTIVE' ? 'success' : 'secondary'}>
                    {previewProduct.status === 'ACTIVE' ? 'Aktif' : 'Draft'}
                  </CBadge>
                  {previewProduct.featured && <CBadge color="warning">Unggulan</CBadge>}
                </div>
                <h4 className="mb-1">{previewProduct.name}</h4>
                <div className="fs-5 fw-bold text-success mb-3">
                  {formatRupiah(previewProduct.price)}
                  {previewProduct.unit && (
                    <span className="fs-6 fw-normal text-body-secondary">
                      {' '}
                      / {previewProduct.unit}
                    </span>
                  )}
                </div>
                <p className="fw-medium mb-2">{previewProduct.shortDescription}</p>
                <p className="text-body-secondary small mb-3">
                  {previewProduct.description || 'Belum ada deskripsi lengkap.'}
                </p>
                <div className="small text-body-secondary mb-2">
                  Stok tersedia: <strong>{previewProduct.stock}</strong> &middot; Diperbarui:{' '}
                  {formatDate(previewProduct.updatedAt)}
                </div>
                <div className="small text-body-secondary">
                  Dibuat oleh: <strong>{previewProduct.createdByName || '-'}</strong>
                  {previewProduct.updatedByName && (
                    <>
                      {' '}
                      &middot; Disunting oleh: <strong>{previewProduct.updatedByName}</strong>
                    </>
                  )}
                </div>
              </CCol>
            </CRow>
          </CModalBody>
        )}
        <CModalFooter>
          <CButton color="secondary" variant="ghost" onClick={() => setPreviewProduct(null)}>
            Tutup
          </CButton>
          {previewProduct && (
            <CButton
              color="primary"
              onClick={() => {
                const targetId = previewProduct.id
                setPreviewProduct(null)
                navigate(`/produk/edit/${targetId}`)
              }}
            >
              <CIcon icon={cilPencil} className="me-1" />
              Ubah Produk
            </CButton>
          )}
        </CModalFooter>
      </CModal>

      {/* Modal Konfirmasi Hapus */}
      <CModal visible={Boolean(deleteTarget)} onClose={() => !deleting && setDeleteTarget(null)}>
        <CModalHeader>
          <CModalTitle>Hapus Produk</CModalTitle>
        </CModalHeader>
        <CModalBody>
          Apakah Anda yakin ingin menghapus produk <strong>{deleteTarget?.name}</strong>? Tindakan
          ini akan menghapus produk dari database.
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
            {deleting ? 'Menghapus...' : 'Ya, Hapus Produk'}
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Modal Riwayat Produk Dihapus */}
      <CModal size="lg" visible={deletedModalVisible} onClose={() => setDeletedModalVisible(false)}>
        <CModalHeader>
          <CModalTitle>Riwayat Produk Dihapus</CModalTitle>
        </CModalHeader>
        <CModalBody className="p-0">
          {loadingDeleted ? (
            <div className="text-center py-4">
              <CSpinner color="primary" size="sm" />
            </div>
          ) : deletedProducts.length === 0 ? (
            <div className="text-center py-4 text-body-secondary">
              Belum ada produk yang dihapus.
            </div>
          ) : (
            <CTable hover responsive align="middle" className="mb-0">
              <CTableHead className="bg-body-tertiary">
                <CTableRow>
                  <CTableHeaderCell className="ps-3">Produk</CTableHeaderCell>
                  <CTableHeaderCell>Dibuat Oleh</CTableHeaderCell>
                  <CTableHeaderCell>Disunting Oleh</CTableHeaderCell>
                  <CTableHeaderCell>Dihapus Oleh</CTableHeaderCell>
                  <CTableHeaderCell className="pe-3">Waktu Hapus</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {deletedProducts.map((item) => (
                  <CTableRow key={item.id}>
                    <CTableDataCell className="ps-3 fw-medium">{item.name}</CTableDataCell>
                    <CTableDataCell className="small">{item.createdByName || '-'}</CTableDataCell>
                    <CTableDataCell className="small">{item.updatedByName || '-'}</CTableDataCell>
                    <CTableDataCell className="small text-danger fw-semibold">
                      {item.deletedByName || '-'}
                    </CTableDataCell>
                    <CTableDataCell className="pe-3 small text-body-secondary">
                      {formatDateTime(item.deletedAt)}
                    </CTableDataCell>
                  </CTableRow>
                ))}
              </CTableBody>
            </CTable>
          )}
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" variant="ghost" onClick={() => setDeletedModalVisible(false)}>
            Tutup
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default ProdukList
