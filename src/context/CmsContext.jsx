import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import { useAuth } from './AuthContext'
import {
  appearanceApi,
  articleApi,
  categoryApi,
  footerSocialApi,
  instagramApi,
  messageApi,
  notificationApi,
  pageTextApi,
  partnerApi,
  productApi,
  testimonialApi,
  uploadApi,
  userApi,
} from '../services/cmsApi'
import { DEFAULT_CAROUSEL_SLIDES, DEFAULT_PAGE_COVERS } from '../constants/defaultAppearance'
import { DEFAULT_PAGE_TEXTS } from '../constants/defaultPageTexts'
import { formatApiErrorMessage } from '../services/apiClient'

const CmsContext = createContext(null)

export const CmsProvider = ({ children }) => {
  const { isAuthenticated } = useAuth()

  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [articles, setArticles] = useState([])
  const [testimonials, setTestimonials] = useState([])
  const [testimonialsVisible, setTestimonialsVisible] = useState(true)
  const [pageTexts, setPageTexts] = useState(DEFAULT_PAGE_TEXTS)
  const [carouselSlides, setCarouselSlides] = useState(DEFAULT_CAROUSEL_SLIDES)
  const [pageCovers, setPageCovers] = useState(DEFAULT_PAGE_COVERS)
  const [partners, setPartners] = useState([])
  const [instagramStatus, setInstagramStatus] = useState(null)
  const [footerSocials, setFooterSocials] = useState([])
  const [footerConfig, setFooterConfig] = useState(null)
  const [users, setUsers] = useState([])
  const [onlineUsersCount, setOnlineUsersCount] = useState(0)
  const [notifications, setNotifications] = useState([])
  const [unreadNotifications, setUnreadNotifications] = useState(0)
  const [inboxMessages, setInboxMessages] = useState([])
  const [unreadMessages, setUnreadMessages] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const refreshNotifications = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      const notifData = await notificationApi.list({ limit: 30 })
      setNotifications(notifData?.items || [])
      setUnreadNotifications(notifData?.unreadCount || 0)
    } catch {
      // Keep UI responsive on background refresh error
    }
  }, [isAuthenticated])

  const refreshMessages = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      const msgData = await messageApi.list({ box: 'inbox', limit: 30 })
      setInboxMessages(msgData?.items || [])
      setUnreadMessages(msgData?.unreadCount || 0)
    } catch {
      // Keep UI responsive on background refresh error
    }
  }, [isAuthenticated])

  const refreshUsers = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      const userData = await userApi.list()
      setUsers(userData?.items || [])
      setOnlineUsersCount(userData?.onlineCount || 0)
    } catch {
      // Keep UI responsive on background refresh error
    }
  }, [isAuthenticated])

  const refreshAll = useCallback(async () => {
    if (!isAuthenticated) {
      setCategories([])
      setProducts([])
      setArticles([])
      setTestimonials([])
      setTestimonialsVisible(true)
      setPageTexts(DEFAULT_PAGE_TEXTS)
      setCarouselSlides(DEFAULT_CAROUSEL_SLIDES)
      setPageCovers(DEFAULT_PAGE_COVERS)
      setPartners([])
      setInstagramStatus(null)
      setFooterSocials([])
      setFooterConfig(null)
      setUsers([])
      setOnlineUsersCount(0)
      setNotifications([])
      setUnreadNotifications(0)
      setInboxMessages([])
      setUnreadMessages(0)
      return
    }
    setLoading(true)
    setError('')
    try {
      const [
        catData,
        prodData,
        artData,
        testimonialData,
        testimonialSettingData,
        pageTextData,
        appearanceData,
        partnerData,
        instagramData,
        footerSocialData,
        userData,
        notifData,
        msgData,
      ] = await Promise.all([
        categoryApi.list({ limit: 100 }),
        productApi.list({ limit: 100 }),
        articleApi.list({ limit: 100 }),
        testimonialApi.list({ limit: 100 }).catch(() => null),
        testimonialApi.getSettings().catch(() => null),
        pageTextApi.get().catch(() => null),
        appearanceApi.get().catch(() => null),
        partnerApi.list().catch(() => null),
        instagramApi.getStatus().catch(() => null),
        footerSocialApi.get().catch(() => null),
        userApi.list().catch(() => null),
        notificationApi.list({ limit: 30 }).catch(() => null),
        messageApi.list({ box: 'inbox', limit: 30 }).catch(() => null),
      ])
      setCategories(catData?.items || [])
      setProducts(prodData?.items || [])
      setArticles(artData?.items || [])
      if (testimonialData) {
        setTestimonials(testimonialData.items || [])
      }
      if (testimonialSettingData && typeof testimonialSettingData.visible === 'boolean') {
        setTestimonialsVisible(testimonialSettingData.visible)
      }
      if (pageTextData?.texts) {
        setPageTexts(pageTextData.texts)
      }
      if (appearanceData?.carousel) {
        setCarouselSlides(appearanceData.carousel)
      }
      if (appearanceData?.covers) {
        setPageCovers(appearanceData.covers)
      }
      if (partnerData?.items) {
        setPartners(partnerData.items)
      }
      if (instagramData) {
        setInstagramStatus(instagramData)
      }
      if (footerSocialData?.items) {
        setFooterSocials(footerSocialData.items)
      }
      if (footerSocialData?.config) {
        setFooterConfig(footerSocialData.config)
      }
      if (userData) {
        setUsers(userData.items || [])
        setOnlineUsersCount(userData.onlineCount || 0)
      }
      if (notifData) {
        setNotifications(notifData.items || [])
        setUnreadNotifications(notifData.unreadCount || 0)
      }
      if (msgData) {
        setInboxMessages(msgData.items || [])
        setUnreadMessages(msgData.unreadCount || 0)
      }
    } catch (err) {
      setError(formatApiErrorMessage(err, 'Gagal memuat data CMS dari server.'))
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated])

  useEffect(() => {
    let active = true
    if (!isAuthenticated) {
      return () => {
        active = false
      }
    }

    Promise.all([
      categoryApi.list({ limit: 100 }),
      productApi.list({ limit: 100 }),
      articleApi.list({ limit: 100 }),
      testimonialApi.list({ limit: 100 }).catch(() => null),
      testimonialApi.getSettings().catch(() => null),
      pageTextApi.get().catch(() => null),
      appearanceApi.get().catch(() => null),
      partnerApi.list().catch(() => null),
      instagramApi.getStatus().catch(() => null),
      footerSocialApi.get().catch(() => null),
      userApi.list().catch(() => null),
      notificationApi.list({ limit: 30 }).catch(() => null),
      messageApi.list({ box: 'inbox', limit: 30 }).catch(() => null),
    ])
      .then(
        ([
          catData,
          prodData,
          artData,
          testimonialData,
          testimonialSettingData,
          pageTextData,
          appearanceData,
          partnerData,
          instagramData,
          footerSocialData,
          userData,
          notifData,
          msgData,
        ]) => {
          if (!active) return
          setCategories(catData?.items || [])
          setProducts(prodData?.items || [])
          setArticles(artData?.items || [])
          if (testimonialData) {
            setTestimonials(testimonialData.items || [])
          }
          if (testimonialSettingData && typeof testimonialSettingData.visible === 'boolean') {
            setTestimonialsVisible(testimonialSettingData.visible)
          }
          if (pageTextData?.texts) {
            setPageTexts(pageTextData.texts)
          }
          if (appearanceData?.carousel) {
            setCarouselSlides(appearanceData.carousel)
          }
          if (appearanceData?.covers) {
            setPageCovers(appearanceData.covers)
          }
          if (partnerData?.items) {
            setPartners(partnerData.items)
          }
          if (instagramData) {
            setInstagramStatus(instagramData)
          }
          if (footerSocialData?.items) {
            setFooterSocials(footerSocialData.items)
          }
          if (footerSocialData?.config) {
            setFooterConfig(footerSocialData.config)
          }
          if (userData) {
            setUsers(userData.items || [])
            setOnlineUsersCount(userData.onlineCount || 0)
          }
          if (notifData) {
            setNotifications(notifData.items || [])
            setUnreadNotifications(notifData.unreadCount || 0)
          }
          if (msgData) {
            setInboxMessages(msgData.items || [])
            setUnreadMessages(msgData.unreadCount || 0)
          }
          setError('')
        },
      )
      .catch((err) => {
        if (!active) return
        setError(formatApiErrorMessage(err, 'Gagal memuat data CMS dari server.'))
      })

    const pollTimer = setInterval(() => {
      refreshNotifications()
      refreshMessages()
      refreshUsers()
    }, 30_000)

    return () => {
      active = false
      clearInterval(pollTimer)
    }
  }, [isAuthenticated, refreshNotifications, refreshMessages, refreshUsers])

  // --- Notifications ---
  const markNotificationRead = useCallback(async (id) => {
    await notificationApi.markRead(id)
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)))
    setUnreadNotifications((prev) => Math.max(0, prev - 1))
  }, [])

  const markAllNotificationsRead = useCallback(async () => {
    await notificationApi.markAllRead()
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
    setUnreadNotifications(0)
  }, [])

  // --- Categories CRUD ---
  const addCategory = useCallback(
    async (payload) => {
      const created = await categoryApi.create({
        name: payload.name.trim(),
        slug: payload.slug?.trim() || undefined,
        color: payload.color || 'success',
        description: payload.description?.trim() || null,
      })
      setCategories((prev) => [created, ...prev])
      refreshNotifications()
      return created
    },
    [refreshNotifications],
  )

  const updateCategory = useCallback(
    async (id, payload) => {
      const updated = await categoryApi.update(id, {
        name: payload.name.trim(),
        slug: payload.slug?.trim() || undefined,
        color: payload.color,
        description: payload.description?.trim() || null,
      })
      setCategories((prev) => prev.map((cat) => (cat.id === id ? updated : cat)))
      setProducts((prev) =>
        prev.map((prod) =>
          prod.categoryId === id
            ? {
                ...prod,
                category: {
                  id: updated.id,
                  name: updated.name,
                  slug: updated.slug,
                  color: updated.color,
                },
              }
            : prod,
        ),
      )
      refreshNotifications()
      return updated
    },
    [refreshNotifications],
  )

  const deleteCategory = useCallback(
    async (id, replacementCategoryId = '') => {
      await categoryApi.remove(id, replacementCategoryId)
      await refreshAll()
    },
    [refreshAll],
  )

  // --- Products CRUD ---
  const addProduct = useCallback(
    async (payload) => {
      const created = await productApi.create({
        name: payload.name.trim(),
        slug: payload.slug?.trim() || undefined,
        categoryId: payload.categoryId || null,
        price: Math.max(0, Math.trunc(Number(payload.price) || 0)),
        unit: (payload.unit || 'paket').trim(),
        stock: Math.max(0, Math.trunc(Number(payload.stock) || 0)),
        status: payload.status || 'ACTIVE',
        featured: Boolean(payload.featured),
        image: payload.image?.trim() || null,
        shortDescription: payload.shortDescription?.trim() || null,
        description: payload.description?.trim() || null,
      })
      setProducts((prev) => [created, ...prev])
      if (created.categoryId) {
        const catData = await categoryApi.list({ limit: 100 })
        setCategories(catData?.items || [])
      }
      refreshNotifications()
      return created
    },
    [refreshNotifications],
  )

  const updateProduct = useCallback(
    async (id, payload) => {
      const updated = await productApi.update(id, {
        name: payload.name.trim(),
        slug: payload.slug?.trim() || undefined,
        categoryId: payload.categoryId || null,
        price: Math.max(0, Math.trunc(Number(payload.price) || 0)),
        unit: (payload.unit || 'paket').trim(),
        stock: Math.max(0, Math.trunc(Number(payload.stock) || 0)),
        status: payload.status,
        featured: Boolean(payload.featured),
        image: payload.image?.trim() || null,
        shortDescription: payload.shortDescription?.trim() || null,
        description: payload.description?.trim() || null,
      })
      setProducts((prev) => prev.map((prod) => (prod.id === id ? updated : prod)))
      const catData = await categoryApi.list({ limit: 100 })
      setCategories(catData?.items || [])
      refreshNotifications()
      return updated
    },
    [refreshNotifications],
  )

  const deleteProduct = useCallback(
    async (id) => {
      await productApi.remove(id)
      setProducts((prev) => prev.filter((prod) => prod.id !== id))
      const catData = await categoryApi.list({ limit: 100 })
      setCategories(catData?.items || [])
      refreshNotifications()
    },
    [refreshNotifications],
  )

  const toggleProductStatus = useCallback(
    async (id) => {
      const current = products.find((p) => p.id === id)
      if (!current) return null
      const nextStatus = current.status === 'ACTIVE' ? 'DRAFT' : 'ACTIVE'
      const updated = await productApi.patchFlags(id, { status: nextStatus })
      setProducts((prev) => prev.map((prod) => (prod.id === id ? updated : prod)))
      refreshNotifications()
      return updated
    },
    [products, refreshNotifications],
  )

  const toggleProductFeatured = useCallback(
    async (id) => {
      const current = products.find((p) => p.id === id)
      if (!current) return null
      const updated = await productApi.patchFlags(id, { featured: !current.featured })
      setProducts((prev) => prev.map((prod) => (prod.id === id ? updated : prod)))
      refreshNotifications()
      return updated
    },
    [products, refreshNotifications],
  )

  // --- Articles CRUD ---
  const addArticle = useCallback(
    async (payload) => {
      const created = await articleApi.create({
        title: payload.title.trim(),
        slug: payload.slug?.trim() || undefined,
        excerpt: payload.excerpt?.trim() || null,
        content: payload.content,
        coverImage: payload.coverImage?.trim() || null,
        authorName: payload.authorName?.trim() || undefined,
        topic: payload.topic?.trim() || 'Umum',
        tags: Array.isArray(payload.tags) ? payload.tags : [],
        status: payload.status || 'DRAFT',
        publishedAt: payload.publishedAt || null,
      })
      setArticles((prev) => [created, ...prev])
      refreshNotifications()
      return created
    },
    [refreshNotifications],
  )

  const updateArticle = useCallback(
    async (id, payload) => {
      const updated = await articleApi.update(id, {
        title: payload.title.trim(),
        slug: payload.slug?.trim() || undefined,
        excerpt: payload.excerpt?.trim() || null,
        content: payload.content,
        coverImage: payload.coverImage?.trim() || null,
        authorName: payload.authorName?.trim() || undefined,
        topic: payload.topic?.trim() || 'Umum',
        tags: Array.isArray(payload.tags) ? payload.tags : [],
        status: payload.status,
        publishedAt: payload.publishedAt || null,
      })
      setArticles((prev) => prev.map((art) => (art.id === id ? updated : art)))
      refreshNotifications()
      return updated
    },
    [refreshNotifications],
  )

  const deleteArticle = useCallback(
    async (id) => {
      await articleApi.remove(id)
      setArticles((prev) => prev.filter((art) => art.id !== id))
      refreshNotifications()
    },
    [refreshNotifications],
  )

  const toggleArticleStatus = useCallback(
    async (id) => {
      const current = articles.find((a) => a.id === id)
      if (!current) return null
      const nextStatus = current.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED'
      const updated = await articleApi.patchStatus(id, nextStatus)
      setArticles((prev) => prev.map((art) => (art.id === id ? updated : art)))
      refreshNotifications()
      return updated
    },
    [articles, refreshNotifications],
  )

  // --- Testimonials CRUD & Visibility ---
  const toggleTestimonialsVisible = useCallback(
    async (nextVisible) => {
      const targetVisible = typeof nextVisible === 'boolean' ? nextVisible : !testimonialsVisible
      const updated = await testimonialApi.updateVisibility(targetVisible)
      setTestimonialsVisible(Boolean(updated?.visible))
      refreshNotifications()
      return updated
    },
    [testimonialsVisible, refreshNotifications],
  )

  const addTestimonial = useCallback(
    async (payload) => {
      const created = await testimonialApi.create({
        title: payload.title.trim(),
        author: payload.author.trim(),
        content: payload.content.trim(),
        coverImage: payload.coverImage?.trim() || null,
        socialUrl: payload.socialUrl?.trim() || null,
      })
      setTestimonials((prev) => [created, ...prev])
      refreshNotifications()
      return created
    },
    [refreshNotifications],
  )

  const updateTestimonial = useCallback(
    async (id, payload) => {
      const updated = await testimonialApi.update(id, {
        title: payload.title.trim(),
        author: payload.author.trim(),
        content: payload.content.trim(),
        coverImage: payload.coverImage?.trim() || null,
        socialUrl: payload.socialUrl?.trim() || null,
      })
      setTestimonials((prev) => prev.map((item) => (item.id === id ? updated : item)))
      refreshNotifications()
      return updated
    },
    [refreshNotifications],
  )

  const deleteTestimonial = useCallback(
    async (id) => {
      await testimonialApi.remove(id)
      setTestimonials((prev) => prev.filter((item) => item.id !== id))
      refreshNotifications()
    },
    [refreshNotifications],
  )

  // --- Page Texts ---
  const updatePageTexts = useCallback(
    async (payload) => {
      const updated = await pageTextApi.update(payload)
      if (updated?.texts) {
        setPageTexts(updated.texts)
      }
      refreshNotifications()
      return updated
    },
    [refreshNotifications],
  )

  const resetPageTexts = useCallback(async () => {
    const updated = await pageTextApi.reset()
    setPageTexts(updated?.texts || DEFAULT_PAGE_TEXTS)
    refreshNotifications()
    return updated
  }, [refreshNotifications])

  // --- Appearance: Carousel & Page Covers ---
  const saveCarouselSlides = useCallback(
    async (items) => {
      const updated = await appearanceApi.updateCarousel(items)
      if (Array.isArray(updated?.carousel)) {
        setCarouselSlides(updated.carousel)
      }
      refreshNotifications()
      return updated
    },
    [refreshNotifications],
  )

  const resetCarouselSlides = useCallback(async () => {
    const updated = await appearanceApi.resetCarousel()
    setCarouselSlides(updated?.carousel || DEFAULT_CAROUSEL_SLIDES)
    refreshNotifications()
    return updated
  }, [refreshNotifications])

  const savePageCovers = useCallback(
    async (covers) => {
      const updated = await appearanceApi.updateCovers(covers)
      if (updated?.covers) {
        setPageCovers(updated.covers)
      }
      refreshNotifications()
      return updated
    },
    [refreshNotifications],
  )

  const resetPageCovers = useCallback(async () => {
    const updated = await appearanceApi.resetCovers()
    setPageCovers(updated?.covers || DEFAULT_PAGE_COVERS)
    refreshNotifications()
    return updated
  }, [refreshNotifications])

  const addPartner = useCallback(
    async (payload) => {
      const created = await partnerApi.create(payload)
      setPartners((prev) => [...prev, created])
      refreshNotifications()
      return created
    },
    [refreshNotifications],
  )

  const updatePartner = useCallback(
    async (id, payload) => {
      const updated = await partnerApi.update(id, payload)
      setPartners((prev) => prev.map((item) => (item.id === id ? updated : item)))
      refreshNotifications()
      return updated
    },
    [refreshNotifications],
  )

  const deletePartner = useCallback(
    async (id) => {
      await partnerApi.remove(id)
      setPartners((prev) => prev.filter((item) => item.id !== id))
      refreshNotifications()
    },
    [refreshNotifications],
  )

  const reorderPartners = useCallback(
    async (orderedIds) => {
      const res = await partnerApi.reorder(orderedIds)
      if (res?.items) {
        setPartners(res.items)
      }
      refreshNotifications()
      return res
    },
    [refreshNotifications],
  )

  const resetPartners = useCallback(async () => {
    const res = await partnerApi.reset()
    if (res?.items) {
      setPartners(res.items)
    }
    refreshNotifications()
    return res
  }, [refreshNotifications])

  const refreshInstagramFeed = useCallback(async () => {
    const res = await instagramApi.refreshFeed()
    setInstagramStatus(res)
    return res
  }, [])

  const getInstagramOAuthUrl = useCallback(async () => {
    return instagramApi.getOAuthUrl()
  }, [])

  const updateInstagramSettings = useCallback(
    async (payload) => {
      const res = await instagramApi.updateSettings(payload)
      setInstagramStatus(res)
      refreshNotifications()
      return res
    },
    [refreshNotifications],
  )

  const disconnectInstagram = useCallback(async () => {
    const res = await instagramApi.disconnect()
    setInstagramStatus(res)
    return res
  }, [])

  const saveInstagramToken = useCallback(
    async (payload) => {
      const res = await instagramApi.saveToken(payload)
      setInstagramStatus(res)
      refreshNotifications()
      return res
    },
    [refreshNotifications],
  )

  const updateFooterSocials = useCallback(
    async (payload) => {
      const res = await footerSocialApi.update(payload)
      if (res?.items) {
        setFooterSocials(res.items)
      }
      if (res?.config) {
        setFooterConfig(res.config)
      }
      refreshNotifications()
      return res
    },
    [refreshNotifications],
  )

  const resetFooterSocials = useCallback(async () => {
    const res = await footerSocialApi.reset()
    if (res?.items) {
      setFooterSocials(res.items)
    }
    if (res?.config) {
      setFooterConfig(res.config)
    }
    refreshNotifications()
    return res
  }, [refreshNotifications])

  const uploadImage = useCallback(async (file) => {
    return uploadApi.image(file)
  }, [])

  const activeCategories = useMemo(
    () => (isAuthenticated ? categories : []),
    [isAuthenticated, categories],
  )
  const activeProducts = useMemo(
    () => (isAuthenticated ? products : []),
    [isAuthenticated, products],
  )
  const activeArticles = useMemo(
    () => (isAuthenticated ? articles : []),
    [isAuthenticated, articles],
  )
  const activeTestimonials = useMemo(
    () => (isAuthenticated ? testimonials : []),
    [isAuthenticated, testimonials],
  )
  const activePartners = useMemo(
    () => (isAuthenticated ? partners : []),
    [isAuthenticated, partners],
  )

  const categoryMap = useMemo(() => {
    return activeCategories.reduce((acc, cat) => {
      acc[cat.id] = cat
      return acc
    }, {})
  }, [activeCategories])

  const value = useMemo(
    () => ({
      categories: activeCategories,
      products: activeProducts,
      articles: activeArticles,
      testimonials: activeTestimonials,
      testimonialsVisible: isAuthenticated ? testimonialsVisible : true,
      pageTexts: isAuthenticated ? pageTexts : DEFAULT_PAGE_TEXTS,
      carouselSlides: isAuthenticated ? carouselSlides : DEFAULT_CAROUSEL_SLIDES,
      pageCovers: isAuthenticated ? pageCovers : DEFAULT_PAGE_COVERS,
      partners: activePartners,
      instagramStatus: isAuthenticated ? instagramStatus : null,
      footerSocials: isAuthenticated ? footerSocials : [],
      footerConfig: isAuthenticated ? footerConfig : null,
      users: isAuthenticated ? users : [],
      onlineUsersCount: isAuthenticated ? onlineUsersCount : 0,
      notifications: isAuthenticated ? notifications : [],
      unreadNotifications: isAuthenticated ? unreadNotifications : 0,
      inboxMessages: isAuthenticated ? inboxMessages : [],
      unreadMessages: isAuthenticated ? unreadMessages : 0,
      categoryMap,
      loading,
      error,
      clearError: () => setError(''),
      refreshAll,
      refreshUsers,
      refreshNotifications,
      refreshMessages,
      markNotificationRead,
      markAllNotificationsRead,
      addCategory,
      updateCategory,
      deleteCategory,
      addProduct,
      updateProduct,
      deleteProduct,
      toggleProductStatus,
      toggleProductFeatured,
      addArticle,
      updateArticle,
      deleteArticle,
      toggleArticleStatus,
      toggleTestimonialsVisible,
      addTestimonial,
      updateTestimonial,
      deleteTestimonial,
      updatePageTexts,
      resetPageTexts,
      saveCarouselSlides,
      resetCarouselSlides,
      savePageCovers,
      resetPageCovers,
      addPartner,
      updatePartner,
      deletePartner,
      reorderPartners,
      resetPartners,
      refreshInstagramFeed,
      getInstagramOAuthUrl,
      updateInstagramSettings,
      saveInstagramToken,
      disconnectInstagram,
      updateFooterSocials,
      resetFooterSocials,
      uploadImage,
    }),
    [
      activeCategories,
      activeProducts,
      activeArticles,
      activeTestimonials,
      activePartners,
      instagramStatus,
      footerSocials,
      footerConfig,
      testimonialsVisible,
      pageTexts,
      carouselSlides,
      pageCovers,
      isAuthenticated,
      users,
      onlineUsersCount,
      notifications,
      unreadNotifications,
      inboxMessages,
      unreadMessages,
      categoryMap,
      loading,
      error,
      refreshAll,
      refreshUsers,
      refreshNotifications,
      refreshMessages,
      markNotificationRead,
      markAllNotificationsRead,
      addCategory,
      updateCategory,
      deleteCategory,
      addProduct,
      updateProduct,
      deleteProduct,
      toggleProductStatus,
      toggleProductFeatured,
      addArticle,
      updateArticle,
      deleteArticle,
      toggleArticleStatus,
      toggleTestimonialsVisible,
      addTestimonial,
      updateTestimonial,
      deleteTestimonial,
      updatePageTexts,
      resetPageTexts,
      saveCarouselSlides,
      resetCarouselSlides,
      savePageCovers,
      resetPageCovers,
      addPartner,
      updatePartner,
      deletePartner,
      reorderPartners,
      resetPartners,
      refreshInstagramFeed,
      getInstagramOAuthUrl,
      updateInstagramSettings,
      saveInstagramToken,
      disconnectInstagram,
      updateFooterSocials,
      resetFooterSocials,
      uploadImage,
    ],
  )

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>
}

CmsProvider.propTypes = {
  children: PropTypes.node.isRequired,
}

export const useCms = () => {
  const ctx = useContext(CmsContext)
  if (!ctx) {
    throw new Error('useCms harus digunakan di dalam CmsProvider')
  }
  return ctx
}
