import apiClient from './api'
import { User, Medicine, Reminder, MedicineStock, MedicalReport } from '@/types'

// Auth Services
export const authService = {
  register: async (email: string, password: string, name: string) => {
    const response = await apiClient.post('/auth/register', { email, password, name })
    const { data } = response.data
    if (data.token) {
      localStorage.setItem('authToken', data.token)
    }
    return data
  },

  login: async (email: string, password: string) => {
    const response = await apiClient.post('/auth/login', { email, password })
    const { data } = response.data
    if (data.token) {
      localStorage.setItem('authToken', data.token)
    }
    return data
  },

  logout: () => {
    localStorage.removeItem('authToken')
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await apiClient.get('/auth/me')
    return response.data.data
  },

  updateProfile: async (userData: Partial<User>) => {
    const response = await apiClient.put('/auth/profile', userData)
    return response.data.data
  },
}

// Medicine Services
export const medicineService = {
  getMedicines: async (): Promise<Medicine[]> => {
    const response = await apiClient.get('/medicines')
    return response.data.data || []
  },

  addMedicine: async (medicine: Omit<Medicine, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post('/medicines', medicine)
    return response.data.data
  },

  updateMedicine: async (id: string, medicine: Partial<Medicine>) => {
    const response = await apiClient.put(`/medicines/${id}`, medicine)
    return response.data.data
  },

  deleteMedicine: async (id: string) => {
    await apiClient.delete(`/medicines/${id}`)
  },

  getReminders: async (): Promise<Reminder[]> => {
    const response = await apiClient.get('/medicines/reminders')
    return response.data.data || []
  },

  markReminderAsTaken: async (reminderId: string) => {
    const response = await apiClient.post(`/medicines/reminders/${reminderId}/taken`)
    return response.data.data
  },

  markReminderAsMissed: async (reminderId: string) => {
    const response = await apiClient.post(`/medicines/reminders/${reminderId}/missed`)
    return response.data.data
  },

  getAdherence: async (startDate?: string, endDate?: string) => {
    const response = await apiClient.get('/medicines/adherence', {
      params: { startDate, endDate },
    })
    return response.data.data
  },
}

// Stock Services
export const stockService = {
  getStocks: async (): Promise<MedicineStock[]> => {
    const response = await apiClient.get('/stock')
    return response.data.data || []
  },

  addStock: async (stock: Omit<MedicineStock, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await apiClient.post('/stock', stock)
    return response.data.data
  },

  updateStock: async (id: string, stock: Partial<MedicineStock>) => {
    const response = await apiClient.put(`/stock/${id}`, stock)
    return response.data.data
  },

  deleteStock: async (id: string) => {
    await apiClient.delete(`/stock/${id}`)
  },

  getAlerts: async () => {
    const response = await apiClient.get('/stock/alerts')
    return response.data.data || []
  },

  markAlertAsRead: async (alertId: string) => {
    const response = await apiClient.put(`/stock/alerts/${alertId}/read`)
    return response.data.data
  },
}

// Report Services
export const reportService = {
  getReports: async (): Promise<MedicalReport[]> => {
    const response = await apiClient.get('/reports')
    return response.data.data || []
  },

  uploadReport: async (file: File, reportType: string, reportDate?: string) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('reportType', reportType)
    if (reportDate) formData.append('reportDate', reportDate)

    const response = await apiClient.post('/reports/upload', formData)
    return response.data.data
  },

  analyzeReport: async (reportId: string) => {
    const response = await apiClient.post(`/reports/${reportId}/analyze`)
    return response.data.data
  },

  getAnalysis: async (reportId: string) => {
    const response = await apiClient.get(`/reports/${reportId}/analysis`)
    return response.data.data
  },

  deleteReport: async (id: string) => {
    await apiClient.delete(`/reports/${id}`)
  },
}

// Notification Services
export const notificationService = {
  getNotifications: async () => {
    const response = await apiClient.get('/notifications')
    return response.data.data || []
  },

  markAsRead: async (notificationId: string) => {
    const response = await apiClient.put(`/notifications/${notificationId}/read`)
    return response.data.data
  },

  markAllAsRead: async () => {
    const response = await apiClient.put('/notifications/read-all')
    return response.data.data
  },

  deleteNotification: async (notificationId: string) => {
    await apiClient.delete(`/notifications/${notificationId}`)
  },
}
