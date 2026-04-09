import { Router } from 'express'
import medicineController from '@/controllers/medicineController'

const medicineRouter: Router = Router()

medicineRouter.post('/', medicineController.addMedicine)
medicineRouter.get('/', medicineController.getMedicines)
medicineRouter.put('/:id', medicineController.updateMedicine)
medicineRouter.delete('/:id', medicineController.deleteMedicine)

medicineRouter.get('/reminders', medicineController.getReminders)
medicineRouter.post('/reminders/:reminderId/taken', medicineController.markReminderAsTaken)
medicineRouter.post('/reminders/:reminderId/missed', medicineController.markReminderAsMissed)

medicineRouter.get('/adherence', medicineController.getAdherence)

export default medicineRouter
