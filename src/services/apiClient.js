/**
 * RESTful API Client for Eduwisata Belik Ayu Backend
 *
 * Parses Google JSON Style Guide responses ({ apiVersion, data } / { apiVersion, error }).
 */

import { extractMaintenanceInfo, isMaintenanceErrorPayload } from '../utils/maintenance.js'

const rawEnvApiBaseUrl =
  typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.VITE_API_BASE_URL : ''

export const API_BASE_URL = rawEnvApiBaseUrl?.replace(/\/$/, '') || 'http://localhost:5000/api/v1'
export const API_ORIGIN = API_BASE_URL.replace(/\/api\/v1$/, '')

/**
 * Resolves backend-relative asset paths (e.g. /api/instagram/media/...) against API_ORIGIN
 * so preview images keep working across Vercel -> Render cross-origin deployments.
 */
export const resolveApiAssetUrl = (rawUrl, apiOrigin = API_ORIGIN) => {
  if (!rawUrl || typeof rawUrl !== 'string') return ''
  const trimmed = rawUrl.trim()
  if (trimmed.startsWith('/api/')) {
    return `${String(apiOrigin || '').replace(/\/$/, '')}${trimmed}`
  }
  return trimmed
}

export const TOKEN_STORAGE_KEY = 'eduwisata_cms_token'

export class ApiClientError extends Error {
  constructor({ code = 500, status = 'INTERNAL', message = 'Terjadi kesalahan.', errors = [] }) {
    super(message)
    this.name = 'ApiClientError'
    this.code = code
    this.status = status
    this.errors = errors
  }
}

export const getStoredToken = () => {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || ''
  } catch {
    return ''
  }
}

export const setStoredToken = (token) => {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token)
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
    }
  } catch {
    // Ignore storage failures
  }
}

export const formatApiErrorMessage = (err, fallback = 'Permintaan gagal diproses.') => {
  if (!err) return fallback
  if (Array.isArray(err.errors) && err.errors.length > 0) {
    const details = err.errors
      .map((item) => item.message)
      .filter(Boolean)
      .join(' ')
    if (details) return `${err.message} (${details})`
  }
  return err.message || fallback
}

let unauthorizedListener = null
export const onUnauthorized = (listener) => {
  unauthorizedListener = listener
}

let maintenanceListener = null
export const onMaintenance = (listener) => {
  maintenanceListener = listener
}

export const diagnoseFetchError = async (fetchError, apiBaseUrl = API_BASE_URL, deps = {}) => {
  const nav = deps.navigator ?? (typeof navigator !== 'undefined' ? navigator : undefined)
  const loc = deps.location ?? (typeof window !== 'undefined' ? window.location : undefined)
  const fetchFn = deps.fetch ?? (typeof fetch === 'function' ? fetch : null)
  const probeTimeoutMs = deps.probeTimeoutMs ?? 4000

  if (fetchError?.name === 'AbortError') {
    return {
      code: 0,
      status: 'ABORTED',
      message: 'Permintaan ke server dibatalkan atau melebihi batas waktu.',
    }
  }

  if (nav && nav.onLine === false) {
    return {
      code: 0,
      status: 'NETWORK_OFFLINE',
      message:
        'Gangguan jaringan: perangkat sedang offline. Periksa koneksi internet Anda lalu coba lagi.',
    }
  }

  const currentOrigin = loc?.origin || ''
  let apiOrigin = ''
  try {
    apiOrigin = new URL(apiBaseUrl, currentOrigin || 'http://localhost').origin
  } catch {
    apiOrigin = ''
  }
  const isCrossOrigin = Boolean(currentOrigin && apiOrigin && apiOrigin !== currentOrigin)

  if (isCrossOrigin && fetchFn) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), probeTimeoutMs)
    try {
      await fetchFn(`${apiOrigin}/health`, {
        method: 'GET',
        mode: 'no-cors',
        cache: 'no-store',
        signal: controller.signal,
      })
      return {
        code: 0,
        status: 'CORS_ERROR',
        message: `Diblokir oleh kebijakan CORS browser: server API (${apiOrigin}) aktif dan dapat dijangkau, tetapi origin ${currentOrigin} tidak diizinkan oleh CORS_ORIGINS di backend.`,
      }
    } catch {
      return {
        code: 0,
        status: 'NETWORK_ERROR',
        message: `Gangguan jaringan: gagal menjangkau server backend (${apiOrigin}). Periksa koneksi internet Anda atau pastikan server API sedang aktif.`,
      }
    } finally {
      clearTimeout(timer)
    }
  }

  return {
    code: 0,
    status: 'NETWORK_ERROR',
    message: `Gangguan jaringan: tidak dapat terhubung ke server backend${apiOrigin ? ` (${apiOrigin})` : ''}. Pastikan koneksi internet lancar dan server API berjalan.`,
  }
}

export const apiRequest = async (
  path,
  { method = 'GET', body, headers = {}, isFormData = false } = {},
) => {
  const token = getStoredToken()
  const requestHeaders = { ...headers }

  if (!isFormData && body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json'
  }
  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: requestHeaders,
      body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch (fetchErr) {
    const diagnosis = await diagnoseFetchError(fetchErr, API_BASE_URL)
    throw new ApiClientError(diagnosis)
  }

  let json = null
  try {
    json = await response.json()
  } catch {
    json = null
  }

  if (!response.ok || json?.error) {
    const errObj = json?.error || {}
    if (isMaintenanceErrorPayload(response.status, json) && maintenanceListener) {
      maintenanceListener(extractMaintenanceInfo(json))
    } else if (response.status === 401 && unauthorizedListener) {
      unauthorizedListener()
    }
    throw new ApiClientError({
      code: errObj.code || response.status,
      status: errObj.status || 'INTERNAL',
      message: errObj.message || `HTTP Error ${response.status}`,
      errors: Array.isArray(errObj.errors) ? errObj.errors : [],
    })
  }

  return json?.data
}
