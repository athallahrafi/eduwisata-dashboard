import React, { useEffect, useMemo, useState } from 'react'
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
  CInputGroup,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CRow,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilCamera,
  cilCheckCircle,
  cilExternalLink,
  cilReload,
  cilSave,
  cilTrash,
  cilWarning,
} from '@coreui/icons'
import { useLocation } from 'react-router-dom'
import { useCms } from '../../context/CmsContext'
import { formatApiErrorMessage, resolveApiAssetUrl } from '../../services/apiClient'
import { formatDate, formatDateTime } from '../../utils/cmsHelpers'

const InstagramManager = () => {
  const location = useLocation()
  const {
    instagramStatus,
    loading,
    error: cmsError,
    refreshAll,
    refreshInstagramFeed,
    getInstagramOAuthUrl,
    updateInstagramSettings,
    saveInstagramToken,
    disconnectInstagram,
  } = useCms()

  const [settingsDraft, setSettingsDraft] = useState(null)
  const [savingSettings, setSavingSettings] = useState(false)
  const [togglingVisible, setTogglingVisible] = useState(false)
  const [tokenInput, setTokenInput] = useState('')
  const [igBusinessAccountId, setIgBusinessAccountId] = useState('')
  const [expiresInDays, setExpiresInDays] = useState('60')
  const [neverExpires, setNeverExpires] = useState(false)
  const [showToken, setShowToken] = useState(false)
  const [savingToken, setSavingToken] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [connecting, setConnecting] = useState(false)
  const [disconnectModal, setDisconnectModal] = useState(false)
  const [disconnecting, setDisconnecting] = useState(false)
  const [feedback, setFeedback] = useState(() => {
    const params = new URLSearchParams(location.search)
    if (params.get('connected') === '1') {
      return {
        color: 'success',
        text: 'Akun Instagram berhasil dihubungkan lewat OAuth dan 5 postingan terbaru telah disinkronkan.',
      }
    }
    return null
  })

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    if (params.get('connected') === '1') {
      refreshAll()
    }
  }, [location.search, refreshAll])

  const savedSettings = instagramStatus?.settings
  const settingsForm = useMemo(
    () => ({
      visible: settingsDraft?.visible ?? savedSettings?.visible ?? true,
      username: settingsDraft?.username ?? savedSettings?.username ?? 'naraksaberdampak.uad2026',
      displayName:
        settingsDraft?.displayName ?? savedSettings?.displayName ?? 'Naraksa Berdampak UAD 2026',
      profileUrl:
        settingsDraft?.profileUrl ??
        savedSettings?.profileUrl ??
        'https://www.instagram.com/naraksaberdampak.uad2026/',
      useCustomProfileLabels:
        settingsDraft?.useCustomProfileLabels ?? savedSettings?.useCustomProfileLabels ?? false,
    }),
    [settingsDraft, savedSettings],
  )

  const updateField = (updater) => {
    setSettingsDraft((prev) => {
      const base = prev || {
        visible: savedSettings?.visible ?? true,
        username: savedSettings?.username || 'naraksaberdampak.uad2026',
        displayName: savedSettings?.displayName || 'Naraksa Berdampak UAD 2026',
        profileUrl:
          savedSettings?.profileUrl || 'https://www.instagram.com/naraksaberdampak.uad2026/',
        useCustomProfileLabels: Boolean(savedSettings?.useCustomProfileLabels),
      }
      return typeof updater === 'function' ? updater(base) : { ...base, ...updater }
    })
  }

  const handleToggleVisible = async (nextVisible) => {
    setTogglingVisible(true)
    setFeedback(null)
    try {
      await updateInstagramSettings({ visible: nextVisible })
      setSettingsDraft((prev) => (prev ? { ...prev, visible: nextVisible } : null))
      setFeedback({
        color: nextVisible ? 'success' : 'info',
        text: nextVisible
          ? 'Section Instagram sekarang ditampilkan di halaman Tentang eduwisata-page.'
          : 'Section Instagram sekarang disembunyikan dari halaman Tentang eduwisata-page.',
      })
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal mengubah visibilitas section Instagram.'),
      })
    } finally {
      setTogglingVisible(false)
    }
  }

  const handleSaveSettings = async (e) => {
    e.preventDefault()
    const cleanUsername = settingsForm.username.trim().replace(/^@+/, '')
    const cleanDisplayName = settingsForm.displayName.trim()

    if (!cleanUsername || !/^[a-zA-Z0-9._]+$/.test(cleanUsername)) {
      setFeedback({
        color: 'danger',
        text: 'Username Instagram wajib valid (huruf, angka, titik, atau underscore).',
      })
      return
    }
    if (!cleanDisplayName) {
      setFeedback({ color: 'danger', text: 'Nama tampilan wajib diisi.' })
      return
    }

    setSavingSettings(true)
    try {
      await updateInstagramSettings({
        visible: Boolean(settingsForm.visible),
        username: cleanUsername,
        displayName: cleanDisplayName,
        profileUrl:
          settingsForm.profileUrl.trim() ||
          `https://www.instagram.com/${encodeURIComponent(cleanUsername)}/`,
        useCustomProfileLabels: Boolean(settingsForm.useCustomProfileLabels),
      })
      setSettingsDraft(null)
      setFeedback({
        color: 'success',
        text: `Pengaturan profil Instagram (@${cleanUsername}) berhasil disimpan.`,
      })
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal menyimpan pengaturan Instagram.'),
      })
    } finally {
      setSavingSettings(false)
    }
  }

  const handleConnectOAuth = async () => {
    setConnecting(true)
    setFeedback(null)
    try {
      const res = await getInstagramOAuthUrl()
      if (res?.url) {
        window.location.href = res.url
      }
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(
          err,
          'OAuth belum siap. Pastikan IG_APP_ID, IG_APP_SECRET, dan IG_REDIRECT_URI sudah diisi di environment backend.',
        ),
      })
    } finally {
      setConnecting(false)
    }
  }

  const handleForceSync = async () => {
    setSyncing(true)
    setFeedback(null)
    try {
      const res = await refreshInstagramFeed()
      setFeedback({
        color: 'success',
        text:
          res?.source === 'instagram'
            ? 'Feed Instagram berhasil disinkronkan langsung dari Graph API (maks 5 postingan terbaru).'
            : 'Saat ini backend masih memakai data contoh karena token Instagram API belum terhubung.',
      })
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal menyinkronkan feed dari Instagram API.'),
      })
    } finally {
      setSyncing(false)
    }
  }

  const handleSaveToken = async (e) => {
    e.preventDefault()
    const cleanToken = tokenInput.trim()
    if (cleanToken.length < 20) {
      setFeedback({
        color: 'danger',
        text: 'IG_ACCESS_TOKEN minimal 20 karakter (tempel token dari App Dashboard Meta).',
      })
      return
    }
    if (/\s/.test(cleanToken)) {
      setFeedback({
        color: 'danger',
        text: 'IG_ACCESS_TOKEN tidak boleh mengandung spasi atau baris baru.',
      })
      return
    }

    const cleanIgId = igBusinessAccountId.trim()
    if (cleanIgId && !/^\d{5,30}$/.test(cleanIgId)) {
      setFeedback({
        color: 'danger',
        text: 'IG Business Account ID harus berupa angka 5–30 digit (atau kosongkan untuk deteksi otomatis).',
      })
      return
    }

    setSavingToken(true)
    setFeedback(null)
    try {
      const payload = { accessToken: cleanToken, neverExpires: Boolean(neverExpires) }
      if (!neverExpires) {
        payload.expiresInDays = Math.min(365, Math.max(1, Number(expiresInDays) || 60))
      }
      if (cleanIgId) {
        payload.igBusinessAccountId = cleanIgId
      }
      const res = await saveInstagramToken(payload)
      setTokenInput('')
      setIgBusinessAccountId('')
      setNeverExpires(false)
      setFeedback({
        color: res?.lastRefreshError ? 'warning' : 'success',
        text: res?.lastRefreshError
          ? `IG_ACCESS_TOKEN tersimpan, namun sinkronisasi ke Graph API belum berhasil: ${res.lastRefreshError}`
          : 'IG_ACCESS_TOKEN berhasil disimpan di backend dan 5 postingan Instagram telah disinkronkan.',
      })
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal menyimpan IG_ACCESS_TOKEN.'),
      })
    } finally {
      setSavingToken(false)
    }
  }

  const handleConfirmDisconnect = async () => {
    setDisconnecting(true)
    try {
      await disconnectInstagram()
      setDisconnectModal(false)
      setFeedback({
        color: 'info',
        text: 'Koneksi token OAuth Instagram telah diputuskan. Tampilan beralih ke mode contoh.',
      })
    } catch (err) {
      setFeedback({
        color: 'danger',
        text: formatApiErrorMessage(err, 'Gagal memutuskan koneksi Instagram.'),
      })
    } finally {
      setDisconnecting(false)
    }
  }

  const previewPosts = instagramStatus?.preview?.posts || []
  const previewProfile = instagramStatus?.preview?.profile
  const isConnected = Boolean(instagramStatus?.instagramConnected)
  const isLiveSynced =
    instagramStatus?.connectionState === 'live' ||
    Boolean(
      instagramStatus?.liveSyncReady ||
      (isConnected &&
        !instagramStatus?.lastRefreshError &&
        instagramStatus?.preview?.source === 'instagram'),
    )
  const hasSyncError =
    instagramStatus?.connectionState === 'error' ||
    Boolean(isConnected && instagramStatus?.lastRefreshError)
  const isExpired =
    instagramStatus?.connectionState === 'expired' || Boolean(instagramStatus?.tokenExpired)
  const oauthReady = Boolean(instagramStatus?.oauthConfigured)
  const tokenApiLabel =
    instagramStatus?.tokenApiType === 'facebook_graph'
      ? 'Graph API (EAA...)'
      : instagramStatus?.tokenApiType === 'instagram_login'
        ? 'Instagram Login (IGAA...)'
        : ''
  const tokenSourceLabel =
    instagramStatus?.tokenSource === 'manual'
      ? 'Dashboard'
      : instagramStatus?.tokenSource === 'unified_oauth'
        ? 'OAuth Unified'
        : instagramStatus?.tokenSource === 'oauth'
          ? 'OAuth'
          : 'Env'
  const oauthReadyLabel =
    instagramStatus?.oauthMode === 'unified'
      ? 'OAuth Siap (Unified Login)'
      : 'OAuth Siap (Instagram Login)'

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

      {/* Kontrol Tampil / Sembunyikan Section Instagram di eduwisata-page */}
      <CCard className="mb-4">
        <CCardBody className="d-flex flex-wrap justify-content-between align-items-center gap-3 py-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <strong>Tampilan Section Instagram (Halaman Tentang)</strong>
              <CBadge color={settingsForm.visible ? 'success' : 'secondary'}>
                {settingsForm.visible ? 'Ditampilkan' : 'Disembunyikan'}
              </CBadge>
            </div>
            <div className="small text-body-secondary">
              Aktifkan atau nonaktifkan untuk menampilkan maupun menyembunyikan galeri Instagram di{' '}
              <code>eduwisata-page</code> (<code>/tentang</code>).
            </div>
          </div>
          <CFormSwitch
            id="ig-section-visibility-switch"
            label={
              <strong>
                {togglingVisible
                  ? 'Menyimpan...'
                  : settingsForm.visible
                    ? 'Tampilkan di Website'
                    : 'Sembunyikan dari Website'}
              </strong>
            }
            checked={Boolean(settingsForm.visible)}
            disabled={togglingVisible || loading}
            onChange={(e) => handleToggleVisible(e.target.checked)}
          />
        </CCardBody>
      </CCard>

      {/* Ringkasan Status Instagram API & OAuth */}
      <CRow className="g-3 mb-4">
        <CCol md={4}>
          <CCard className="h-100">
            <CCardBody>
              <div className="text-body-secondary small fw-semibold text-uppercase">
                Status Koneksi API
              </div>
              <div className="d-flex align-items-center flex-wrap gap-2 mt-2">
                <CBadge
                  color={
                    isLiveSynced ? 'success' : hasSyncError || isExpired ? 'danger' : 'warning'
                  }
                  textColor={isLiveSynced || hasSyncError || isExpired ? 'white' : 'dark'}
                >
                  <CIcon icon={isLiveSynced ? cilCheckCircle : cilWarning} className="me-1" />
                  {isLiveSynced
                    ? 'Terhubung (Live API)'
                    : hasSyncError
                      ? 'Token Tersimpan (Gagal Sinkron)'
                      : isExpired
                        ? 'Token Kedaluwarsa'
                        : 'Mode Contoh'}
                </CBadge>
                {instagramStatus?.tokenSource && (
                  <CBadge color="light" textColor="dark" className="border">
                    Sumber: {tokenSourceLabel}
                  </CBadge>
                )}
                {tokenApiLabel && (
                  <CBadge color="info" variant="outline">
                    {tokenApiLabel}
                  </CBadge>
                )}
              </div>
              <div className="small text-body-secondary mt-2">
                {instagramStatus?.tokenNeverExpires
                  ? 'Token permanen (Unified Login / System User, tanpa kedaluwarsa).'
                  : instagramStatus?.tokenExpiresAt
                    ? `Token berlaku s/d: ${formatDateTime(instagramStatus.tokenExpiresAt)}`
                    : 'Hubungkan akun Business/Creator lewat OAuth atau IG_ACCESS_TOKEN.'}
              </div>
              {instagramStatus?.igBusinessAccountId && (
                <div className="small text-body-secondary mt-1">
                  IG Account ID: <code>{instagramStatus.igBusinessAccountId}</code>
                </div>
              )}
            </CCardBody>
          </CCard>
        </CCol>

        <CCol md={4}>
          <CCard className="h-100">
            <CCardBody>
              <div className="text-body-secondary small fw-semibold text-uppercase">
                Kredensial Meta OAuth
              </div>
              <div className="mt-2">
                <CBadge color={oauthReady ? 'info' : 'secondary'}>
                  {oauthReady ? oauthReadyLabel : 'Belum Dikonfigurasi'}
                </CBadge>
              </div>
              <div className="small text-body-secondary mt-2">
                Cache API otomatis setiap{' '}
                <strong>{instagramStatus?.cacheTtlMinutes || 60} menit</strong> (maks 5 postingan).
              </div>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol md={4}>
          <CCard className="h-100">
            <CCardBody className="d-flex flex-column justify-content-between gap-2">
              <div>
                <div className="text-body-secondary small fw-semibold text-uppercase">
                  Aksi Sinkronisasi &amp; OAuth
                </div>
                <div className="small text-body-secondary mt-1">
                  Otomatis mengambil 5 postingan terbaru tanpa pihak ketiga.
                </div>
              </div>
              <div className="d-flex flex-wrap gap-2">
                <CButton
                  color="primary"
                  size="sm"
                  onClick={handleConnectOAuth}
                  disabled={connecting || !oauthReady}
                >
                  {connecting
                    ? 'Mengarahkan...'
                    : isConnected
                      ? 'Hubungkan Ulang'
                      : 'Hubungkan OAuth'}
                </CButton>
                <CButton
                  color="success"
                  size="sm"
                  className="text-white"
                  onClick={handleForceSync}
                  disabled={syncing || loading}
                >
                  <CIcon icon={cilReload} className="me-1" />
                  {syncing ? 'Menyinkronkan...' : 'Sinkronkan'}
                </CButton>
                {isConnected && (
                  <CButton
                    color="danger"
                    variant="outline"
                    size="sm"
                    onClick={() => setDisconnectModal(true)}
                  >
                    <CIcon icon={cilTrash} />
                  </CButton>
                )}
              </div>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      {instagramStatus?.lastRefreshError && (
        <CAlert color="warning" className="mb-4">
          <strong>Peringatan Sinkronisasi / Refresh Token:</strong>{' '}
          {instagramStatus.lastRefreshError}
        </CAlert>
      )}

      {/* Input IG_ACCESS_TOKEN langsung dari Dashboard */}
      <CCard className="mb-4">
        <CCardHeader className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <strong>Pengaturan IG_ACCESS_TOKEN</strong>
          <span className="small text-body-secondary">
            Token disimpan aman di server (mode 0600) &amp; tidak pernah dikirim balik ke browser.
          </span>
        </CCardHeader>
        <CCardBody>
          <CForm onSubmit={handleSaveToken}>
            <CRow className="g-3 align-items-end">
              <CCol md={7}>
                <CFormLabel htmlFor="ig-access-token">
                  IG_ACCESS_TOKEN (Generate token di Meta App Dashboard) *
                </CFormLabel>
                <CInputGroup>
                  <CFormInput
                    id="ig-access-token"
                    type={showToken ? 'text' : 'password'}
                    autoComplete="off"
                    value={tokenInput}
                    onChange={(e) => setTokenInput(e.target.value)}
                    placeholder="Tempel IG_ACCESS_TOKEN di sini untuk menyimpan atau mengganti token"
                  />
                  <CButton
                    type="button"
                    color="secondary"
                    variant="outline"
                    onClick={() => setShowToken((prev) => !prev)}
                  >
                    {showToken ? 'Sembunyikan' : 'Lihat'}
                  </CButton>
                </CInputGroup>
              </CCol>
              <CCol md={2}>
                <CFormLabel htmlFor="ig-token-days">Masa Berlaku (Hari)</CFormLabel>
                <CFormInput
                  id="ig-token-days"
                  type="number"
                  min={1}
                  max={365}
                  value={expiresInDays}
                  disabled={neverExpires}
                  onChange={(e) => setExpiresInDays(e.target.value)}
                />
              </CCol>
              <CCol md={3}>
                <CButton
                  type="submit"
                  color="primary"
                  className="w-100"
                  disabled={savingToken || !tokenInput.trim()}
                >
                  <CIcon icon={cilSave} className="me-1" />
                  {savingToken ? 'Menyimpan Token...' : 'Simpan IG_ACCESS_TOKEN'}
                </CButton>
              </CCol>
              <CCol xs={12}>
                <CFormSwitch
                  id="ig-token-never-expires"
                  label="Token permanen / System User (tanpa kedaluwarsa — disarankan untuk Unified Login & Page Token)"
                  checked={neverExpires}
                  onChange={(e) => setNeverExpires(e.target.checked)}
                />
              </CCol>
              <CCol md={6}>
                <CFormLabel htmlFor="ig-business-account-id" className="small">
                  IG Account ID (Opsional, khusus token <code>EAA...</code>)
                </CFormLabel>
                <CFormInput
                  id="ig-business-account-id"
                  value={igBusinessAccountId}
                  onChange={(e) => setIgBusinessAccountId(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="Kosongkan untuk deteksi otomatis (Unified Login / FB Page)"
                />
              </CCol>
              <CCol md={6}>
                <div className="small text-body-secondary">
                  Backend mendukung 3 jalur resmi Meta: <strong>Unified Login</strong> (
                  <code>EAA...</code> BISU, tanpa Facebook Page),{' '}
                  <strong>Instagram Login lama</strong> (<code>IGAA...</code>), dan{' '}
                  <strong>Facebook Login + Page</strong> (<code>EAA...</code> dengan izin{' '}
                  <code>pages_show_list</code> &amp; <code>instagram_basic</code>).
                </div>
              </CCol>
            </CRow>
          </CForm>
        </CCardBody>
      </CCard>

      {/* Pengaturan Profil Fallback / Label Custom */}
      <CCard className="mb-4">
        <CCardHeader className="d-flex align-items-center gap-2">
          <CIcon icon={cilCamera} />
          <strong>Pengaturan Tampilan Profil Sosial Media (/tentang)</strong>
        </CCardHeader>
        <CCardBody>
          <CForm onSubmit={handleSaveSettings}>
            <CRow className="g-3">
              <CCol md={4}>
                <CFormLabel htmlFor="ig-setting-username">Username Instagram *</CFormLabel>
                <CFormInput
                  id="ig-setting-username"
                  value={settingsForm.username}
                  onChange={(e) => {
                    const nextVal = e.target.value.replace(/^@+/, '')
                    updateField((prev) => ({
                      ...prev,
                      username: nextVal,
                      profileUrl:
                        prev.profileUrl.includes('instagram.com/') && nextVal
                          ? `https://www.instagram.com/${encodeURIComponent(nextVal.trim())}/`
                          : prev.profileUrl,
                    }))
                  }}
                  required
                />
              </CCol>
              <CCol md={4}>
                <CFormLabel htmlFor="ig-setting-displayname">Nama Tampilan *</CFormLabel>
                <CFormInput
                  id="ig-setting-displayname"
                  value={settingsForm.displayName}
                  onChange={(e) => updateField({ displayName: e.target.value })}
                  required
                />
              </CCol>
              <CCol md={4}>
                <CFormLabel htmlFor="ig-setting-url">Link Profil / Follow</CFormLabel>
                <CFormInput
                  id="ig-setting-url"
                  value={settingsForm.profileUrl}
                  onChange={(e) => updateField({ profileUrl: e.target.value })}
                  placeholder="https://www.instagram.com/..."
                />
              </CCol>
              <CCol xs={12}>
                <CFormSwitch
                  id="ig-use-custom-labels"
                  label="Gunakan username & nama tampilan di atas untuk menimpa data profil asli dari Graph API"
                  checked={settingsForm.useCustomProfileLabels}
                  onChange={(e) => updateField({ useCustomProfileLabels: e.target.checked })}
                />
              </CCol>
              <CCol xs={12}>
                <CButton type="submit" color="primary" disabled={savingSettings}>
                  <CIcon icon={cilSave} className="me-1" />
                  {savingSettings ? 'Menyimpan...' : 'Simpan Pengaturan'}
                </CButton>
              </CCol>
            </CRow>
          </CForm>
        </CCardBody>
      </CCard>

      {/* Pratinjau 5 Postingan Terbaru */}
      <CCard>
        <CCardHeader className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <strong>
              Pratinjau Grid Sosial Media (Maks 5 Postingan &middot; Sumber:{' '}
              {instagramStatus?.preview?.source === 'instagram' ? 'Instagram API' : 'Contoh Lokal'})
            </strong>
            {previewProfile && (
              <div className="small text-body-secondary">
                @{previewProfile.username} &mdash; {previewProfile.displayName}
              </div>
            )}
          </div>
          {previewProfile?.profileUrl && (
            <CButton
              color="light"
              size="sm"
              href={previewProfile.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <CIcon icon={cilExternalLink} className="me-1" />
              Buka Profil IG
            </CButton>
          )}
        </CCardHeader>
        <CCardBody>
          {loading && previewPosts.length === 0 ? (
            <div className="text-center py-4">
              <CSpinner color="primary" />
            </div>
          ) : previewPosts.length === 0 ? (
            <div className="text-body-secondary py-3">Belum ada postingan Instagram.</div>
          ) : (
            <CRow className="g-3">
              {previewPosts.map((post) => (
                <CCol key={post.id} xs={6} md={4} lg={2} style={{ flex: '1 1 18%' }}>
                  <CCard className="h-100">
                    <img
                      src={resolveApiAssetUrl(post.imageUrl)}
                      alt={post.caption || 'Postingan Instagram'}
                      className="card-img-top"
                      style={{ aspectRatio: '1 / 1', objectFit: 'cover' }}
                    />
                    <CCardBody className="p-2">
                      <CBadge
                        color={post.mediaType === 'VIDEO' ? 'info' : 'secondary'}
                        className="mb-1"
                      >
                        {post.mediaType}
                      </CBadge>
                      <div
                        className="small text-body"
                        style={{
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {post.caption || '(Tanpa caption)'}
                      </div>
                      <div className="text-body-secondary mt-1" style={{ fontSize: '11px' }}>
                        {formatDate(post.publishedAt)}
                      </div>
                    </CCardBody>
                  </CCard>
                </CCol>
              ))}
            </CRow>
          )}
        </CCardBody>
      </CCard>

      {/* Modal Putuskan Koneksi */}
      <CModal visible={disconnectModal} onClose={() => !disconnecting && setDisconnectModal(false)}>
        <CModalHeader>
          <CModalTitle>Putuskan Koneksi Instagram</CModalTitle>
        </CModalHeader>
        <CModalBody>
          Token akses OAuth yang tersimpan akan dihapus dan halaman <code>/tentang</code> akan
          kembali menampilkan data contoh hingga dihubungkan ulang. Lanjutkan?
        </CModalBody>
        <CModalFooter>
          <CButton
            color="secondary"
            variant="outline"
            onClick={() => setDisconnectModal(false)}
            disabled={disconnecting}
          >
            Batal
          </CButton>
          <CButton color="danger" onClick={handleConfirmDisconnect} disabled={disconnecting}>
            {disconnecting ? 'Memutuskan...' : 'Ya, Putuskan Koneksi'}
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}

export default InstagramManager
