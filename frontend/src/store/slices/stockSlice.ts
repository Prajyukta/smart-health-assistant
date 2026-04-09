import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { MedicineStock, StockAlert } from '@/types'

interface StockState {
  stocks: MedicineStock[]
  alerts: StockAlert[]
  loading: boolean
  error: string | null
}

const initialState: StockState = {
  stocks: [],
  alerts: [],
  loading: false,
  error: null,
}

const stockSlice = createSlice({
  name: 'stock',
  initialState,
  reducers: {
    setLoading: (state: StockState, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setStocks: (state: StockState, action: PayloadAction<MedicineStock[]>) => {
      state.stocks = action.payload
      state.loading = false
    },
    addStock: (state: StockState, action: PayloadAction<MedicineStock>) => {
      state.stocks.push(action.payload)
    },
    updateStock: (state: StockState, action: PayloadAction<MedicineStock>) => {
      const index = state.stocks.findIndex((s: MedicineStock) => s.id === action.payload.id)
      if (index !== -1) {
        state.stocks[index] = action.payload
      }
    },
    deleteStock: (state: StockState, action: PayloadAction<string>) => {
      state.stocks = state.stocks.filter((s: MedicineStock) => s.id !== action.payload)
    },
    setAlerts: (state: StockState, action: PayloadAction<StockAlert[]>) => {
      state.alerts = action.payload
    },
    addAlert: (state: StockState, action: PayloadAction<StockAlert>) => {
      state.alerts.push(action.payload)
    },
    markAlertAsRead: (state: StockState, action: PayloadAction<string>) => {
      const alert = state.alerts.find((a: StockAlert) => a.id === action.payload)
      if (alert) {
        alert.isRead = true
      }
    },
    setError: (state: StockState, action: PayloadAction<string>) => {
      state.error = action.payload
      state.loading = false
    },
    clearError: (state: StockState) => {
      state.error = null
    },
  },
})

export const {
  setLoading,
  setStocks,
  addStock,
  updateStock,
  deleteStock,
  setAlerts,
  addAlert,
  markAlertAsRead,
  setError,
  clearError,
} = stockSlice.actions
export default stockSlice.reducer
