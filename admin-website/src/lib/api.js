export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'
export const ADMIN_TOKEN_KEY = 'sc_admin_token_v1'

export function resolveImageUrl(url) {
  if (!url) return '/images/pro-rain-black.png'
  if (url.startsWith('/uploads')) return `${API_BASE}${url}`
  return url
}

export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem(ADMIN_TOKEN_KEY)
  const headers = { ...(options.headers || {}) }

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`)
  }
  return data
}
