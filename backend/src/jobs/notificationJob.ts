import cron from 'node-cron'
import { db } from '../config/firebase'
import { notificationService } from '../services/notificationService'
import { logger } from '../config/logger'

export const startNotificationJob = () => {
  // Run every minute
  cron.schedule('* * * * *', async () => {
    logger.info('Running medicine notification check...')
    try {
      const now = new Date()
      // e.g. "08:30"
      const hours = now.getHours().toString().padStart(2, '0')
      const minutes = now.getMinutes().toString().padStart(2, '0')
      const currentTimeStr = `${hours}:${minutes}`
      
      logger.info(`Current time being checked: ${currentTimeStr}`)
      
      // Get all active medicines
      const medicinesSnapshot = await db
        .collection('medicines')
        .where('isActive', '==', true)
        .get()

      if (medicinesSnapshot.empty) {
        logger.info('No active medicines found.')
        return
      }

      logger.info(`Found ${medicinesSnapshot.docs.length} active medicines.`)

      for (const doc of medicinesSnapshot.docs) {
        const medicine = doc.data()
        // Some systems might call it 'schedule' or 'times'. Assuming 'times' is an array of strings like ["08:30", "15:00"] based on your service code.
        const times = medicine.times || medicine.schedule || []
        
        logger.info(`Medicine ${medicine.name} has times: ${JSON.stringify(times)}`)
        
        // Ensure times is an array, then check if any string matches exactly the currentTimeStr ("14:30")
        // Or if it's an array of objects `[{time: "14:30"}]`, fallback to that check as well
        const scheduledTime = times.find((time: any) => {
          if (typeof time === 'string') return time === currentTimeStr
          if (typeof time === 'object' && time !== null) return time.time === currentTimeStr
          return false
        })
        
        if (scheduledTime) {
          // Time matches, create a notification
          const title = `Time for ${medicine.name}`
          const message = `It's time to take your ${medicine.dosage} of ${medicine.name}.`
          
          await notificationService.createNotification(
            medicine.userId,
            'medicine_reminder',
            title,
            message,
            { medicineId: doc.id }
          )
          
          logger.info(`Notification sent for medicine ${medicine.name} to user ${medicine.userId}`)
        }
      }
    } catch (error) {
      logger.error('Error in notification job:', error)
    }
  })
  logger.info('Notification cron job started')
}
