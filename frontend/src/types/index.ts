// User types
export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other';
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

// Medicine types
export interface Medicine {
  id: string;
  userId: string;
  name: string;
  dosage: string; // e.g., "500mg", "2 tablets"
  frequency: 'daily' | 'weekly' | 'custom';
  times: string[]; // e.g., ["09:00", "18:00"]
  purpose?: string; // why taking the medicine
  sideEffects?: string;
  notes?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Reminder {
  id: string;
  medicineId: string;
  userId: string;
  scheduledTime: string; // ISO format
  status: 'pending' | 'taken' | 'missed' | 'snoozed';
  takenAt?: string;
  snoozedUntil?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Adherence {
  id: string;
  userId: string;
  medicineId: string;
  date: string; // YYYY-MM-DD
  taken: number;
  missed: number;
  snoozed: number;
  adherenceRate: number; // percentage
  createdAt: string;
}

// Stock types
export interface MedicineStock {
  id: string;
  medicineId: string;
  userId: string;
  quantity: number;
  unit: string; // "tablets", "ml", "grams", etc.
  expiryDate: string; // YYYY-MM-DD
  purchaseDate: string; // YYYY-MM-DD
  cost?: number;
  batchNumber?: string;
  storageConditions?: string; // "Room temperature", "Refrigerate", etc.
  createdAt: string;
  updatedAt: string;
}

export interface StockAlert {
  id: string;
  userId: string;
  medicineId: string;
  type: 'low_stock' | 'expiry_approaching' | 'expired';
  message: string;
  daysRemaining?: number;
  isRead: boolean;
  createdAt: string;
}

// Report types
export interface MedicalReport {
  id: string;
  userId: string;
  fileName: string;
  fileUrl: string;
  reportType: 'blood_test' | 'urine_test' | 'xray' | 'general';
  uploadDate: string;
  reportDate?: string;
  extractedText?: string;
  analyzed: boolean;
  analysis?: ReportAnalysis;
  createdAt: string;
  updatedAt: string;
}

export interface ReportAnalysis {
  id: string;
  reportId: string;
  parameters: HealthParameter[];
  summary: string;
  recommendations: string[];
  concerns: string[];
  disclaimer: string;
  analyzedAt: string;
}

export interface HealthParameter {
  name: string; // "Hemoglobin", "Vitamin D", etc.
  value: number;
  unit: string; // "g/dL", "ng/mL", etc.
  normalRange: {
    min: number;
    max: number;
  };
  status: 'normal' | 'low' | 'high';
  explanation: string;
  suggestions?: string[];
}

// Notification types
export interface Notification {
  id: string;
  userId: string;
  type: 'medicine_reminder' | 'stock_alert' | 'report_ready' | 'general';
  title: string;
  message: string;
  data?: any;
  isRead: boolean;
  createdAt: string;
}
