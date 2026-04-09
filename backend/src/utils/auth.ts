import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { TokenPayload } from '@/types'

const getJwtSecret = (): string => process.env.JWT_SECRET || 'your-secret-key'
const getJwtExpiry = (): string => process.env.JWT_EXPIRY || '7d'

export const generateToken = (userId: string, email: string): string => {
  return jwt.sign({ userId, email }, getJwtSecret(), {
    expiresIn: getJwtExpiry(),
  } as jwt.SignOptions)
}

export const verifyToken = (token: string): TokenPayload => {
  return jwt.verify(token, getJwtSecret()) as TokenPayload
}

export const hashPassword = async (password: string): Promise<string> => {
  const salt = await bcrypt.genSalt(10)
  return bcrypt.hash(password, salt)
}

export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash)
}
