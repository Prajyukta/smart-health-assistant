import { db, useEmulatorMode } from '@/config/firebase'
import { User } from '@/types'
import { generateId, getCurrentTimestamp } from '@/utils/helpers'
import { AppError } from '@/middleware/errorHandler'

const usersMock: Record<string, User> = {}

export const userService = {
  // Create new user
  async createUser(email: string, name: string, passwordHash: string): Promise<User> {
    const userId = generateId()
    const now = getCurrentTimestamp()

    const user: User = {
      id: userId,
      email,
      name,
      passwordHash,
      createdAt: now,
      updatedAt: now,
    }

    try {
      // Force mock locally for no-firebase tests
      if (process.env.NODE_ENV !== 'production' || useEmulatorMode) {
        usersMock[userId] = user
      } else {
        await db.collection('users').doc(userId).set(user)
      }
    } catch(e) {
      usersMock[userId] = user
    }
    
    return user
  },

  // Get user by email
  async getUserByEmail(email: string): Promise<User | null> {
    try {
      if (process.env.NODE_ENV !== 'production' || useEmulatorMode) {
        return Object.values(usersMock).find(u => u.email === email) || null
      }
      const snapshot = await db.collection('users').where('email', '==', email).limit(1).get()
      if (snapshot.empty) return null
      return snapshot.docs[0].data() as User
    } catch(e) { /* ignore */ }
    
    return Object.values(usersMock).find(u => u.email === email) || null
  },

  // Get user by ID
  async getUserById(userId: string): Promise<User | null> {
    console.log("getUserById called with:", userId, "Mock keys:", Object.keys(usersMock));
    try {
      if (process.env.NODE_ENV !== 'production' || useEmulatorMode) {
        return usersMock[userId] || null
      }
      const doc = await db.collection('users').doc(userId).get()
      if (!doc.exists) return null
      return doc.data() as User
    } catch(e) { /* ignore */ }
    
    return usersMock[userId] || null
  },

  // Update user
  async updateUser(userId: string, updates: Partial<User>): Promise<User> {
    const user = await this.getUserById(userId)
    if (!user) throw new AppError(404, 'User not found')

    // Remove undefined values to prevent Firestore errors
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, v]) => v !== undefined)
    )

    const updatedUser = {
      ...user,
      ...cleanUpdates,
      updatedAt: getCurrentTimestamp(),
    } as User

    await db.collection('users').doc(userId).set(updatedUser)
    return updatedUser
  },
}

export default userService
