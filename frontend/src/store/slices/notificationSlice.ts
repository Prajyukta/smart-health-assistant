import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Notification } from '@/types'

interface NotificationState {
  notifications: Notification[]
  unreadCount: number
}

const initialState: NotificationState = {
  notifications: [],
  unreadCount: 0,
}

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    setNotifications: (state: NotificationState, action: PayloadAction<Notification[]>) => {
      state.notifications = action.payload
      state.unreadCount = action.payload.filter((n: Notification) => !n.isRead).length
    },
    addNotification: (state: NotificationState, action: PayloadAction<Notification>) => {
      state.notifications.unshift(action.payload)
      if (!action.payload.isRead) {
        state.unreadCount++
      }
    },
    markAsRead: (state: NotificationState, action: PayloadAction<string>) => {
      const notification = state.notifications.find((n: Notification) => n.id === action.payload)
      if (notification && !notification.isRead) {
        notification.isRead = true
        state.unreadCount--
      }
    },
    markAllAsRead: (state: NotificationState) => {
      state.notifications.forEach((n: Notification) => (n.isRead = true))
      state.unreadCount = 0
    },
    removeNotification: (state: NotificationState, action: PayloadAction<string>) => {
      const notification = state.notifications.find((n: Notification) => n.id === action.payload)
      if (notification && !notification.isRead) {
        state.unreadCount--
      }
      state.notifications = state.notifications.filter((n: Notification) => n.id !== action.payload)
    },
  },
})

export const {
  setNotifications,
  addNotification,
  markAsRead,
  markAllAsRead,
  removeNotification,
} = notificationSlice.actions
export default notificationSlice.reducer
