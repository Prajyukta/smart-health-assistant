import { db } from '@/config/firebase'
import { Medicine, Reminder, Adherence } from '@/types'
import { generateId, getCurrentTimestamp } from '@/utils/helpers'
import { AppError } from '@/middleware/errorHandler'

const withTimeout = async <T>(promise: Promise<T>, ms = 5000): Promise<T> => {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => setTimeout(() => reject(new AppError(503, 'Firestore unreachable. Start Firestore emulator on localhost:8080 or set FIREBASE_SERVICE_ACCOUNT_KEY.')), ms)),
  ])
}

export const medicineService = {
  // Create medicine
  async createMedicine(_userId: string, medicineData: Omit<Medicine, 'id' | 'createdAt' | 'updatedAt'>): Promise<Medicine> {
    const id = generateId()
    const now = getCurrentTimestamp()

    const medicine: Medicine = {
      id,
      ...medicineData,
      createdAt: now,
      updatedAt: now,
    }

    await withTimeout(db.collection('medicines').doc(id).set(medicine))

    // Generate initial reminders for today
    if (medicine.times && medicine.times.length > 0) {
      const today = new Date()
      for (const time of medicine.times) {
        if (!time) continue;
        const [hours, minutes] = time.split(':')
        const scheduledTime = new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate(),
          parseInt(hours || '0', 10),
          parseInt(minutes || '0', 10)
        ).toISOString()

        await this.createReminder(_userId, id, scheduledTime)
      }
    }

    return medicine
  },

  // Get all medicines for user
  async getMedicinesByUserId(userId: string): Promise<Medicine[]> {
    try {
      const snapshot = await withTimeout(
        db.collection('medicines').where('userId', '==', userId).get()
      )
      return snapshot.docs.map(doc => doc.data() as Medicine)
    } catch(e) { return [] }
  },

  // Get medicine by ID
  async getMedicineById(medicineId: string): Promise<Medicine | null> {
    const doc = await withTimeout(db.collection('medicines').doc(medicineId).get())
    if (!doc.exists) return null
    return doc.data() as Medicine
  },

  // Update medicine
  async updateMedicine(medicineId: string, updates: Partial<Medicine>): Promise<Medicine> {
    const medicine = await this.getMedicineById(medicineId)
    if (!medicine) throw new AppError(404, 'Medicine not found')

    const updated = {
      ...medicine,
      ...updates,
      updatedAt: getCurrentTimestamp(),
    }

    await withTimeout(db.collection('medicines').doc(medicineId).update(updated))
    return updated
  },

  // Delete medicine
  async deleteMedicine(medicineId: string): Promise<void> {
    await withTimeout(db.collection('medicines').doc(medicineId).delete())
  },

  // Create reminder
  async createReminder(userId: string, medicineId: string, scheduledTime: string): Promise<Reminder> {
    const id = generateId()
    const now = getCurrentTimestamp()

    const reminder: Reminder = {
      id,
      userId,
      medicineId,
      scheduledTime,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    }

    await withTimeout(db.collection('reminders').doc(id).set(reminder))
    return reminder
  },

  // Get reminders for user
  async getRemindersByUserId(userId: string): Promise<Reminder[]> {
    try {
      const snapshot = await withTimeout(
        db.collection('reminders').where('userId', '==', userId).get()
      )
      const reminders = snapshot.docs.map(doc => doc.data() as Reminder)
      console.log('getReminders for userId', userId, '=>', reminders.length)
      return reminders
    } catch(e) { 
      console.error('getReminders error:', e)
      return [] 
    }
  },

  // Update reminder status
  async updateReminderStatus(reminderId: string, status: string): Promise<Reminder> {
    const doc = await withTimeout(db.collection('reminders').doc(reminderId).get())
    if (!doc.exists) throw new AppError(404, 'Reminder not found')

    const reminder = doc.data() as Reminder
    const updateData: any = {
      status,
      updatedAt: getCurrentTimestamp(),
    }

    if (status === 'taken') {
      updateData.takenAt = getCurrentTimestamp()
    }

    await withTimeout(db.collection('reminders').doc(reminderId).update(updateData))
    return { ...reminder, ...updateData }
  },

  // Create adherence record
  async createAdherence(userId: string, medicineId: string, date: string, taken: number, missed: number, snoozed: number): Promise<Adherence> {
    const id = generateId()
    const adherenceRate = (taken / (taken + missed + snoozed)) * 100

    const adherence: Adherence = {
      id,
      userId,
      medicineId,
      date,
      taken,
      missed,
      snoozed,
      adherenceRate,
      createdAt: getCurrentTimestamp(),
    }

    await db.collection('adherence').doc(id).set(adherence)
    return adherence
  },

  // Get adherence records
  async getAdherenceByUserId(userId: string, startDate?: string, endDate?: string): Promise<Adherence[]> {
    let query: any = db.collection('adherence').where('userId', '==', userId)

    if (startDate) {
      query = query.where('date', '>=', startDate)
    }
    if (endDate) {
      query = query.where('date', '<=', endDate)
    }

    const snapshot = await query.get()
    return snapshot.docs.map((doc: any) => doc.data() as Adherence)
  },
}

export default medicineService
