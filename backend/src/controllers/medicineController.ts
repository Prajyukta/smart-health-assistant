import { Request, Response } from 'express'
import { asyncHandler, AppError } from '@/middleware/errorHandler'
import medicineService from '@/services/medicineService'
import { ApiResponse } from '@/types'

export const medicineController = {
  addMedicine: asyncHandler(async (req: Request, res: Response) => {
    const { name, dosage, frequency, times, purpose, sideEffects, notes } = req.body

    if (!name || !dosage) {
      throw new AppError(400, 'Name and dosage are required')
    }

    const medicine = await medicineService.createMedicine(req.userId!, {
      userId: req.userId!,
      name,
      dosage,
      frequency,
      times,
      purpose,
      sideEffects,
      notes,
      isActive: true,
    })

    const response: ApiResponse<any> = {
      success: true,
      data: medicine,
    }

    res.status(201).json(response)
  }),

  getMedicines: asyncHandler(async (req: Request, res: Response) => {
    const medicines = await medicineService.getMedicinesByUserId(req.userId!)

    const response: ApiResponse<any> = {
      success: true,
      data: medicines,
    }

    res.json(response)
  }),

  updateMedicine: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params
    const updates = req.body

    const medicine = await medicineService.updateMedicine(id, updates)

    const response: ApiResponse<any> = {
      success: true,
      data: medicine,
    }

    res.json(response)
  }),

  deleteMedicine: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params
    await medicineService.deleteMedicine(id)

    const response: ApiResponse<null> = {
      success: true,
      message: 'Medicine deleted successfully',
    }

    res.json(response)
  }),

  getReminders: asyncHandler(async (req: Request, res: Response) => {
    const reminders = await medicineService.getRemindersByUserId(req.userId!)

    const response: ApiResponse<any> = {
      success: true,
      data: reminders,
    }

    res.json(response)
  }),

  markReminderAsTaken: asyncHandler(async (req: Request, res: Response) => {
    const { reminderId } = req.params

    const reminder = await medicineService.updateReminderStatus(reminderId, 'taken')

    const response: ApiResponse<any> = {
      success: true,
      data: reminder,
    }

    res.json(response)
  }),

  markReminderAsMissed: asyncHandler(async (req: Request, res: Response) => {
    const { reminderId } = req.params

    const reminder = await medicineService.updateReminderStatus(reminderId, 'missed')

    const response: ApiResponse<any> = {
      success: true,
      data: reminder,
    }

    res.json(response)
  }),

  getAdherence: asyncHandler(async (req: Request, res: Response) => {
    const { startDate, endDate } = req.query

    const adherence = await medicineService.getAdherenceByUserId(
      req.userId!,
      startDate as string,
      endDate as string
    )

    const response: ApiResponse<any> = {
      success: true,
      data: adherence,
    }

    res.json(response)
  }),
}

export default medicineController
