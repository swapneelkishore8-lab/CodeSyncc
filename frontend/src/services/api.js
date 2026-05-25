import axios from 'axios'
import { API_AXIOS_BASE, API_BASE_URL } from '../config/env.js'

const api = axios.create({
  baseURL: API_AXIOS_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const refreshToken = localStorage.getItem('refreshToken')
        if (refreshToken) {
          const refreshUrl = API_BASE_URL
            ? `${API_BASE_URL}/api/auth/refresh`
            : '/api/auth/refresh'
          const response = await axios.post(refreshUrl, { refreshToken })
          localStorage.setItem('token', response.data.token)
          originalRequest.headers.Authorization = `Bearer ${response.data.token}`
          return api(originalRequest)
        }
      } catch (refreshError) {
        localStorage.removeItem('token')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('user')
        window.location.href = '/login'
      }
    }

    return Promise.reject(error)
  }
)

export default api
