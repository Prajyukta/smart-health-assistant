import { Request, Response } from 'express'
import { asyncHandler } from '@/middleware/errorHandler'
import notificationService from '@/services/notificationService'
import { ApiResponse } from '@/types'

export const notificationController = {
  getNotifications: asyncHandler(async (req: Request, res: Response) => {
    const limit = Math.min(parseInt(req.query.limit as string) || 50, 100)

    const notifications = await notificationService.getNotificationsByUserId(req.userId!, limit)

    const response: ApiResponse<any> = {
      success: true,
      data: notifications,
    }

    res.json(response)
  }),

  markAsRead: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params

    const notification = await notificationService.markAsRead(id)

    const response: ApiResponse<any> = {
      success: true,
      data: notification,
    }

    res.json(response)
  }),

  markAllAsRead: asyncHandler(async (req: Request, res: Response) => {
    await notificationService.markAllAsRead(req.userId!)

    const response: ApiResponse<null> = {
      success: true,
      message: 'All notifications marked as read',
    }

    res.json(response)
  }),

  deleteNotification: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params

    await notificationService.deleteNotification(id)

    const response: ApiResponse<null> = {
      success: true,
      message: 'Notification deleted successfully',
    }

    res.json(response)
  }),
}

export default notificationController
