import { Request, Response } from 'express'
import { asyncHandler, AppError } from '@/middleware/errorHandler'
import stockService from '@/services/stockService'
import { ApiResponse } from '@/types'

export const stockController = {
  addStock: asyncHandler(async (req: Request, res: Response) => {
    const { medicineId, quantity, unit, expiryDate, purchaseDate, batchNumber } = req.body

    if (!medicineId || !quantity || !expiryDate) {
      throw new AppError(400, 'medicineId, quantity, and expiryDate are required')
    }

    const stock = await stockService.createStock(req.userId!, {
      userId: req.userId!,
      medicineId,
      quantity,
      unit,
      expiryDate,
      purchaseDate,
      batchNumber,
    })

    const response: ApiResponse<any> = {
      success: true,
      data: stock,
    }

    res.status(201).json(response)
  }),

  getStocks: asyncHandler(async (req: Request, res: Response) => {
    const stocks = await stockService.getStockByUserId(req.userId!)

    const response: ApiResponse<any> = {
      success: true,
      data: stocks,
    }

    res.json(response)
  }),

  updateStock: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params
    const updates = req.body

    const stock = await stockService.updateStock(id, updates)

    const response: ApiResponse<any> = {
      success: true,
      data: stock,
    }

    res.json(response)
  }),

  deleteStock: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params
    await stockService.deleteStock(id)

    const response: ApiResponse<null> = {
      success: true,
      message: 'Stock deleted successfully',
    }

    res.json(response)
  }),

  getAlerts: asyncHandler(async (req: Request, res: Response) => {
    const alerts = await stockService.getAlertsByUserId(req.userId!)

    const response: ApiResponse<any> = {
      success: true,
      data: alerts,
    }

    res.json(response)
  }),

  markAlertAsRead: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params

    const alert = await stockService.markAlertAsRead(id)

    const response: ApiResponse<any> = {
      success: true,
      data: alert,
    }

    res.json(response)
  }),
}

export default stockController
