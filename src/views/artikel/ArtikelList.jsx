import React, { useMemo, useState } from 'react'
import DOMPurify from 'dompurify'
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
  cilFindInPage,
  cilGrid,
  cilHistory,
  cilList,
  cilNewspaper,
  cilPen,
  cilPencil,
  cilReload,
  cilSearch,
  cilTrash,
} from '@coreui/icons'
import { useCms } from '../../context/CmsContext'
import { useConfirm } from '../../context/ConfirmDialogContext'
import { articleApi } from '../../services/cmsApi'
import { formatApiErrorMessage } from '../../services/apiClient'
import { createSvgPlaceholder, formatDate, formatDateTime } from '../../utils/cmsHelpers'

const ArtikelList = () => {
  const navigate = useNavigate()
  const confirm = useConfirm()
  const {
    articles,
    loading,
    error: cmsError,
    refreshAll,
    deleteArticle,
    toggleArticleStatus,
  } = useCms()

  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterTopic, setFilterTopic] = useState('all')
  const [viewMode, setViewMode] = useState('table')
  const [feedback, setFeedback] = useState(null)

  const [previewArticle, setPreviewArticle] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deletedModalVisible, setDeletedModalVisible] = useState(false)
  const [deletedArticles, setDeletedArticles] = useState([])
  const [loadingDeleted, setLoadingDeleted] = useState(false)

  const openDeletedHistory = async () => {
    setDeletedModalVisible(true)
    setLoadingDeleted(true)
    try {
      const res = await articleApi.list({ onlyDeleted: 'true', limit: 100 })
      setDeletedArticles(res?.items || [])
    } catch {
      setDeletedArticles([])
    } finally {
      setLoadingDeleted(false)
    }
  }

  const articleTopics = useMemo(() => {
    const set = new Set(articles.map((a) => a.topic).filter(Boolean))
    return Array.from(set)
  }, [articles])

  const stats = useMemo(() => {
    const published = articles.filter((a) => a.status === 'PUBLISHED').length
    return {
      total: articles.length,
      published,
      draft: articles.length - published,
    }
  }, [articles])

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase()
    return articles.filter((art) => {
      const matchesSearch =
        !q ||
        art.title.toLowerCase().includes(q) ||
        (art.excerpt || '').toLowerCase().includes(q) ||
        (art.authorName || '').toLowerCase().includes(q) ||
        (art.tags || []).some((t) => t.toLowerCase().includes(q))

      const matchesStatus = filterStatus === 'all' || art.status === filterStatus
      const matchesTopic = filterTopic === 'all' || art.topic === filterTopic

      return matchesSearch && matchesStatus && matchesTopic
    })
  }, [articles, search, filterStatus, filterTopic])

  const handleToggleStatus = async (art) => {
    const nextLabel =
      art.status === 'PUBLISHED' ? 'Draft (Disembunyikan)' : 'Published (Ditayangkan)'
    const confirmed = await confirm({
      title: 'Konfirmasi Ubah Status Artikel',
      message: `Apakah Anda yakin ingin mengubah status artikel "${art.title}" menjadi ${nextLabel}?`,
      confirmText: 'Ya, Ubah Status',
      cancelText: 'Batal',
      confirmColor: 'primary',
    })
    if (!confirmed) return

    try {
      await toggleArticleStatus(art.id)
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal mengubah status artikel.'),
      })
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    const title = deleteTarget.title
    setDeleting(true)
    try {
      await deleteArticle(deleteTarget.id)
      setDeleteTarget(null)
      setFeedback({ color: 'info', text: `Artikel "${title}" telah dihapus.` })
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal menghapus artikel.'),
      })
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  const getCover = (art) => art.coverImage || createSvgPlaceholder(art.title, '#0d9488', '#115e59')

  return (
    <>
      <CRow className="mb-4 align-items-center g-3">
        <CCol xs={12} md={8}>
          <h3 className="mb-1">Manajemen Artikel</h3>
          <p className="text-body-secondary mb-0">
            Kelola, tulis, dan publikasikan artikel berita maupun edukasi untuk landing page
            Eduwisata Belik Ayu.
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
          <CButton color="primary" onClick={() => navigate('/artikel/tulis')}>
            <CIcon icon={cilPen} className="me-2" />
            Tulis Artikel Baru
          </CButton>
        </CCol>
      </CRow>

      <CRow className="g-3 mb-4">
        <CCol sm={4}>
          <CCard className="border-start border-start-4 border-start-primary">
            <CCardBody className="py-3">
              <div className="text-body-secondary small text-uppercase fw-semibold">
                Total Artikel
              </div>
              <div className="fs-4 fw-bold">{stats.total}</div>
            </CCardBody>
          </CCard>
        </CCol>
        <CCol sm={4}>
          <CCard className="border-start border-start-4 border-start-success">
            <CCardBody className="py-3">
              <div className="text-body-secondary small text-uppercase fw-semibold">
                Dipublikasikan
              </div>
              <div className="fs-4 fw-bold text-success">{stats.published}</div>
            </CCardBody>
          </CCard>
        </CCol>
        <CCol sm={4}>
          <CCard className="border-start border-start-4 border-start-warning">
            <CCardBody className="py-3">
              <div className="text-body-secondary small text-uppercase fw-semibold">Draft</div>
              <div className="fs-4 fw-bold text-warning">{stats.draft}</div>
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
                  placeholder="Cari judul, penulis, atau tag..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </CInputGroup>
            </CCol>
            <CCol xs={6} sm={4} lg={3}>
              <CFormSelect
                size="sm"
                aria-label="Filter topik artikel"
                value={filterTopic}
                onChange={(e) => setFilterTopic(e.target.value)}
              >
                <option value="all">Semua Topik</option>
                {articleTopics.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </CFormSelect>
            </CCol>
            <CCol xs={6} sm={4} lg={3}>
              <CFormSelect
                size="sm"
                aria-label="Filter status artikel"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">Semua Status</option>
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
              </CFormSelect>
            </CCol>
            <CCol xs={12} sm={4} lg={2} className="text-sm-end">
              <CButtonGroup size="sm" aria-label="Mode tampilan artikel">
                <CButton
                  color="primary"
                  variant={viewMode === 'table' ? undefined : 'outline'}
                  onClick={() => setViewMode('table')}
                >
                  <CIcon icon={cilList} className="me-1" />
                  Tabel
                </CButton>
                <CButton
                  color="primary"
                  variant={viewMode === 'grid' ? undefined : 'outline'}
                  onClick={() => setViewMode('grid')}
                >
                  <CIcon icon={cilGrid} className="me-1" />
                  Kartu
                </CButton>
              </CButtonGroup>
            </CCol>
          </CRow>
        </CCardHeader>

        <CCardBody className={viewMode === 'table' ? 'p-0' : 'p-4'}>
          {loading && filteredArticles.length === 0 ? (
            <div className="text-center py-5">
              <CSpinner color="primary" />
            </div>
          ) : filteredArticles.length === 0 ? (
            <div className="text-center py-5 text-body-secondary">
              <CIcon icon={cilNewspaper} size="3xl" className="mb-3 opacity-50" />
              <p className="mb-3">
                {search || filterStatus !== 'all' || filterTopic !== 'all'
                  ? 'Tidak ada artikel yang sesuai dengan filter pencarian.'
                  : 'Belum ada artikel yang dibuat.'}
              </p>
              <CButton color="primary" size="sm" onClick={() => navigate('/artikel/tulis')}>
                <CIcon icon={cilPen} className="me-1" />
                Tulis Artikel Pertama
              </CButton>
            </div>
          ) : viewMode === 'table' ? (
            <CTable hover responsive align="middle" className="mb-0">
              <CTableHead className="bg-body-tertiary">
                <CTableRow>
                  <CTableHeaderCell className="ps-4">Artikel</CTableHeaderCell>
                  <CTableHeaderCell>Topik</CTableHeaderCell>
                  <CTableHeaderCell>Penulis</CTableHeaderCell>
                  <CTableHeaderCell>Tanggal</CTableHeaderCell>
                  <CTableHeaderCell className="text-center">Status</CTableHeaderCell>
                  <CTableHeaderCell className="text-end pe-4">Aksi</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {filteredArticles.map((art) => (
                  <CTableRow key={art.id}>
                    <CTableDataCell className="ps-4">
                      <div className="d-flex align-items-center gap-3">
                        <img
                          src={getCover(art)}
                          alt={art.title}
                          className="rounded border object-fit-cover flex-shrink-0"
                          style={{ width: '72px', height: '48px' }}
                        />
                        <div style={{ minWidth: '200px' }}>
                          <div className="fw-semibold">{art.title}</div>
                          <div
                            className="small text-body-secondary text-truncate"
                            style={{ maxWidth: '300px' }}
                          >
                            {art.excerpt || '-'}
                          </div>
                        </div>
                      </div>
                    </CTableDataCell>
                    <CTableDataCell>
                      <CBadge color="info" shape="rounded-pill">
                        {art.topic || 'Umum'}
                      </CBadge>
                    </CTableDataCell>
                    <CTableDataCell className="small">
                      <div>{art.authorName}</div>
                      <div className="text-body-secondary" style={{ fontSize: '0.78rem' }}>
                        Dibuat: {art.createdByName || art.authorName || '-'}
                        {art.updatedByName ? ` · Disunting: ${art.updatedByName}` : ''}
                      </div>
                    </CTableDataCell>
                    <CTableDataCell className="small text-body-secondary text-nowrap">
                      {formatDate(art.publishedAt || art.createdAt)}
                    </CTableDataCell>
                    <CTableDataCell className="text-center">
                      <CButton
                        color={art.status === 'PUBLISHED' ? 'success' : 'warning'}
                        variant="outline"
                        size="sm"
                        shape="rounded-pill"
                        onClick={() => handleToggleStatus(art)}
                        title="Klik untuk ubah status publikasi"
                      >
                        {art.status === 'PUBLISHED' ? 'Published' : 'Draft'}
                      </CButton>
                    </CTableDataCell>
                    <CTableDataCell className="text-end pe-4">
                      <div className="d-inline-flex gap-1">
                        <CButton
                          color="secondary"
                          variant="ghost"
                          size="sm"
                          onClick={() => setPreviewArticle(art)}
                          title="Baca / Pratinjau"
                        >
                          <CIcon icon={cilFindInPage} />
                        </CButton>
                        <CButton
                          color="info"
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/artikel/edit/${art.id}`)}
                          title="Edit artikel"
                        >
                          <CIcon icon={cilPencil} />
                        </CButton>
                        <CButton
                          color="danger"
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteTarget(art)}
                          title="Hapus artikel"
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
            <CRow xs={{ cols: 1 }} md={{ cols: 2 }} className="g-4">
              {filteredArticles.map((art) => (
                <CCol key={art.id}>
                  <CCard className="h-100 shadow-sm">
                    <div className="position-relative">
                      <CCardImage
                        orientation="top"
                        src={getCover(art)}
                        alt={art.title}
                        style={{ height: '200px', objectFit: 'cover' }}
                      />
                      <div className="position-absolute top-0 end-0 p-2">
                        <CBadge color={art.status === 'PUBLISHED' ? 'success' : 'warning'}>
                          {art.status === 'PUBLISHED' ? 'Published' : 'Draft'}
                        </CBadge>
                      </div>
                    </div>
                    <CCardBody className="d-flex flex-column">
                      <div className="d-flex justify-content-between align-items-center mb-2 small text-body-secondary">
                        <CBadge color="info" shape="rounded-pill">
                          {art.topic || 'Umum'}
                        </CBadge>
                        <span>
                          {art.authorName} &middot; {formatDate(art.publishedAt || art.createdAt)}
                        </span>
                      </div>
                      <CCardTitle className="fs-5 fw-bold">{art.title}</CCardTitle>
                      <CCardText className="text-body-secondary small flex-grow-1">
                        {art.excerpt}
                      </CCardText>
                    </CCardBody>
                    <CCardFooter className="bg-transparent d-flex justify-content-between align-items-center">
                      <CButton
                        color="link"
                        className="p-0 text-decoration-none fw-semibold"
                        onClick={() => setPreviewArticle(art)}
                      >
                        Baca Artikel &rarr;
                      </CButton>
                      <div className="d-flex gap-1">
                        <CButton
                          color="info"
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/artikel/edit/${art.id}`)}
                          title="Edit"
                        >
                          <CIcon icon={cilPencil} />
                        </CButton>
                        <CButton
                          color="danger"
                          variant="outline"
                          size="sm"
                          onClick={() => setDeleteTarget(art)}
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

      {/* Modal Pratinjau Baca Artikel */}
      <CModal
        size="lg"
        scrollable
        visible={Boolean(previewArticle)}
        onClose={() => setPreviewArticle(null)}
      >
        <CModalHeader>
          <CModalTitle>Pratinjau Artikel</CModalTitle>
        </CModalHeader>
        {previewArticle && (
          <CModalBody>
            <img
              src={getCover(previewArticle)}
              alt={previewArticle.title}
              className="w-100 rounded mb-4 object-fit-cover"
              style={{ maxHeight: '300px' }}
            />
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              <CBadge color="info" shape="rounded-pill">
                {previewArticle.topic || 'Umum'}
              </CBadge>
              <CBadge color={previewArticle.status === 'PUBLISHED' ? 'success' : 'warning'}>
                {previewArticle.status === 'PUBLISHED' ? 'Published' : 'Draft'}
              </CBadge>
              <span className="small text-body-secondary ms-auto">
                Ditulis oleh <strong>{previewArticle.authorName}</strong> &middot;{' '}
                {formatDate(previewArticle.publishedAt || previewArticle.createdAt)}
              </span>
            </div>
            <div className="small text-body-secondary mb-3">
              Dibuat oleh: <strong>{previewArticle.createdByName || '-'}</strong>
              {previewArticle.updatedByName && (
                <>
                  {' '}
                  &middot; Disunting oleh: <strong>{previewArticle.updatedByName}</strong>
                </>
              )}
            </div>
            <h2 className="mb-3">{previewArticle.title}</h2>
            {previewArticle.excerpt && (
              <p className="lead text-body-secondary fs-6 border-start border-4 border-primary ps-3 mb-4">
                {previewArticle.excerpt}
              </p>
            )}
            <div
              className="cms-article-preview"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(previewArticle.content || '<p>Belum ada isi.</p>', {
                  FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'form'],
                }),
              }}
            />
            {previewArticle.tags?.length > 0 && (
              <div className="mt-4 pt-3 border-top d-flex flex-wrap gap-2">
                {previewArticle.tags.map((tag) => (
                  <CBadge key={tag} color="secondary" variant="outline">
                    #{tag}
                  </CBadge>
                ))}
              </div>
            )}
          </CModalBody>
        )}
        <CModalFooter>
          <CButton color="secondary" variant="ghost" onClick={() => setPreviewArticle(null)}>
            Tutup
          </CButton>
          {previewArticle && (
            <CButton
              color="primary"
              onClick={() => {
                const targetId = previewArticle.id
                setPreviewArticle(null)
                navigate(`/artikel/edit/${targetId}`)
              }}
            >
              <CIcon icon={cilPencil} className="me-1" />
              Edit Artikel
            </CButton>
          )}
        </CModalFooter>
      </CModal>

      {/* Modal Konfirmasi Hapus */}
      <CModal visible={Boolean(deleteTarget)} onClose={() => !deleting && setDeleteTarget(null)}>
        <CModalHeader>
          <CModalTitle>Hapus Artikel</CModalTitle>
        </CModalHeader>
        <CModalBody>
          Apakah Anda yakin ingin menghapus artikel <strong>{deleteTarget?.title}</strong>?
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
            {deleting ? 'Menghapus...' : 'Ya, Hapus Artikel'}
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Modal Riwayat Artikel Dihapus */}
      <CModal size="lg" visible={deletedModalVisible} onClose={() => setDeletedModalVisible(false)}>
        <CModalHeader>
          <CModalTitle>Riwayat Artikel Dihapus</CModalTitle>
        </CModalHeader>
        <CModalBody className="p-0">
          {loadingDeleted ? (
            <div className="text-center py-4">
              <CSpinner color="primary" size="sm" />
            </div>
          ) : deletedArticles.length === 0 ? (
            <div className="text-center py-4 text-body-secondary">
              Belum ada artikel yang dihapus.
            </div>
          ) : (
            <CTable hover responsive align="middle" className="mb-0">
              <CTableHead className="bg-body-tertiary">
                <CTableRow>
                  <CTableHeaderCell className="ps-3">Judul Artikel</CTableHeaderCell>
                  <CTableHeaderCell>Dibuat Oleh</CTableHeaderCell>
                  <CTableHeaderCell>Disunting Oleh</CTableHeaderCell>
                  <CTableHeaderCell>Dihapus Oleh</CTableHeaderCell>
                  <CTableHeaderCell className="pe-3">Waktu Hapus</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {deletedArticles.map((item) => (
                  <CTableRow key={item.id}>
                    <CTableDataCell className="ps-3 fw-medium">{item.title}</CTableDataCell>
                    <CTableDataCell className="small">
                      {item.createdByName || item.authorName || '-'}
                    </CTableDataCell>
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

export default ArtikelList
