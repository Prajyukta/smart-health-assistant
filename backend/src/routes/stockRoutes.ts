import { Router } from 'express'
import stockController from '@/controllers/stockController'

const stockRouter: Router = Router()

stockRouter.post('/', stockController.addStock)
stockRouter.get('/', stockController.getStocks)
stockRouter.put('/:id', stockController.updateStock)
stockRouter.delete('/:id', stockController.deleteStock)

stockRouter.get('/alerts', stockController.getAlerts)
stockRouter.put('/alerts/:id/read', stockController.markAlertAsRead)

export default stockRouter
