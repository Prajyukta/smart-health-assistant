import { Router } from 'express'
import authController from '@/controllers/authController'
import { authMiddleware } from '@/middleware/authMiddleware'

const authRouter: Router = Router()

authRouter.post('/register', authController.register)
authRouter.post('/login', authController.login)
authRouter.get('/me', authMiddleware, authController.getCurrentUser)
authRouter.put('/profile', authMiddleware, authController.updateProfile)

export default authRouter
