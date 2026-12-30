import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import {
  CAlert,
  CAvatar,
  CBadge,
  CButton,
  CCol,
  CContainer,
  CDropdown,
  CDropdownDivider,
  CDropdownHeader,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
  CForm,
  CFormInput,
  CFormTextarea,
  CHeader,
  CHeaderNav,
  CHeaderToggler,
  CListGroup,
  CListGroupItem,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CRow,
  CSearchButton,
  CSpinner,
  useColorModes,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilBell,
  cilCart,
  cilCheckCircle,
  cilContrast,
  cilEnvelopeOpen,
  cilMenu,
  cilMoon,
  cilNewspaper,
  cilSend,
  cilSun,
} from '@coreui/icons'

import defaultAvatar from '../assets/images/eduwisata.png'
import { AppBreadcrumb } from './index'
import { AppHeaderDropdown } from './header/index'
import { useAuth } from '../context/AuthContext'
import { useCms } from '../context/CmsContext'
import { useConfirm } from '../context/ConfirmDialogContext'
import { useUnsavedChanges } from '../context/UnsavedChangesContext'
import { messageApi } from '../services/cmsApi'
import { formatApiErrorMessage } from '../services/apiClient'
import { formatDateTime } from '../utils/cmsHelpers'

const RECENT_SEARCH_KEY = 'eduwisata_recent_searches'

const ACTION_BADGE = {
  CREATE: { color: 'success', label: 'Tambah' },
  UPDATE: { color: 'info', label: 'Ubah' },
  DELETE: { color: 'danger', label: 'Hapus' },
}

const getStoredSearches = () => {
  try {
    const raw = localStorage.getItem(RECENT_SEARCH_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const AppHeader = () => {
  const headerRef = useRef()
  const navigate = useNavigate()
  const { colorMode, setColorMode } = useColorModes('coreui-free-react-admin-template-theme')

  const { user: currentUser } = useAuth()
  const confirm = useConfirm()
  const {
    products,
    articles,
    users,
    notifications,
    unreadNotifications,
    inboxMessages,
    unreadMessages,
    markNotificationRead,
    markAllNotificationsRead,
    refreshMessages,
    refreshNotifications,
  } = useCms()

  // Search state
  const [searchVisible, setSearchVisible] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [recentSearches, setRecentSearches] = useState(() => getStoredSearches())

  // Messaging modal state
  const [mailModalVisible, setMailModalVisible] = useState(false)
  const [selectedPeerId, setSelectedPeerId] = useState('')
  const [conversationItems, setConversationItems] = useState([])
  const [loadingConversation, setLoadingConversation] = useState(false)
  const [msgSubject, setMsgSubject] = useState('')
  const [msgBody, setMsgBody] = useState('')
  const [sendingMsg, setSendingMsg] = useState(false)
  const [mailError, setMailError] = useState('')

  const isMailDraftDirty = mailModalVisible && Boolean(msgSubject.trim() || msgBody.trim())
  useUnsavedChanges(
    isMailDraftDirty,
    'Anda masih memiliki pesan yang belum dikirim. Meninggalkan atau memuat ulang halaman akan menghapus isi pesan tersebut. Apakah Anda yakin?',
  )

  const handleCloseMailModal = async () => {
    if (sendingMsg) return
    if (isMailDraftDirty) {
      const confirmed = await confirm({
        title: 'Tutup Kotak Pesan?',
        message:
          'Isi pesan yang sedang Anda tulis belum dikirim. Apakah Anda yakin ingin menutup kotak pesan?',
        confirmText: 'Ya, Tutup & Buang',
        cancelText: 'Kembali Menulis',
        confirmColor: 'warning',
      })
      if (!confirmed) return
      setMsgSubject('')
      setMsgBody('')
    }
    setMailModalVisible(false)
  }

  const dispatch = useDispatch()
  const sidebarShow = useSelector((state) => state.sidebarShow)

  useEffect(() => {
    const handleScroll = () => {
      headerRef.current &&
        headerRef.current.classList.toggle('shadow-sm', document.documentElement.scrollTop > 0)
    }

    document.addEventListener('scroll', handleScroll)
    return () => document.removeEventListener('scroll', handleScroll)
  }, [])

  const otherUsers = useMemo(
    () => users.filter((u) => u.id !== currentUser?.id && u.isActive),
    [users, currentUser],
  )

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) {
      return {
        articles: articles.slice(0, 4),
        products: products.slice(0, 4),
        isQuery: false,
      }
    }

    const matchedArticles = articles
      .filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          (a.excerpt || '').toLowerCase().includes(q) ||
          (a.topic || '').toLowerCase().includes(q) ||
          (a.authorName || '').toLowerCase().includes(q) ||
          (a.tags || []).some((t) => t.toLowerCase().includes(q)),
      )
      .slice(0, 6)

    const matchedProducts = products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.shortDescription || '').toLowerCase().includes(q) ||
          (p.category?.name || '').toLowerCase().includes(q) ||
          (p.slug || '').toLowerCase().includes(q),
      )
      .slice(0, 6)

    return {
      articles: matchedArticles,
      products: matchedProducts,
      isQuery: true,
    }
  }, [searchQuery, articles, products])

  const saveRecentSearch = (item) => {
    const next = [item, ...recentSearches.filter((r) => r.path !== item.path)].slice(0, 5)
    setRecentSearches(next)
    try {
      localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(next))
    } catch {
      // Ignore storage error
    }
  }

  const handleSelectSearchResult = (item) => {
    saveRecentSearch(item)
    setSearchVisible(false)
    setSearchQuery('')
    navigate(item.path)
  }

  const handleSearchKeyDown = (e) => {
    if (e.key !== 'Enter') return
    e.preventDefault()
    if (searchResults.articles.length > 0) {
      const art = searchResults.articles[0]
      handleSelectSearchResult({
        type: 'ARTICLE',
        title: art.title,
        path: `/artikel/edit/${art.id}`,
      })
    } else if (searchResults.products.length > 0) {
      const prod = searchResults.products[0]
      handleSelectSearchResult({
        type: 'PRODUCT',
        title: prod.name,
        path: `/produk/edit/${prod.id}`,
      })
    }
  }

  const handleNotificationClick = async (notif) => {
    if (!notif.isRead) {
      await markNotificationRead(notif.id).catch(() => {})
    }
    const isAdmin = currentUser?.role === 'ADMIN'
    if (notif.entityType === 'ARTICLE') {
      navigate('/artikel')
    } else if (notif.entityType === 'PRODUCT') {
      navigate('/produk')
    } else if (notif.entityType === 'CATEGORY') {
      navigate('/kategori')
    } else if (notif.entityType === 'TESTIMONIAL') {
      navigate(isAdmin ? '/testimoni' : '/dashboard')
    } else if (notif.entityType === 'PARTNER') {
      navigate(isAdmin ? '/mitra' : '/dashboard')
    } else if (notif.entityType === 'INSTAGRAM') {
      navigate(isAdmin ? '/instagram' : '/dashboard')
    } else if (notif.entityType === 'FOOTER_SOCIAL') {
      navigate(isAdmin ? '/footer' : '/dashboard')
    } else if (notif.entityType === 'APPEARANCE') {
      navigate('/carousel')
    } else if (notif.entityType === 'PAGE_TEXT') {
      navigate('/teks-halaman')
    }
  }

  const loadConversation = async (peerId) => {
    if (!peerId) return
    setSelectedPeerId(peerId)
    setLoadingConversation(true)
    setMailError('')
    try {
      const conv = await messageApi.conversation(peerId)
      setConversationItems(conv?.items || [])
      await refreshMessages()
    } catch (err) {
      setMailError(formatApiErrorMessage(err, 'Gagal memuat percakapan.'))
    } finally {
      setLoadingConversation(false)
    }
  }

  const openMailModal = (peerId = '') => {
    setMailModalVisible(true)
    setMailError('')
    const targetPeer = peerId || selectedPeerId || otherUsers[0]?.id || ''
    if (targetPeer) {
      loadConversation(targetPeer)
    }
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!selectedPeerId) {
      setMailError('Pilih pengguna penerima terlebih dahulu.')
      return
    }
    if (!msgBody.trim()) {
      setMailError('Isi pesan tidak boleh kosong.')
      return
    }
    setSendingMsg(true)
    setMailError('')
    try {
      const sent = await messageApi.send({
        recipientId: selectedPeerId,
        subject: msgSubject.trim() || null,
        body: msgBody.trim(),
      })
      setConversationItems((prev) => [...prev, sent])
      setMsgSubject('')
      setMsgBody('')
      await refreshMessages()
    } catch (err) {
      setMailError(formatApiErrorMessage(err, 'Gagal mengirim pesan.'))
    } finally {
      setSendingMsg(false)
    }
  }

  const selectedPeer = otherUsers.find((u) => u.id === selectedPeerId)

  return (
    <>
      <CHeader position="sticky" className="mb-4 p-0" ref={headerRef}>
        <CContainer className="border-bottom px-4" fluid>
          <CHeaderToggler
            onClick={() => dispatch({ type: 'set', sidebarShow: !sidebarShow })}
            style={{ marginInlineStart: '-14px' }}
          >
            <CIcon icon={cilMenu} size="lg" />
          </CHeaderToggler>

          <CSearchButton
            onTrigger={() => setSearchVisible(true)}
            aria-label="Cari produk atau artikel"
            aria-controls="app-header-search-modal"
          />

          <CModal
            id="app-header-search-modal"
            size="lg"
            visible={searchVisible}
            onClose={() => setSearchVisible(false)}
            aria-labelledby="app-header-search-modal-title"
          >
            <CModalHeader>
              <CModalTitle id="app-header-search-modal-title" className="w-100">
                <CFormInput
                  type="search"
                  autoFocus
                  placeholder="Cari judul artikel atau nama produk..."
                  aria-label="Cari produk atau artikel"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                />
              </CModalTitle>
            </CModalHeader>
            <CModalBody>
              {!searchResults.isQuery && recentSearches.length > 0 && (
                <div className="mb-3">
                  <p className="text-body-secondary small mb-2 fw-semibold">Pencarian Terakhir</p>
                  <CListGroup flush>
                    {recentSearches.map((item) => (
                      <CListGroupItem
                        key={item.path}
                        as="button"
                        type="button"
                        action
                        className="d-flex justify-content-between align-items-center"
                        onClick={() => handleSelectSearchResult(item)}
                      >
                        <span>{item.title}</span>
                        <CBadge
                          color={item.type === 'ARTICLE' ? 'info' : 'primary'}
                          shape="rounded-pill"
                        >
                          {item.type === 'ARTICLE' ? 'Artikel' : 'Produk'}
                        </CBadge>
                      </CListGroupItem>
                    ))}
                  </CListGroup>
                </div>
              )}

              <p className="text-body-secondary small mb-2 fw-semibold">
                <CIcon icon={cilNewspaper} className="me-1" />
                {searchResults.isQuery ? 'Artikel Ditemukan' : 'Artikel Terbaru'}
              </p>
              {searchResults.articles.length === 0 ? (
                <div className="small text-body-secondary mb-3">Tidak ada artikel yang cocok.</div>
              ) : (
                <CListGroup flush className="mb-3">
                  {searchResults.articles.map((art) => (
                    <CListGroupItem
                      key={art.id}
                      as="button"
                      type="button"
                      action
                      className="d-flex justify-content-between align-items-center"
                      onClick={() =>
                        handleSelectSearchResult({
                          type: 'ARTICLE',
                          title: art.title,
                          path: `/artikel/edit/${art.id}`,
                        })
                      }
                    >
                      <div className="text-start">
                        <div className="fw-medium">{art.title}</div>
                        <div className="small text-body-secondary">
                          {art.topic} &middot; {art.authorName}
                        </div>
                      </div>
                      <CBadge
                        color={art.status === 'PUBLISHED' ? 'success' : 'warning'}
                        shape="rounded-pill"
                      >
                        {art.status === 'PUBLISHED' ? 'Published' : 'Draft'}
                      </CBadge>
                    </CListGroupItem>
                  ))}
                </CListGroup>
              )}

              <p className="text-body-secondary small mb-2 fw-semibold">
                <CIcon icon={cilCart} className="me-1" />
                {searchResults.isQuery ? 'Produk Ditemukan' : 'Produk Terbaru'}
              </p>
              {searchResults.products.length === 0 ? (
                <div className="small text-body-secondary">Tidak ada produk yang cocok.</div>
              ) : (
                <CListGroup flush>
                  {searchResults.products.map((prod) => (
                    <CListGroupItem
                      key={prod.id}
                      as="button"
                      type="button"
                      action
                      className="d-flex justify-content-between align-items-center"
                      onClick={() =>
                        handleSelectSearchResult({
                          type: 'PRODUCT',
                          title: prod.name,
                          path: `/produk/edit/${prod.id}`,
                        })
                      }
                    >
                      <div className="text-start">
                        <div className="fw-medium">{prod.name}</div>
                        <div className="small text-body-secondary">
                          {prod.category?.name || 'Tanpa Kategori'}
                        </div>
                      </div>
                      <CBadge
                        color={prod.status === 'ACTIVE' ? 'success' : 'secondary'}
                        shape="rounded-pill"
                      >
                        {prod.status === 'ACTIVE' ? 'Aktif' : 'Draft'}
                      </CBadge>
                    </CListGroupItem>
                  ))}
                </CListGroup>
              )}
            </CModalBody>
          </CModal>

          <CHeaderNav className="ms-auto">
            {/* Notifikasi Aktivitas (Bell) */}
            <CDropdown
              variant="nav-item"
              placement="bottom-end"
              onShow={() => refreshNotifications()}
            >
              <CDropdownToggle caret={false} aria-label="Notifikasi aktivitas">
                <div className="position-relative d-inline-block">
                  <CIcon icon={cilBell} size="lg" />
                  {unreadNotifications > 0 && (
                    <CBadge
                      color="danger"
                      position="top-end"
                      shape="rounded-pill"
                      className="ms-1"
                      style={{ fontSize: '0.65rem' }}
                    >
                      {unreadNotifications > 99 ? '99+' : unreadNotifications}
                    </CBadge>
                  )}
                </div>
              </CDropdownToggle>
              <CDropdownMenu className="pt-0" style={{ minWidth: '340px', maxWidth: '380px' }}>
                <CDropdownHeader className="bg-body-secondary d-flex justify-content-between align-items-center py-2">
                  <span className="fw-semibold">Notifikasi Aktivitas</span>
                  {unreadNotifications > 0 && (
                    <CButton
                      color="link"
                      size="sm"
                      className="p-0 text-decoration-none"
                      onClick={() => markAllNotificationsRead()}
                    >
                      Tandai semua dibaca
                    </CButton>
                  )}
                </CDropdownHeader>
                <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
                  {notifications.length === 0 ? (
                    <div className="text-center text-body-secondary small py-4 px-3">
                      Belum ada aktivitas perubahan konten.
                    </div>
                  ) : (
                    notifications.slice(0, 10).map((notif) => {
                      const badge = ACTION_BADGE[notif.action] || {
                        color: 'secondary',
                        label: notif.action,
                      }
                      return (
                        <CDropdownItem
                          key={notif.id}
                          as="button"
                          type="button"
                          className={`text-wrap border-bottom py-2 ${
                            notif.isRead ? '' : 'bg-body-tertiary'
                          }`}
                          onClick={() => handleNotificationClick(notif)}
                        >
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <CBadge color={badge.color} shape="rounded-pill">
                              {badge.label}
                            </CBadge>
                            <span className="small text-body-secondary">
                              {formatDateTime(notif.createdAt)}
                            </span>
                          </div>
                          <div className={`small ${notif.isRead ? '' : 'fw-semibold'}`}>
                            {notif.message}
                          </div>
                        </CDropdownItem>
                      )
                    })
                  )}
                </div>
              </CDropdownMenu>
            </CDropdown>

            {/* Pesan Antar Pengguna (Mail) */}
            <CDropdown variant="nav-item" placement="bottom-end" onShow={() => refreshMessages()}>
              <CDropdownToggle caret={false} aria-label="Pesan antar pengguna">
                <div className="position-relative d-inline-block">
                  <CIcon icon={cilEnvelopeOpen} size="lg" />
                  {unreadMessages > 0 && (
                    <CBadge
                      color="info"
                      position="top-end"
                      shape="rounded-pill"
                      className="ms-1"
                      style={{ fontSize: '0.65rem' }}
                    >
                      {unreadMessages > 99 ? '99+' : unreadMessages}
                    </CBadge>
                  )}
                </div>
              </CDropdownToggle>
              <CDropdownMenu className="pt-0" style={{ minWidth: '330px', maxWidth: '370px' }}>
                <CDropdownHeader className="bg-body-secondary d-flex justify-content-between align-items-center py-2">
                  <span className="fw-semibold">Pesan Masuk</span>
                  <CBadge color="info" shape="rounded-pill">
                    {unreadMessages} belum dibaca
                  </CBadge>
                </CDropdownHeader>
                <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
                  {inboxMessages.length === 0 ? (
                    <div className="text-center text-body-secondary small py-4 px-3">
                      Belum ada pesan masuk.
                    </div>
                  ) : (
                    inboxMessages.slice(0, 6).map((msg) => (
                      <CDropdownItem
                        key={msg.id}
                        as="button"
                        type="button"
                        className={`text-wrap border-bottom py-2 ${
                          msg.isRead ? '' : 'bg-body-tertiary'
                        }`}
                        onClick={() => openMailModal(msg.senderId)}
                      >
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <span className={`small ${msg.isRead ? 'fw-medium' : 'fw-bold'}`}>
                            {msg.sender?.name || 'Pengguna'}
                          </span>
                          <span className="small text-body-secondary">
                            {formatDateTime(msg.createdAt)}
                          </span>
                        </div>
                        {msg.subject && (
                          <div className="small fw-semibold text-truncate">{msg.subject}</div>
                        )}
                        <div className="small text-body-secondary text-truncate">{msg.body}</div>
                      </CDropdownItem>
                    ))
                  )}
                </div>
                <CDropdownDivider className="my-0" />
                <div className="p-2 text-center">
                  <CButton
                    color="primary"
                    size="sm"
                    className="w-100"
                    onClick={() => openMailModal()}
                  >
                    <CIcon icon={cilSend} className="me-1" />
                    Buka Kotak Pesan / Kirim Pesan
                  </CButton>
                </div>
              </CDropdownMenu>
            </CDropdown>
          </CHeaderNav>

          <CHeaderNav>
            <li className="nav-item py-1">
              <div className="vr h-100 mx-2 text-body text-opacity-75"></div>
            </li>
            <CDropdown variant="nav-item" placement="bottom-end">
              <CDropdownToggle caret={false}>
                {colorMode === 'dark' ? (
                  <CIcon icon={cilMoon} size="lg" />
                ) : colorMode === 'auto' ? (
                  <CIcon icon={cilContrast} size="lg" />
                ) : (
                  <CIcon icon={cilSun} size="lg" />
                )}
              </CDropdownToggle>
              <CDropdownMenu>
                <CDropdownItem
                  active={colorMode === 'light'}
                  className="d-flex align-items-center"
                  as="button"
                  type="button"
                  onClick={() => setColorMode('light')}
                >
                  <CIcon className="me-2" icon={cilSun} size="lg" /> Light
                </CDropdownItem>
                <CDropdownItem
                  active={colorMode === 'dark'}
                  className="d-flex align-items-center"
                  as="button"
                  type="button"
                  onClick={() => setColorMode('dark')}
                >
                  <CIcon className="me-2" icon={cilMoon} size="lg" /> Dark
                </CDropdownItem>
                <CDropdownItem
                  active={colorMode === 'auto'}
                  className="d-flex align-items-center"
                  as="button"
                  type="button"
                  onClick={() => setColorMode('auto')}
                >
                  <CIcon className="me-2" icon={cilContrast} size="lg" /> Auto
                </CDropdownItem>
              </CDropdownMenu>
            </CDropdown>
            <li className="nav-item py-1">
              <div className="vr h-100 mx-2 text-body text-opacity-75"></div>
            </li>
            <AppHeaderDropdown />
          </CHeaderNav>
        </CContainer>
        <CContainer className="px-4" fluid>
          <AppBreadcrumb />
        </CContainer>
      </CHeader>

      {/* Modal Pesan Antar Pengguna */}
      <CModal
        size="xl"
        visible={mailModalVisible}
        onClose={handleCloseMailModal}
        aria-labelledby="mail-modal-title"
      >
        <CModalHeader>
          <CModalTitle id="mail-modal-title">Pesan Antar Pengguna</CModalTitle>
        </CModalHeader>
        <CModalBody>
          {mailError && (
            <CAlert color="danger" dismissible onClose={() => setMailError('')}>
              {mailError}
            </CAlert>
          )}
          <CRow className="g-3">
            <CCol md={4}>
              <div className="fw-semibold small text-uppercase text-body-secondary mb-2">
                Pilih Pengguna
              </div>
              {otherUsers.length === 0 ? (
                <div className="small text-body-secondary border rounded p-3">
                  Belum ada pengguna lain yang terdaftar.
                </div>
              ) : (
                <CListGroup style={{ maxHeight: '380px', overflowY: 'auto' }}>
                  {otherUsers.map((u) => (
                    <CListGroupItem
                      key={u.id}
                      as="button"
                      type="button"
                      action
                      active={selectedPeerId === u.id}
                      className="d-flex align-items-center gap-2"
                      onClick={() => loadConversation(u.id)}
                    >
                      <CAvatar size="sm">
                        <img
                          src={u.avatar || defaultAvatar}
                          alt={u.name}
                          className="avatar-img"
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => {
                            e.currentTarget.src = defaultAvatar
                          }}
                        />
                      </CAvatar>
                      <div className="text-start flex-grow-1 overflow-hidden">
                        <div className="fw-semibold text-truncate">{u.name}</div>
                        <div className="small opacity-75 text-truncate">{u.role}</div>
                      </div>
                      {u.isCurrentlyOnline && (
                        <CIcon
                          icon={cilCheckCircle}
                          className="text-success"
                          title="Sedang Aktif"
                        />
                      )}
                    </CListGroupItem>
                  ))}
                </CListGroup>
              )}
            </CCol>

            <CCol md={8}>
              {!selectedPeer ? (
                <div className="border rounded p-5 text-center text-body-secondary">
                  Pilih pengguna di sebelah kiri untuk melihat percakapan atau mengirim pesan.
                </div>
              ) : (
                <div className="d-flex flex-column h-100">
                  <div className="border rounded p-2 px-3 mb-2 bg-body-tertiary d-flex align-items-center gap-2">
                    <CAvatar size="sm">
                      <img
                        src={selectedPeer.avatar || defaultAvatar}
                        alt={selectedPeer.name}
                        className="avatar-img"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={(e) => {
                          e.currentTarget.src = defaultAvatar
                        }}
                      />
                    </CAvatar>
                    <div>
                      <div className="fw-semibold">{selectedPeer.name}</div>
                      <div className="small text-body-secondary">{selectedPeer.email}</div>
                    </div>
                    <CBadge
                      color={selectedPeer.isCurrentlyOnline ? 'success' : 'secondary'}
                      className="ms-auto"
                    >
                      {selectedPeer.isCurrentlyOnline ? 'Online' : 'Offline'}
                    </CBadge>
                  </div>

                  <div
                    className="border rounded p-3 mb-3 flex-grow-1"
                    style={{ height: '240px', overflowY: 'auto' }}
                  >
                    {loadingConversation ? (
                      <div className="text-center py-5">
                        <CSpinner size="sm" color="primary" />
                      </div>
                    ) : conversationItems.length === 0 ? (
                      <div className="text-center text-body-secondary small py-5">
                        Belum ada riwayat pesan dengan {selectedPeer.name}. Mulai kirim pesan di
                        bawah!
                      </div>
                    ) : (
                      conversationItems.map((m) => {
                        const isMine = m.senderId === currentUser?.id
                        return (
                          <div
                            key={m.id}
                            className={`d-flex flex-column mb-2 ${
                              isMine ? 'align-items-end' : 'align-items-start'
                            }`}
                          >
                            <div
                              className={`p-2 px-3 rounded ${
                                isMine ? 'bg-primary text-white' : 'bg-body-secondary'
                              }`}
                              style={{ maxWidth: '80%' }}
                            >
                              {m.subject && <div className="fw-bold small mb-1">{m.subject}</div>}
                              <div className="small" style={{ whiteSpace: 'pre-wrap' }}>
                                {m.body}
                              </div>
                            </div>
                            <div
                              className="small text-body-secondary mt-1"
                              style={{ fontSize: '0.72rem' }}
                            >
                              {isMine ? 'Anda' : m.sender?.name} &middot;{' '}
                              {formatDateTime(m.createdAt)}
                            </div>
                          </div>
                        )
                      })
                    )}
                  </div>

                  <CForm onSubmit={handleSendMessage}>
                    <div className="mb-2">
                      <CFormInput
                        size="sm"
                        maxLength={200}
                        placeholder="Subjek pesan (opsional)..."
                        value={msgSubject}
                        onChange={(e) => setMsgSubject(e.target.value)}
                      />
                    </div>
                    <div className="d-flex gap-2">
                      <CFormTextarea
                        rows={2}
                        maxLength={5000}
                        placeholder={`Tulis pesan untuk ${selectedPeer.name}...`}
                        value={msgBody}
                        onChange={(e) => setMsgBody(e.target.value)}
                        required
                      />
                      <CButton color="primary" type="submit" disabled={sendingMsg}>
                        {sendingMsg ? <CSpinner size="sm" /> : <CIcon icon={cilSend} />}
                      </CButton>
                    </div>
                  </CForm>
                </div>
              )}
            </CCol>
          </CRow>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" variant="ghost" onClick={() => setMailModalVisible(false)}>
            Tutup
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default AppHeader
