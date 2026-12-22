import { apiRequest } from './apiClient'

export const authApi = {
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
  ping: () => apiRequest('/auth/ping', { method: 'POST' }),
  me: () => apiRequest('/auth/me'),
  updateProfile: (payload) => apiRequest('/auth/profile', { method: 'PUT', body: payload }),
  changePassword: (payload) => apiRequest('/auth/password', { method: 'PUT', body: payload }),
}

export const userApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString()
    return apiRequest(`/users${qs ? `?${qs}` : ''}`)
  },
  create: (payload) => apiRequest('/users', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/users/${id}`, { method: 'PUT', body: payload }),
  resetPassword: (id, newPassword) =>
    apiRequest(`/users/${id}/reset-password`, { method: 'POST', body: { newPassword } }),
  remove: (id) => apiRequest(`/users/${id}`, { method: 'DELETE' }),
}

export const notificationApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams({ limit: '30', ...params }).toString()
    return apiRequest(`/notifications?${qs}`)
  },
  markRead: (id) => apiRequest(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllRead: () => apiRequest('/notifications/read-all', { method: 'PATCH' }),
}

export const messageApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams({ box: 'inbox', limit: '50', ...params }).toString()
    return apiRequest(`/messages?${qs}`)
  },
  conversation: (userId) => apiRequest(`/messages/conversation/${userId}`),
  send: (payload) => apiRequest('/messages', { method: 'POST', body: payload }),
  markRead: (id) => apiRequest(`/messages/${id}/read`, { method: 'PATCH' }),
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

export const testimonialApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams({ limit: '100', ...params }).toString()
    return apiRequest(`/testimonials?${qs}`)
  },
  getSettings: () => apiRequest('/testimonials/settings'),
  updateVisibility: (visible) =>
    apiRequest('/testimonials/settings', { method: 'PUT', body: { visible: Boolean(visible) } }),
  create: (payload) => apiRequest('/testimonials', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/testimonials/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => apiRequest(`/testimonials/${id}`, { method: 'DELETE' }),
}

export const pageTextApi = {
  get: () => apiRequest('/page-texts'),
  update: (payload) => apiRequest('/page-texts', { method: 'PUT', body: payload }),
  reset: () => apiRequest('/page-texts/reset', { method: 'POST' }),
}

export const appearanceApi = {
  get: () => apiRequest('/appearance'),
  updateCarousel: (items) => apiRequest('/appearance/carousel', { method: 'PUT', body: { items } }),
  resetCarousel: () => apiRequest('/appearance/carousel/reset', { method: 'POST' }),
  updateCovers: (covers) => apiRequest('/appearance/covers', { method: 'PUT', body: covers }),
  resetCovers: () => apiRequest('/appearance/covers/reset', { method: 'POST' }),
}

export const partnerApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString()
    return apiRequest(`/partners${qs ? `?${qs}` : ''}`)
  },
  get: (id) => apiRequest(`/partners/${id}`),
  create: (payload) => apiRequest('/partners', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/partners/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => apiRequest(`/partners/${id}`, { method: 'DELETE' }),
  reorder: (orderedIds) =>
    apiRequest('/partners/reorder', { method: 'PATCH', body: { orderedIds } }),
  reset: () => apiRequest('/partners/reset', { method: 'POST' }),
}

export const outletApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString()
    return apiRequest(`/outlets${qs ? `?${qs}` : ''}`)
  },
  get: (id) => apiRequest(`/outlets/${id}`),
  create: (payload) => apiRequest('/outlets', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/outlets/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => apiRequest(`/outlets/${id}`, { method: 'DELETE' }),
  reorder: (orderedIds) =>
    apiRequest('/outlets/reorder', { method: 'PATCH', body: { orderedIds } }),
  reset: () => apiRequest('/outlets/reset', { method: 'POST' }),
}

export const instagramApi = {
  getStatus: () => apiRequest('/instagram/status'),
  getOAuthUrl: () => apiRequest('/instagram/oauth-url'),
  refreshFeed: () => apiRequest('/instagram/refresh', { method: 'POST' }),
  updateSettings: (payload) => apiRequest('/instagram/settings', { method: 'PUT', body: payload }),
  saveToken: (payload) => apiRequest('/instagram/token', { method: 'PUT', body: payload }),
  disconnect: () => apiRequest('/instagram/token', { method: 'DELETE' }),
}

export const footerSocialApi = {
  get: () => apiRequest('/footer-socials'),
  update: (payload) =>
    apiRequest('/footer-socials', {
      method: 'PUT',
      body: Array.isArray(payload) ? { items: payload } : payload,
    }),
  reset: () => apiRequest('/footer-socials/reset', { method: 'POST' }),
}

export const uploadApi = {
  image: (file, entity = '') => {
    const formData = new FormData()
    formData.append('image', file)
    const qs = entity ? `?entity=${encodeURIComponent(entity)}` : ''
    return apiRequest(`/uploads/image${qs}`, {
      method: 'POST',
      body: formData,
      isFormData: true,
    })
  },
}
