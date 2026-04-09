import { Request, Response, NextFunction } from 'express'
import { logger } from '@/config/logger'
import { ApiResponse } from '@/types'

export class AppError extends Error {
  public statusCode: number

  constructor(statusCode: number, message: string) {
    super(message)
    this.statusCode = statusCode
    Object.setPrototypeOf(this, new.target.prototype)
  }
}

export const asyncHandler = (fn: Function) => (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(fn(req, res, next)).catch(next)
}

export const errorHandler = (err: any, req: Request, res: Response, _next: NextFunction) => {
  const statusCode = err.statusCode || 500
  const message = err.message || 'Internal Server Error'

  logger.error({
    error: message,
    statusCode,
    path: req.path,
    method: req.method,
    stack: err.stack,
  })

  const response: ApiResponse<null> = {
    success: false,
    message,
    error: process.env.NODE_ENV === 'production' ? 'An error occurred' : message,
  }

  res.status(statusCode).json(response)
}

export const notFoundHandler = (req: Request, res: Response) => {
  const response: ApiResponse<null> = {
    success: false,
    message: `Route ${req.path} not found`,
  }
  res.status(404).json(response)
}
