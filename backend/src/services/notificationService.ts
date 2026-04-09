import { db } from '@/config/firebase'
import { Notification } from '@/types'
import { generateId, getCurrentTimestamp } from '@/utils/helpers'
import { AppError } from '@/middleware/errorHandler'

export const notificationService = {
  // Create notification
  async createNotification(userId: string, type: string, title: string, message: string, data?: any): Promise<Notification> {
    const id = generateId()

    const notification: Notification = {
      id,
      userId,
      type: type as any,
      title,
      message,
      data,
      isRead: false,
      createdAt: getCurrentTimestamp(),
    }

    await db.collection('notifications').doc(id).set(notification)
    return notification
  },

  // Get notifications for user
  async getNotificationsByUserId(userId: string, limit: number = 50): Promise<Notification[]> {
    try {
      const snapshot = await db
        .collection('notifications')
        .where('userId', '==', userId)
        .get()

      const notifications = snapshot.docs.map(doc => doc.data() as Notification)
      // Sort in memory to avoid missing composite index error
      notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      
      return notifications.slice(0, limit)
    } catch(e) { 
      console.error('Error fetching notifications:', e)
      return [] 
    }
  },

  // Mark as read
  async markAsRead(notificationId: string): Promise<Notification> {
    const doc = await db.collection('notifications').doc(notificationId).get()
    if (!doc.exists) throw new AppError(404, 'Notification not found')

    const notification = doc.data() as Notification
    await db.collection('notifications').doc(notificationId).update({ isRead: true })
    return { ...notification, isRead: true }
  },

  // Mark all as read
  async markAllAsRead(userId: string): Promise<void> {
    const snapshot = await db.collection('notifications')
      .where('userId', '==', userId)
      .get()

    const batch = db.batch()
    snapshot.docs.forEach(doc => {
      const notification = doc.data() as Notification
      if (notification.isRead === false) {
        batch.update(doc.ref, { isRead: true })
      }
    })

    await batch.commit()
  },

  // Delete notification
  async deleteNotification(notificationId: string): Promise<void> {
    await db.collection('notifications').doc(notificationId).delete()
  },
}

export default notificationService
