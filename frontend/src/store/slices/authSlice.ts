import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { AuthState, User } from '@/types'

const initialState: AuthState = {
  user: null,
  loading: false,
  error: null,
  isAuthenticated: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setLoading: (state: AuthState, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setUser: (state: AuthState, action: PayloadAction<User>) => {
      state.user = action.payload
      state.isAuthenticated = true
      state.loading = false
      state.error = null
    },
    setError: (state: AuthState, action: PayloadAction<string>) => {
      state.error = action.payload
      state.loading = false
    },
    logout: (state: AuthState) => {
      state.user = null
      state.isAuthenticated = false
      state.error = null
      state.loading = false
    },
    clearError: (state: AuthState) => {
      state.error = null
    },
  },
})

export const { setLoading, setUser, setError, logout, clearError } = authSlice.actions
export default authSlice.reducer
