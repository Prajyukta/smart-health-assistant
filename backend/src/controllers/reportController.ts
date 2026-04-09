import { Request, Response } from 'express'
import { asyncHandler, AppError } from '@/middleware/errorHandler'
import reportService from '@/services/reportService'
import { ApiResponse } from '@/types'

export const reportController = {
  uploadReport: asyncHandler(async (req: Request, res: Response) => {
    if (!req.file) {
      throw new AppError(400, 'File is required')
    }

    const { reportType, reportDate } = req.body

    if (!reportType) {
      throw new AppError(400, 'Report type is required')
    }

    const report = await reportService.uploadReport(req.userId!, req.file, reportType, reportDate)

    const response: ApiResponse<any> = {
      success: true,
      data: report,
    }

    res.status(201).json(response)
  }),

  getReports: asyncHandler(async (req: Request, res: Response) => {
    const reports = await reportService.getReportsByUserId(req.userId!)

    const response: ApiResponse<any> = {
      success: true,
      data: reports,
    }

    res.json(response)
  }),

  analyzeReport: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params

    const analysis = await reportService.analyzeReport(id)

    const response: ApiResponse<any> = {
      success: true,
      data: analysis,
    }

    res.json(response)
  }),

  getAnalysis: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params

    const analysis = await reportService.getAnalysis(id)

    if (!analysis) {
      throw new AppError(404, 'Analysis not found')
    }

    const response: ApiResponse<any> = {
      success: true,
      data: analysis,
    }

    res.json(response)
  }),

  deleteReport: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params

    await reportService.deleteReport(id)

    const response: ApiResponse<null> = {
      success: true,
      message: 'Report deleted successfully',
    }

    res.json(response)
  }),
}

export default reportController
