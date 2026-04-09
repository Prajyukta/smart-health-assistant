import { Router } from 'express'
import notificationController from '@/controllers/notificationController'

const notificationRouter: Router = Router()

notificationRouter.get('/', notificationController.getNotifications)
notificationRouter.put('/:id/read', notificationController.markAsRead)
notificationRouter.put('/read-all', notificationController.markAllAsRead)
notificationRouter.delete('/:id', notificationController.deleteNotification)

export default notificationRouter
