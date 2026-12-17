import React, { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CAlert,
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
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
  cilArrowRight,
  cilCamera,
  cilCart,
  cilColumns,
  cilCommentSquare,
  cilHandshake,
  cilNewspaper,
  cilPen,
  cilPeople,
  cilPlus,
  cilReload,
  cilTags,
  cilText,
} from '@coreui/icons'
import { useCms } from '../../context/CmsContext'
import { API_BASE_URL } from '../../services/apiClient'
import { formatDate, formatRupiah } from '../../utils/cmsHelpers'

const Dashboard = () => {
  const navigate = useNavigate()
  const {
    products,
    categories,
    articles,
    users,
    onlineUsersCount,
    categoryMap,
    loading,
    error,
    refreshAll,
  } = useCms()

  const summary = useMemo(() => {
    const activeProducts = products.filter((p) => p.status === 'ACTIVE').length
    const featuredProducts = products.filter((p) => p.featured).length
    const publishedArticles = articles.filter((a) => a.status === 'PUBLISHED').length
    const draftArticles = articles.length - publishedArticles

    return {
      totalProducts: products.length,
      activeProducts,
      featuredProducts,
      totalCategories: categories.length,
      totalArticles: articles.length,
      publishedArticles,
      draftArticles,
    }
  }, [products, categories, articles])

  const recentProducts = useMemo(() => products.slice(0, 5), [products])
  const recentArticles = useMemo(() => articles.slice(0, 5), [articles])

  return (
    <>
      <CRow className="mb-4 align-items-center g-3">
        <CCol xs={12} md={8}>
          <h3 className="mb-1">Dashboard CMS Eduwisata Belik Ayu</h3>
          <p className="text-body-secondary mb-0">
            Kelola konten produk, kategori produk, dan artikel untuk landing page secara terpusat.
          </p>
        </CCol>
        <CCol xs={12} md={4} className="text-md-end">
          <div className="d-inline-flex flex-wrap gap-2">
            <CButton
              color="secondary"
              variant="outline"
              size="sm"
              onClick={refreshAll}
              disabled={loading}
            >
              <CIcon icon={cilReload} className="me-1" />
              Sinkronkan
            </CButton>
            <CButton color="primary" size="sm" onClick={() => navigate('/produk/tambah')}>
              <CIcon icon={cilPlus} className="me-1" />
              Produk
            </CButton>
            <CButton
              color="success"
              size="sm"
              className="text-white"
              onClick={() => navigate('/artikel/tulis')}
            >
              <CIcon icon={cilPen} className="me-1" />
              Tulis Artikel
            </CButton>
            <CButton
              color="info"
              variant="outline"
              size="sm"
              onClick={() => navigate('/testimoni')}
            >
              <CIcon icon={cilCommentSquare} className="me-1" />
              Testimoni
            </CButton>
            <CButton
              color="dark"
              variant="outline"
              size="sm"
              onClick={() => navigate('/teks-halaman')}
            >
              <CIcon icon={cilText} className="me-1" />
              Ubah Teks
            </CButton>
            <CButton color="warning" variant="outline" size="sm" onClick={() => navigate('/mitra')}>
              <CIcon icon={cilHandshake} className="me-1" />
              Mitra
            </CButton>
            <CButton
              color="danger"
              variant="outline"
              size="sm"
              onClick={() => navigate('/instagram')}
            >
              <CIcon icon={cilCamera} className="me-1" />
              Instagram
            </CButton>
            <CButton
              color="secondary"
              variant="outline"
              size="sm"
              onClick={() => navigate('/footer')}
            >
              <CIcon icon={cilColumns} className="me-1" />
              Footer
            </CButton>
          </div>
        </CCol>
      </CRow>

      {error && (
        <CAlert color="danger" className="mb-4">
          {error}
        </CAlert>
      )}

      {/* Kartu Ringkasan CMS */}
      <CRow className="g-4 mb-4">
        <CCol sm={6} xl={3}>
          <CCard className="h-100 border-top border-top-4 border-top-primary">
            <CCardBody className="d-flex flex-column">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <div className="text-body-secondary small text-uppercase fw-semibold">
                    Total Produk
                  </div>
                  <div className="fs-2 fw-bold">
                    {loading && products.length === 0 ? (
                      <CSpinner size="sm" />
                    ) : (
                      summary.totalProducts
                    )}
                  </div>
                </div>
                <div className="bg-primary bg-opacity-10 text-primary p-3 rounded">
                  <CIcon icon={cilCart} size="xl" />
                </div>
              </div>
              <div className="small text-body-secondary mb-3">
                <strong>{summary.activeProducts}</strong> aktif &middot;{' '}
                <strong>{summary.featuredProducts}</strong> unggulan landing page
              </div>
              <div className="mt-auto">
                <CButton
                  color="primary"
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/produk')}
                >
                  Kelola Produk <CIcon icon={cilArrowRight} className="ms-1" />
                </CButton>
              </div>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol sm={6} xl={3}>
          <CCard className="h-100 border-top border-top-4 border-top-warning">
            <CCardBody className="d-flex flex-column">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <div className="text-body-secondary small text-uppercase fw-semibold">
                    Kategori Produk
                  </div>
                  <div className="fs-2 fw-bold">
                    {loading && categories.length === 0 ? (
                      <CSpinner size="sm" />
                    ) : (
                      summary.totalCategories
                    )}
                  </div>
                </div>
                <div className="bg-warning bg-opacity-10 text-warning p-3 rounded">
                  <CIcon icon={cilTags} size="xl" />
                </div>
              </div>
              <div className="small text-body-secondary mb-3">
                Digunakan untuk pengelompokan produk di halaman depan.
              </div>
              <div className="mt-auto">
                <CButton
                  color="warning"
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/kategori')}
                >
                  Kelola Kategori <CIcon icon={cilArrowRight} className="ms-1" />
                </CButton>
              </div>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol sm={6} xl={3}>
          <CCard className="h-100 border-top border-top-4 border-top-success">
            <CCardBody className="d-flex flex-column">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <div className="text-body-secondary small text-uppercase fw-semibold">
                    Total Artikel
                  </div>
                  <div className="fs-2 fw-bold">
                    {loading && articles.length === 0 ? (
                      <CSpinner size="sm" />
                    ) : (
                      summary.totalArticles
                    )}
                  </div>
                </div>
                <div className="bg-success bg-opacity-10 text-success p-3 rounded">
                  <CIcon icon={cilNewspaper} size="xl" />
                </div>
              </div>
              <div className="small text-body-secondary mb-3">
                <strong>{summary.publishedArticles}</strong> dipublikasikan &middot;{' '}
                <strong>{summary.draftArticles}</strong> draft
              </div>
              <div className="mt-auto d-flex flex-wrap gap-2">
                <CButton
                  color="success"
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/artikel')}
                >
                  Kelola Artikel <CIcon icon={cilArrowRight} className="ms-1" />
                </CButton>
                <CButton
                  color="success"
                  size="sm"
                  className="text-white"
                  onClick={() => navigate('/artikel/tulis')}
                >
                  Tulis Baru
                </CButton>
              </div>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol sm={6} xl={3}>
          <CCard className="h-100 border-top border-top-4 border-top-info">
            <CCardBody className="d-flex flex-column">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <div className="text-body-secondary small text-uppercase fw-semibold">
                    Pengguna Aktif
                  </div>
                  <div className="fs-2 fw-bold">
                    {loading && users.length === 0 ? <CSpinner size="sm" /> : onlineUsersCount}
                  </div>
                </div>
                <div className="bg-info bg-opacity-10 text-info p-3 rounded">
                  <CIcon icon={cilPeople} size="xl" />
                </div>
              </div>
              <div className="small text-body-secondary mb-3">
                Sedang login dari total <strong>{users.length}</strong> pengguna terdaftar.
              </div>
              <div className="mt-auto">
                <CButton
                  color="info"
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/pengguna/daftar')}
                >
                  Daftar Pengguna <CIcon icon={cilArrowRight} className="ms-1" />
                </CButton>
              </div>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      {/* Tabel Produk Terbaru & Artikel Terbaru */}
      <CRow className="g-4 mb-4">
        <CCol lg={6}>
          <CCard className="h-100">
            <CCardHeader className="d-flex justify-content-between align-items-center">
              <span className="fw-semibold">Produk Terbaru</span>
              <CButton color="link" size="sm" className="p-0" onClick={() => navigate('/produk')}>
                Lihat Semua
              </CButton>
            </CCardHeader>
            <CCardBody className="p-0">
              <CTable hover responsive align="middle" className="mb-0">
                <CTableHead className="bg-body-tertiary">
                  <CTableRow>
                    <CTableHeaderCell className="ps-3">Produk</CTableHeaderCell>
                    <CTableHeaderCell>Kategori</CTableHeaderCell>
                    <CTableHeaderCell>Harga</CTableHeaderCell>
                    <CTableHeaderCell className="pe-3 text-end">Status</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {recentProducts.length === 0 ? (
                    <CTableRow>
                      <CTableDataCell colSpan={4} className="text-center py-4 text-body-secondary">
                        Belum ada produk.
                      </CTableDataCell>
                    </CTableRow>
                  ) : (
                    recentProducts.map((prod) => {
                      const cat = categoryMap[prod.categoryId] || prod.category
                      return (
                        <CTableRow
                          key={prod.id}
                          style={{ cursor: 'pointer' }}
                          onClick={() => navigate(`/produk/edit/${prod.id}`)}
                        >
                          <CTableDataCell className="ps-3 fw-medium">{prod.name}</CTableDataCell>
                          <CTableDataCell>
                            <CBadge color={cat?.color || 'secondary'} shape="rounded-pill">
                              {cat?.name || 'Tanpa Kategori'}
                            </CBadge>
                          </CTableDataCell>
                          <CTableDataCell className="text-nowrap small">
                            {formatRupiah(prod.price)}
                          </CTableDataCell>
                          <CTableDataCell className="pe-3 text-end">
                            <CBadge color={prod.status === 'ACTIVE' ? 'success' : 'secondary'}>
                              {prod.status === 'ACTIVE' ? 'Aktif' : 'Draft'}
                            </CBadge>
                          </CTableDataCell>
                        </CTableRow>
                      )
                    })
                  )}
                </CTableBody>
              </CTable>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol lg={6}>
          <CCard className="h-100">
            <CCardHeader className="d-flex justify-content-between align-items-center">
              <span className="fw-semibold">Artikel Terbaru</span>
              <CButton color="link" size="sm" className="p-0" onClick={() => navigate('/artikel')}>
                Lihat Semua
              </CButton>
            </CCardHeader>
            <CCardBody className="p-0">
              <CTable hover responsive align="middle" className="mb-0">
                <CTableHead className="bg-body-tertiary">
                  <CTableRow>
                    <CTableHeaderCell className="ps-3">Judul</CTableHeaderCell>
                    <CTableHeaderCell>Tanggal</CTableHeaderCell>
                    <CTableHeaderCell className="pe-3 text-end">Status</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {recentArticles.length === 0 ? (
                    <CTableRow>
                      <CTableDataCell colSpan={3} className="text-center py-4 text-body-secondary">
                        Belum ada artikel.
                      </CTableDataCell>
                    </CTableRow>
                  ) : (
                    recentArticles.map((art) => (
                      <CTableRow
                        key={art.id}
                        style={{ cursor: 'pointer' }}
                        onClick={() => navigate(`/artikel/edit/${art.id}`)}
                      >
                        <CTableDataCell className="ps-3">
                          <div className="fw-medium">{art.title}</div>
                          <div className="small text-body-secondary">{art.authorName}</div>
                        </CTableDataCell>
                        <CTableDataCell className="small text-body-secondary text-nowrap">
                          {formatDate(art.publishedAt || art.createdAt)}
                        </CTableDataCell>
                        <CTableDataCell className="pe-3 text-end">
                          <CBadge color={art.status === 'PUBLISHED' ? 'success' : 'warning'}>
                            {art.status === 'PUBLISHED' ? 'Published' : 'Draft'}
                          </CBadge>
                        </CTableDataCell>
                      </CTableRow>
                    ))
                  )}
                </CTableBody>
              </CTable>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      <CCard className="mb-4">
        <CCardBody className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <div className="fw-semibold">Koneksi RESTful Backend Aktif</div>
            <div className="small text-body-secondary">
              Terhubung ke API Server: <code>{API_BASE_URL}</code>
            </div>
          </div>
          <CBadge color={error ? 'danger' : 'success'} shape="rounded-pill">
            {error ? 'Gangguan Koneksi' : 'Terhubung'}
          </CBadge>
        </CCardBody>
      </CCard>
    </>
  )
}

export default Dashboard
