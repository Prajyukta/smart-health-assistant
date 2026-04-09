import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { MedicalReport, ReportAnalysis } from '@/types'

interface ReportState {
  reports: MedicalReport[]
  currentAnalysis: ReportAnalysis | null
  loading: boolean
  error: string | null
  uploadProgress: number
}

const initialState: ReportState = {
  reports: [],
  currentAnalysis: null,
  loading: false,
  error: null,
  uploadProgress: 0,
}

const reportSlice = createSlice({
  name: 'report',
  initialState,
  reducers: {
    setLoading: (state: ReportState, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setReports: (state: ReportState, action: PayloadAction<MedicalReport[]>) => {
      state.reports = action.payload
      state.loading = false
    },
    addReport: (state: ReportState, action: PayloadAction<MedicalReport>) => {
      state.reports.push(action.payload)
    },
    updateReport: (state: ReportState, action: PayloadAction<MedicalReport>) => {
      const index = state.reports.findIndex((r: MedicalReport) => r.id === action.payload.id)
      if (index !== -1) {
        state.reports[index] = action.payload
      }
    },
    deleteReport: (state: ReportState, action: PayloadAction<string>) => {
      state.reports = state.reports.filter((r: MedicalReport) => r.id !== action.payload)
    },
    setCurrentAnalysis: (state: ReportState, action: PayloadAction<ReportAnalysis | null>) => {
      state.currentAnalysis = action.payload
    },
    setUploadProgress: (state: ReportState, action: PayloadAction<number>) => {
      state.uploadProgress = action.payload
    },
    setError: (state: ReportState, action: PayloadAction<string>) => {
      state.error = action.payload
      state.loading = false
    },
    clearError: (state: ReportState) => {
      state.error = null
    },
  },
})

export const {
  setLoading,
  setReports,
  addReport,
  updateReport,
  deleteReport,
  setCurrentAnalysis,
  setUploadProgress,
  setError,
  clearError,
} = reportSlice.actions
export default reportSlice.reducer
