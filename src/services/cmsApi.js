import { apiRequest } from './apiClient'

export const authApi = {
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload }),
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: payload }),
  me: () => apiRequest('/auth/me'),
}

export const systemApi = {
  health: () => apiRequest('/health'),
  dashboardSummary: () => apiRequest('/dashboard/summary'),
}

export const categoryApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams({ limit: '100', ...params }).toString()
    return apiRequest(`/categories?${qs}`)
  },
  get: (id) => apiRequest(`/categories/${id}`),
  create: (payload) => apiRequest('/categories', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/categories/${id}`, { method: 'PUT', body: payload }),
  remove: (id, replacementCategoryId = '') => {
    const qs = replacementCategoryId
      ? `?replacementCategoryId=${encodeURIComponent(replacementCategoryId)}`
      : ''
    return apiRequest(`/categories/${id}${qs}`, { method: 'DELETE' })
  },
}

export const productApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams({ limit: '100', ...params }).toString()
    return apiRequest(`/products?${qs}`)
  },
  get: (id) => apiRequest(`/products/${id}`),
  create: (payload) => apiRequest('/products', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/products/${id}`, { method: 'PUT', body: payload }),
  patchFlags: (id, payload) =>
    apiRequest(`/products/${id}/status`, { method: 'PATCH', body: payload }),
  remove: (id) => apiRequest(`/products/${id}`, { method: 'DELETE' }),
}

export const articleApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams({ limit: '100', ...params }).toString()
    return apiRequest(`/articles?${qs}`)
  },
  get: (id) => apiRequest(`/articles/${id}`),
  create: (payload) => apiRequest('/articles', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/articles/${id}`, { method: 'PUT', body: payload }),
  patchStatus: (id, status) =>
    apiRequest(`/articles/${id}/status`, { method: 'PATCH', body: { status } }),
  remove: (id) => apiRequest(`/articles/${id}`, { method: 'DELETE' }),
}

export const uploadApi = {
  image: (file) => {
    const formData = new FormData()
    formData.append('image', file)
    return apiRequest('/uploads/image', {
      method: 'POST',
      body: formData,
      isFormData: true,
    })
  },
}
