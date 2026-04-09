import { Request, Response } from 'express'
import { asyncHandler, AppError } from '@/middleware/errorHandler'
import { generateToken, hashPassword, comparePassword } from '@/utils/auth'
import userService from '@/services/userService'
import { ApiResponse } from '@/types'

export const authController = {
  register: asyncHandler(async (req: Request, res: Response) => {
    const { email, password, name } = req.body

    if (!email || !password || !name) {
      throw new AppError(400, 'Email, password, and name are required')
    }

    const existingUser = await userService.getUserByEmail(email)
    if (existingUser) {
      throw new AppError(409, 'Email already registered')
    }

    const passwordHash = await hashPassword(password)
    const user = await userService.createUser(email, name, passwordHash)

    const token = generateToken(user.id, user.email)

    const response: ApiResponse<any> = {
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
        token,
      },
    }

    res.status(201).json(response)
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body

    if (!email || !password) {
      throw new AppError(400, 'Email and password are required')
    }

    const user = await userService.getUserByEmail(email)
    if (!user) {
      throw new AppError(401, 'Invalid credentials')
    }

    const isPasswordValid = await comparePassword(password, user.passwordHash)
    if (!isPasswordValid) {
      throw new AppError(401, 'Invalid credentials')
    }

    const token = generateToken(user.id, user.email)

    const response: ApiResponse<any> = {
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          phone: user.phone,
          gender: user.gender,
          dateOfBirth: user.dateOfBirth,
          createdAt: user.createdAt,
        },
        token,
      },
    }

    res.json(response)
  }),

  getCurrentUser: asyncHandler(async (req: Request, res: Response) => {
    const user = await userService.getUserById(req.userId!)

    if (!user) {
      throw new AppError(404, 'User not found')
    }

    const response: ApiResponse<any> = {
      success: true,
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        gender: user.gender,
        dateOfBirth: user.dateOfBirth,
        createdAt: user.createdAt,
      },
    }

    res.json(response)
  }),

  updateProfile: asyncHandler(async (req: Request, res: Response) => {
    const { name, phone, gender, dateOfBirth } = req.body

    const updated = await userService.updateUser(req.userId!, {
      name: name || undefined,
      phone: phone || undefined,
      gender: gender || undefined,
      dateOfBirth: dateOfBirth || undefined,
    })

    const response: ApiResponse<any> = {
      success: true,
      data: {
        id: updated.id,
        email: updated.email,
        name: updated.name,
        phone: updated.phone,
        gender: updated.gender,
        dateOfBirth: updated.dateOfBirth,
        createdAt: updated.createdAt,
      },
    }

    res.json(response)
  }),
}

export default authController
