import { Request, Response, NextFunction } from 'express'
import { verifyToken } from '@/utils/auth'
import { AppError } from './errorHandler'

declare global {
  namespace Express {
    interface Request {
      userId?: string
      user?: any
    }
  }
}

export const authMiddleware = (req: Request, _res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]

    if (!token) {
      throw new AppError(401, 'No token provided')
    }

    const decoded = verifyToken(token)
    req.userId = decoded.userId
    next()
  } catch (error) {
    next(new AppError(401, 'Invalid or expired token'))
  }
}
