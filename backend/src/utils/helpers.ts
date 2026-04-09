import { v4 as uuidv4 } from 'uuid'

export const generateId = (): string => uuidv4()

export const getCurrentTimestamp = (): string => new Date().toISOString()

export const getPreviousDate = (days: number): string => {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return date.toISOString().split('T')[0]
}

export const getDateString = (): string => new Date().toISOString().split('T')[0]

export const daysUntilExpiry = (expiryDate: string): number => {
  const expiry = new Date(expiryDate)
  const today = new Date()
  const diff = expiry.getTime() - today.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export const isExpired = (expiryDate: string): boolean => {
  return daysUntilExpiry(expiryDate) < 0
}
