import { db } from '@/config/firebase'
import { MedicineStock, StockAlert } from '@/types'
import { generateId, getCurrentTimestamp, daysUntilExpiry, isExpired } from '@/utils/helpers'
import { AppError } from '@/middleware/errorHandler'

const withTimeout = async <T>(promise: Promise<T>, ms = 5000): Promise<T> => {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => setTimeout(() => reject(new AppError(503, 'Firestore unreachable. Start Firestore emulator on localhost:8080 or set FIREBASE_SERVICE_ACCOUNT_KEY.')), ms)),
  ])
}

export const stockService = {
  // Create stock record
  async createStock(userId: string, stockData: Omit<MedicineStock, 'id' | 'createdAt' | 'updatedAt'>): Promise<MedicineStock> {
    const id = generateId()
    const now = getCurrentTimestamp()

    const stock: MedicineStock = {
      id,
      ...stockData,
      createdAt: now,
      updatedAt: now,
    }

    await withTimeout(db.collection('stock').doc(id).set(stock))

    // Create alerts if needed
    await this.checkAndCreateAlerts(userId, id, stock)

    return stock
  },

  // Get all stocks for user
  async getStockByUserId(userId: string): Promise<MedicineStock[]> {
    try {
      const snapshot = await withTimeout(
        db.collection('stock').where('userId', '==', userId).get()
      )
      return snapshot.docs.map(doc => doc.data() as MedicineStock)
    } catch(e) { return [] }
  },

  // Update stock
  async updateStock(stockId: string, updates: Partial<MedicineStock>): Promise<MedicineStock> {
    const doc = await withTimeout(db.collection('stock').doc(stockId).get())
    if (!doc.exists) throw new AppError(404, 'Stock not found')

    const stock = doc.data() as MedicineStock
    const updated = {
      ...stock,
      ...updates,
      updatedAt: getCurrentTimestamp(),
    }

    await withTimeout(db.collection('stock').doc(stockId).update(updated))
    return updated
  },

  // Delete stock
  async deleteStock(stockId: string): Promise<void> {
    await withTimeout(db.collection('stock').doc(stockId).delete())
  },

  // Check and create alerts
  async checkAndCreateAlerts(userId: string, _stockId: string, stock: MedicineStock): Promise<void> {
    const daysToExpiry = daysUntilExpiry(stock.expiryDate)

    if (isExpired(stock.expiryDate)) {
      await this.createAlert(userId, stock.medicineId, 'expired', `Medicine has expired`, 0)
    } else if (daysToExpiry <= 30) {
      await this.createAlert(userId, stock.medicineId, 'expiry_approaching', `Medicine expires in ${daysToExpiry} days`, daysToExpiry)
    }

    // Low stock alert (example: if quantity less than 10)
    if (stock.quantity < 10) {
      await this.createAlert(userId, stock.medicineId, 'low_stock', `Stock is running low (${stock.quantity} ${stock.unit} remaining)`, stock.quantity)
    }
  },

  // Create alert
  async createAlert(userId: string, medicineId: string, type: string, message: string, quantity?: number): Promise<StockAlert> {
    const id = generateId()

    const alert: StockAlert = {
      id,
      userId,
      medicineId,
      type: type as any,
      message,
      daysRemaining: type === 'expiry_approaching' ? quantity : undefined,
      isRead: false,
      createdAt: getCurrentTimestamp(),
    }

    await withTimeout(db.collection('alerts').doc(id).set(alert))
    return alert
  },

  // Get alerts for user
  async getAlertsByUserId(userId: string): Promise<StockAlert[]> {
    try {
      const snapshot = await withTimeout(
        db.collection('alerts').where('userId', '==', userId).get()
      )
      return snapshot.docs.map(doc => doc.data() as StockAlert)
    } catch(e) { return [] }
  },

  // Mark alert as read
  async markAlertAsRead(alertId: string): Promise<StockAlert> {
    const doc = await withTimeout(db.collection('alerts').doc(alertId).get())
    if (!doc.exists) throw new AppError(404, 'Alert not found')

    const alert = doc.data() as StockAlert
    await withTimeout(db.collection('alerts').doc(alertId).update({ isRead: true }))
    return { ...alert, isRead: true }
  },
}

export default stockService
