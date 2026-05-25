/**
 * API base URL without trailing slash.
 * - Dev (Vite): unset → uses Vite proxy (/api)
 * - Vercel: set VITE_API_URL to your Render backend, e.g. https://codesync-api.onrender.com
 */
export const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

/** Axios base path: full URL in production, relative /api in local dev */
export const API_AXIOS_BASE = API_BASE_URL ? `${API_BASE_URL}/api` : '/api'

/** WebSocket/STOMP base (SockJS). Derived from API URL or current origin in dev. */
export function getWebSocketBaseUrl() {
  if (import.meta.env.VITE_WS_URL) {
    return import.meta.env.VITE_WS_URL.replace(/\/$/, '')
  }
  if (API_BASE_URL) {
    return API_BASE_URL
  }
  if (typeof window !== 'undefined') {
    return window.location.origin
  }
  return ''
}
