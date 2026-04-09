import axios, { AxiosInstance, AxiosError } from 'axios'
import { store } from '@/store'
import { logout } from '@/store/slices/authSlice'

declare global {
  interface ImportMeta {
    env: {
      VITE_API_BASE_URL?: string
      [key: string]: string | undefined
    }
  }
}

const rawBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
// Ensure the API base includes /api prefix even if the env only provides the origin
const API_BASE_URL = rawBase.endsWith('/api') || rawBase.includes('/api/')
  ? rawBase
  : `${rawBase.replace(/\/$/, '')}/api`

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  // Prevent hanging spinners by enforcing a sane network timeout (raised for slow dev backends)
  timeout: 30000,
})

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken')
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    if (config.data instanceof FormData && config.headers) {
      // Let the browser set the boundary for multipart requests
      if (typeof (config.headers as any).delete === 'function') {
        ;(config.headers as any).delete('Content-Type')
      } else {
        delete config.headers['Content-Type']
      }
    }
    
    return config
  },
  (error: AxiosError) => Promise.reject(error)
)

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      store.dispatch(logout())
      localStorage.removeItem('authToken')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default apiClient
