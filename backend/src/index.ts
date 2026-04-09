import 'dotenv/config' // MUST BE FIRST
import express, { Express, Request, Response } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import pinoHttp from 'pino-http'

// Import middleware and routes
import { logger } from '@/config/logger'
import { authMiddleware } from '@/middleware/authMiddleware'
import {
  errorHandler,
  notFoundHandler,
} from '@/middleware/errorHandler'

// Import routes
import authRoutes from '@/routes/authRoutes'
import medicineRoutes from '@/routes/medicineRoutes'
import stockRoutes from '@/routes/stockRoutes'
import reportRoutes from '@/routes/reportRoutes'
import notificationRoutes from '@/routes/notificationRoutes'
import { startNotificationJob } from '@/jobs/notificationJob'

const app: Express = express()
const PORT = process.env.PORT || 5000

// Trust proxy
app.set('trust proxy', 1)

// Middleware
app.use(helmet())
app.use(pinoHttp({ logger }))

// CORS
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:3000,http://localhost:3001,http://localhost:3002,http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173').split(',')
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)

// Body parser
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ limit: '10mb', extended: true }))

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Routes
app.use('/api/auth', authRoutes)

// Protected routes
app.use('/api/medicines', authMiddleware, medicineRoutes)
app.use('/api/stock', authMiddleware, stockRoutes)
app.use('/api/reports', authMiddleware, reportRoutes)
app.use('/api/notifications', authMiddleware, notificationRoutes)

// Serve static files for uploads
app.use('/uploads', express.static(process.env.UPLOAD_DIR || 'uploads'))

// 404 handler
app.use(notFoundHandler)

// Error handler (must be last)
app.use(errorHandler)

// Start server
app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`)
  
  // Start background jobs
  startNotificationJob()
})

export default app
