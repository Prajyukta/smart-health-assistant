// User types
export interface User {
  id: string
  email: string
  name: string
  phone?: string
  dateOfBirth?: string
  gender?: 'male' | 'female' | 'other'
  passwordHash: string
  createdAt: string
  updatedAt: string
}

// Medicine types
export interface Medicine {
  id: string
  userId: string
  name: string
  dosage: string
  frequency: 'daily' | 'weekly' | 'custom'
  times: string[]
  purpose?: string
  sideEffects?: string
  notes?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface Reminder {
  id: string
  medicineId: string
  userId: string
  scheduledTime: string
  status: 'pending' | 'taken' | 'missed' | 'snoozed'
  takenAt?: string
  snoozedUntil?: string
  createdAt: string
  updatedAt: string
}

export interface Adherence {
  id: string
  userId: string
  medicineId: string
  date: string
  taken: number
  missed: number
  snoozed: number
  adherenceRate: number
  createdAt: string
}

// Stock types
export interface MedicineStock {
  id: string
  medicineId: string
  userId: string
  quantity: number
  unit: string
  expiryDate: string
  purchaseDate: string
  cost?: number
  batchNumber?: string
  storageConditions?: string
  createdAt: string
  updatedAt: string
}

export interface StockAlert {
  id: string
  userId: string
  medicineId: string
  type: 'low_stock' | 'expiry_approaching' | 'expired'
  message: string
  daysRemaining?: number
  isRead: boolean
  createdAt: string
}

// Report types
export interface MedicalReport {
  id: string
  userId: string
  fileName: string
  fileUrl: string
  reportType: 'blood_test' | 'urine_test' | 'xray' | 'general'
  uploadDate: string
  reportDate?: string
  extractedText?: string
  analyzed: boolean
  analysis?: ReportAnalysis
  createdAt: string
  updatedAt: string
}

export interface ReportAnalysis {
  id: string
  reportId: string
  parameters: HealthParameter[]
  summary: string
  recommendations: string[]
  concerns: string[]
  disclaimer: string
  analyzedAt: string
}

export interface HealthParameter {
  name: string
  value: number
  unit: string
  normalRange: {
    min: number
    max: number
  }
  status: 'normal' | 'low' | 'high'
  explanation: string
  suggestions?: string[]
}

// Request types
export interface AuthRequest {
  email: string
  password: string
}

export interface RegisterRequest extends AuthRequest {
  name: string
}

export interface TokenPayload {
  userId: string
  email: string
  iat: number
  exp: number
}

export interface Notification {
  id: string
  userId: string
  type: 'reminder' | 'alert' | 'system' | string
  title: string
  message: string
  data?: any
  isRead: boolean
  createdAt: string
}

// API Response types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
  error?: string
}
