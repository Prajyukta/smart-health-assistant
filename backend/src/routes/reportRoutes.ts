import { Router } from 'express'
import reportController from '@/controllers/reportController'
import multer from 'multer'

import fs from 'fs'
import path from 'path'

const reportRouter: Router = Router()
const uploadDir = path.join(process.cwd(), 'uploads')
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, uploadDir)
  },
  filename: function (_req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, uniqueSuffix + '-' + file.originalname)
  }
})

const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760'),
  },
  fileFilter: (_req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'application/pdf']
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('Invalid file type'))
    }
  },
})

reportRouter.post('/upload', upload.single('file'), reportController.uploadReport)
reportRouter.get('/', reportController.getReports)
reportRouter.post('/:id/analyze', reportController.analyzeReport)
reportRouter.get('/:id/analysis', reportController.getAnalysis)
reportRouter.delete('/:id', reportController.deleteReport)

export default reportRouter
