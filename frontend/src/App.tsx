import { FC, useEffect, useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useAppSelector, useAppDispatch } from './hooks/useRedux'
import { setUser, logout } from './store/slices/authSlice'
import { authService } from './services'
import type { RootState } from './store'

// Screens
import LoginScreen from './screens/auth/LoginScreen'
import RegisterScreen from './screens/auth/RegisterScreen'
import DashboardScreen from './screens/dashboard/DashboardScreen'
import MedicinesScreen from './screens/medicines/MedicinesScreen'
import AddMedicineScreen from './screens/medicines/AddMedicineScreen'
import StockTrackerScreen from './screens/stock/StockTrackerScreen'
import ReportsScreen from './screens/reports/ReportsScreen'
import AnalyzeReportScreen from './screens/reports/AnalyzeReportScreen'
import ProfileScreen from './screens/profile/ProfileScreen'

// Components
import ProtectedRoute from './components/common/ProtectedRoute'
import Layout from './components/common/Layout'
import { Toaster } from 'react-hot-toast'

const App: FC = () => {
  const { isAuthenticated } = useAppSelector((state: RootState) => state.auth)
  const dispatch = useAppDispatch()
  const [isInitializing, setIsInitializing] = useState(true)

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('authToken')
      if (token) {
        const timeoutMs = 8000
        try {
          const user = await Promise.race([
            authService.getCurrentUser(),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Auth check timed out')), timeoutMs)),
          ])
          dispatch(setUser(user as any))
        } catch (error) {
          console.error("Auth check failed:", error)
          dispatch(logout())
        } finally {
          setIsInitializing(false)
        }
        return
      }
      setIsInitializing(false)
    }
    
    initAuth()
  }, [dispatch])

  if (isInitializing) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <>
    <Toaster position="top-right" />
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/register" element={<RegisterScreen />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute isAuthenticated={isAuthenticated} />}>
          <Route element={<Layout />}>
            <Route path="/" element={<DashboardScreen />} />
            <Route path="/medicines" element={<MedicinesScreen />} />
            <Route path="/medicines/add" element={<AddMedicineScreen />} />
            <Route path="/medicines/:id/edit" element={<AddMedicineScreen />} />
            <Route path="/stock" element={<StockTrackerScreen />} />
            <Route path="/reports" element={<ReportsScreen />} />
            <Route path="/reports/analyze" element={<AnalyzeReportScreen />} />
            <Route path="/profile" element={<ProfileScreen />} />
          </Route>
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
    </>
  )
}

export default App
