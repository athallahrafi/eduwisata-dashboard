import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import { useAuth } from './AuthContext'
import { articleApi, categoryApi, productApi, uploadApi } from '../services/cmsApi'
import { formatApiErrorMessage } from '../services/apiClient'

const CmsContext = createContext(null)

export const CmsProvider = ({ children }) => {
  const { isAuthenticated } = useAuth()

  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const refreshAll = useCallback(async () => {
    if (!isAuthenticated) {
      setCategories([])
      setProducts([])
      setArticles([])
      return
    }
    setLoading(true)
    setError('')
    try {
      const [catData, prodData, artData] = await Promise.all([
        categoryApi.list({ limit: 100 }),
        productApi.list({ limit: 100 }),
        articleApi.list({ limit: 100 }),
      ])
      setCategories(catData?.items || [])
      setProducts(prodData?.items || [])
      setArticles(artData?.items || [])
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
    ])
      .then(([catData, prodData, artData]) => {
        if (!active) return
        setCategories(catData?.items || [])
        setProducts(prodData?.items || [])
        setArticles(artData?.items || [])
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(formatApiErrorMessage(err, 'Gagal memuat data CMS dari server.'))
      })

    return () => {
      active = false
    }
  }, [isAuthenticated])

  // --- Categories CRUD ---
  const addCategory = useCallback(async (payload) => {
    const created = await categoryApi.create({
      name: payload.name.trim(),
      slug: payload.slug?.trim() || undefined,
      color: payload.color || 'success',
      description: payload.description?.trim() || null,
    })
    setCategories((prev) => [created, ...prev])
    return created
  }, [])

  const updateCategory = useCallback(async (id, payload) => {
    const updated = await categoryApi.update(id, {
      name: payload.name.trim(),
      slug: payload.slug?.trim() || undefined,
      color: payload.color,
      description: payload.description?.trim() || null,
    })
    setCategories((prev) => prev.map((cat) => (cat.id === id ? updated : cat)))
    // Sync embedded category info on products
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
    return updated
  }, [])

  const deleteCategory = useCallback(
    async (id, replacementCategoryId = '') => {
      await categoryApi.remove(id, replacementCategoryId)
      await refreshAll()
    },
    [refreshAll],
  )

  // --- Products CRUD ---
  const addProduct = useCallback(async (payload) => {
    const created = await productApi.create({
      name: payload.name.trim(),
      slug: payload.slug?.trim() || undefined,
      categoryId: payload.categoryId || null,
      price: Number(payload.price) || 0,
      unit: (payload.unit || 'paket').trim(),
      stock: Number(payload.stock) || 0,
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
    return created
  }, [])

  const updateProduct = useCallback(async (id, payload) => {
    const updated = await productApi.update(id, {
      name: payload.name.trim(),
      slug: payload.slug?.trim() || undefined,
      categoryId: payload.categoryId || null,
      price: Number(payload.price) || 0,
      unit: (payload.unit || 'paket').trim(),
      stock: Number(payload.stock) || 0,
      status: payload.status,
      featured: Boolean(payload.featured),
      image: payload.image?.trim() || null,
      shortDescription: payload.shortDescription?.trim() || null,
      description: payload.description?.trim() || null,
    })
    setProducts((prev) => prev.map((prod) => (prod.id === id ? updated : prod)))
    const catData = await categoryApi.list({ limit: 100 })
    setCategories(catData?.items || [])
    return updated
  }, [])

  const deleteProduct = useCallback(async (id) => {
    await productApi.remove(id)
    setProducts((prev) => prev.filter((prod) => prod.id !== id))
    const catData = await categoryApi.list({ limit: 100 })
    setCategories(catData?.items || [])
  }, [])

  const toggleProductStatus = useCallback(
    async (id) => {
      const current = products.find((p) => p.id === id)
      if (!current) return null
      const nextStatus = current.status === 'ACTIVE' ? 'DRAFT' : 'ACTIVE'
      const updated = await productApi.patchFlags(id, { status: nextStatus })
      setProducts((prev) => prev.map((prod) => (prod.id === id ? updated : prod)))
      return updated
    },
    [products],
  )

  const toggleProductFeatured = useCallback(
    async (id) => {
      const current = products.find((p) => p.id === id)
      if (!current) return null
      const updated = await productApi.patchFlags(id, { featured: !current.featured })
      setProducts((prev) => prev.map((prod) => (prod.id === id ? updated : prod)))
      return updated
    },
    [products],
  )

  // --- Articles CRUD ---
  const addArticle = useCallback(async (payload) => {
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
    return created
  }, [])

  const updateArticle = useCallback(async (id, payload) => {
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
    return updated
  }, [])

  const deleteArticle = useCallback(async (id) => {
    await articleApi.remove(id)
    setArticles((prev) => prev.filter((art) => art.id !== id))
  }, [])

  const toggleArticleStatus = useCallback(
    async (id) => {
      const current = articles.find((a) => a.id === id)
      if (!current) return null
      const nextStatus = current.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED'
      const updated = await articleApi.patchStatus(id, nextStatus)
      setArticles((prev) => prev.map((art) => (art.id === id ? updated : art)))
      return updated
    },
    [articles],
  )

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
      categoryMap,
      loading,
      error,
      clearError: () => setError(''),
      refreshAll,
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
      uploadImage,
    }),
    [
      activeCategories,
      activeProducts,
      activeArticles,
      categoryMap,
      loading,
      error,
      refreshAll,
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
