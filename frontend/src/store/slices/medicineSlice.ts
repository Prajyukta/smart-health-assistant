import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Medicine, Reminder, Adherence } from '@/types'

interface MedicineState {
  medicines: Medicine[]
  reminders: Reminder[]
  adherence: Adherence[]
  loading: boolean
  error: string | null
  selectedMedicine: Medicine | null
}

const initialState: MedicineState = {
  medicines: [],
  reminders: [],
  adherence: [],
  loading: false,
  error: null,
  selectedMedicine: null,
}

const medicineSlice = createSlice({
  name: 'medicine',
  initialState,
  reducers: {
    setLoading: (state: MedicineState, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setMedicines: (state: MedicineState, action: PayloadAction<Medicine[]>) => {
      state.medicines = action.payload
      state.loading = false
    },
    addMedicine: (state: MedicineState, action: PayloadAction<Medicine>) => {
      state.medicines.push(action.payload)
    },
    updateMedicine: (state: MedicineState, action: PayloadAction<Medicine>) => {
      const index = state.medicines.findIndex((m: Medicine) => m.id === action.payload.id)
      if (index !== -1) {
        state.medicines[index] = action.payload
      }
    },
    deleteMedicine: (state: MedicineState, action: PayloadAction<string>) => {
      state.medicines = state.medicines.filter((m: Medicine) => m.id !== action.payload)
    },
    setReminders: (state: MedicineState, action: PayloadAction<Reminder[]>) => {
      state.reminders = action.payload
    },
    addReminder: (state: MedicineState, action: PayloadAction<Reminder>) => {
      state.reminders.push(action.payload)
    },
    updateReminder: (state: MedicineState, action: PayloadAction<Reminder>) => {
      const index = state.reminders.findIndex((r: Reminder) => r.id === action.payload.id)
      if (index !== -1) {
        state.reminders[index] = action.payload
      }
    },
    setAdherence: (state: MedicineState, action: PayloadAction<Adherence[]>) => {
      state.adherence = action.payload
    },
    setError: (state: MedicineState, action: PayloadAction<string>) => {
      state.error = action.payload
      state.loading = false
    },
    setSelectedMedicine: (state: MedicineState, action: PayloadAction<Medicine | null>) => {
      state.selectedMedicine = action.payload
    },
    clearError: (state: MedicineState) => {
      state.error = null
    },
  },
})

export const {
  setLoading,
  setMedicines,
  addMedicine,
  updateMedicine,
  deleteMedicine,
  setReminders,
  addReminder,
  updateReminder,
  setAdherence,
  setError,
  setSelectedMedicine,
  clearError,
} = medicineSlice.actions
export default medicineSlice.reducer
