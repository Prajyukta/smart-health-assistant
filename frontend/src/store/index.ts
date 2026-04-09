import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import medicineReducer from './slices/medicineSlice'
import stockReducer from './slices/stockSlice'
import reportReducer from './slices/reportSlice'
import notificationReducer from './slices/notificationSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    medicine: medicineReducer,
    stock: stockReducer,
    report: reportReducer,
    notification: notificationReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

export default store
