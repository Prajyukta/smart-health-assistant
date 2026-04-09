import { FC, useEffect, useState } from 'react'
import { useAppSelector, useAppDispatch } from '@/hooks/useRedux'
import { stockService } from '@/services'
import { setStocks, setAlerts, updateStock, deleteStock } from '@/store/slices/stockSlice'
import { showToast, Modal } from '@/components/common/UI'
import { Plus, Trash2, AlertCircle } from 'lucide-react'

interface StockForm {
  medicineId: string
  quantity: number
  unit: string
  expiryDate: string
  purchaseDate: string
  batchNumber?: string
}

const StockTrackerScreen: FC = () => {
  const dispatch = useAppDispatch()
  const { stocks, alerts } = useAppSelector(state => state.stock)
  const { medicines } = useAppSelector(state => state.medicine)
  const [loading, setLoading] = useState(false)
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; stockId?: string }>({ isOpen: false })
  const [form, setForm] = useState<StockForm>({
    medicineId: '',
    quantity: 0,
    unit: 'tablets',
    expiryDate: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    batchNumber: '',
  })
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [stocksData, alertsData] = await Promise.all([
          stockService.getStocks(),
          stockService.getAlerts()
        ])
        dispatch(setStocks(stocksData))
        dispatch(setAlerts(alertsData))
      } catch (error) {
        showToast({ message: 'Failed to load stock data', type: 'error' })
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [dispatch])

  const handleAddStock = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.medicineId || !form.quantity || !form.expiryDate) {
      showToast({ message: 'Please fill all required fields', type: 'error' })
      return
    }

    setLoading(true)
    try {
      // Try to find the exact medicine by name
      let actualMedicineId = form.medicineId;
      const matchedMedicine = medicines.find(m => m.name.toLowerCase() === form.medicineId.toLowerCase() || m.id === form.medicineId);
      if (matchedMedicine) {
        actualMedicineId = matchedMedicine.id;
      }
      
      const newStock = await stockService.addStock({
        ...form,
        medicineId: actualMedicineId,
        userId: '',
      })
      dispatch(updateStock(newStock))
      showToast({ message: 'Stock added successfully', type: 'success' })
      setIsOpen(false)
      setForm({
        medicineId: '',
        quantity: 0,
        unit: 'tablets',
        expiryDate: '',
        purchaseDate: new Date().toISOString().split('T')[0],
        batchNumber: '',
      })
    } catch (error: any) {
      showToast({ message: error.response?.data?.message || 'Failed to add stock', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteModal.stockId) return
    try {
      await stockService.deleteStock(deleteModal.stockId)
      dispatch(deleteStock(deleteModal.stockId))
      showToast({ message: 'Stock deleted successfully', type: 'success' })
      setDeleteModal({ isOpen: false })
    } catch (error) {
      showToast({ message: 'Failed to delete stock', type: 'error' })
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Stock Tracker</h1>
        <button onClick={() => setIsOpen(true)} className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          Enter Medicine
        </button>
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="card border-l-4 border-warning bg-yellow-50">
          <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <AlertCircle className="text-warning" size={20} />
            Active Alerts
          </h2>
          <div className="space-y-2">
            {alerts.map((alert) => (
              <div key={alert.id} className="flex items-center justify-between p-2 bg-white rounded">
                <p className="text-gray-700">{alert.message}</p>
                <span className={`badge ${alert.type === 'low_stock' ? 'badge-warning' : 'badge-danger'}`}>
                  {alert.type}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stocks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {stocks.length === 0 ? (
          <div className="col-span-full mt-12 text-center">
            <p className="text-gray-500 text-lg">No stock records yet</p>
            <button onClick={() => setIsOpen(true)} className="text-primary hover:underline mt-2">
              Enter your first medicine
            </button>
          </div>
        ) : (
          stocks.map((stock) => {
            const medicine = medicines.find(m => m.id === stock.medicineId)
            const expiryDate = new Date(stock.expiryDate)
            const today = new Date()
            const isExpired = expiryDate < today
            const daysUntilExpiry = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

            return (
              <div key={stock.id} className="card">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">{medicine?.name || stock.medicineId}</h3>
                    <p className="text-sm text-gray-600">{stock.quantity} {stock.unit}</p>
                  </div>
                  {isExpired ? (
                    <span className="badge badge-danger">Expired</span>
                  ) : daysUntilExpiry <= 30 ? (
                    <span className="badge badge-warning">Expiring Soon</span>
                  ) : (
                    <span className="badge badge-success">Valid</span>
                  )}
                </div>

                <div className="space-y-2 text-sm text-gray-600 mb-4">
                  <p>
                    <span className="font-semibold">Expiry:</span> {expiryDate.toLocaleDateString()}
                  </p>
                  {stock.batchNumber && (
                    <p>
                      <span className="font-semibold">Batch:</span> {stock.batchNumber}
                    </p>
                  )}
                  <p>
                    <span className="font-semibold">Purchased:</span> {new Date(stock.purchaseDate).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setDeleteModal({ isOpen: true, stockId: stock.id })}
                    className="flex-1 btn-danger flex items-center justify-center gap-2"
                  >
                    <Trash2 size={18} />
                    Delete
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Add Stock Modal */}
      <Modal
        isOpen={isOpen}
        title="Enter Medicine"
        onClose={() => setIsOpen(false)}
      >
        <form onSubmit={handleAddStock} className="space-y-4">
          <div>
            <label className="label">Medicine *</label>
            <input list="medicines-list" title="Enter medicine for stock tracking" className="input" placeholder="Type or select a medicine..." value={form.medicineId} onChange={(e) => setForm({ ...form, medicineId: e.target.value })} /><datalist id="medicines-list">{medicines.map((m) => (<option key={m.id} value={m.name}>{m.name}</option>))}</datalist>
          </div>
          <div>
            <label className="label">Quantity *</label>
            <input
              type="number"
              title="Quantity"
              placeholder="Enter quantity"
              className="input"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: parseInt(e.target.value) })}
            />
          </div>
          <div>
            <label className="label">Unit</label>
            <select
              title="Select unit"
              className="input"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
            >
              <option value="tablets">Tablets</option>
              <option value="ml">ML</option>
              <option value="grams">Grams</option>
              <option value="capsules">Capsules</option>
            </select>
          </div>
          <div>
            <label className="label">Expiry Date *</label>
            <input
              type="date"
              title="Select expiry date"
              className="input"
              value={form.expiryDate}
              onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Purchase Date *</label>
            <input
              type="date"
              title="Select purchase date"
              placeholder="Select purchase date"
              className="input"
              value={form.purchaseDate}
              onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Batch Number</label>
            <input
              type="text"
              title="Batch number"
              placeholder="Enter batch number"
              className="input"
              value={form.batchNumber}
              onChange={(e) => setForm({ ...form, batchNumber: e.target.value })}
            />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? 'Adding...' : 'Enter Medicine'}
          </button>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModal.isOpen}
        title="Delete Stock"
        onClose={() => setDeleteModal({ isOpen: false })}
        onConfirm={handleDelete}
        confirmText="Delete"
        isDangerous
      >
        <p>Are you sure you want to delete this stock record?</p>
      </Modal>
    </div>
  )
}

export default StockTrackerScreen

