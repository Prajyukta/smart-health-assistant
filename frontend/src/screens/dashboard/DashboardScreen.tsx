import { FC, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAppSelector, useAppDispatch } from '@/hooks/useRedux'
import { medicineService, stockService } from '@/services'
import { setMedicines, setReminders } from '@/store/slices/medicineSlice'
import { setStocks, setAlerts } from '@/store/slices/stockSlice'
import { Pill, Package, AlertCircle, Plus, Clock, CheckCircle2, Circle } from 'lucide-react'
import React from 'react'
import { LoadingSpinner } from '@/components/common/UI'
import toast from 'react-hot-toast'

const DashboardScreen: FC = () => {
  const dispatch = useAppDispatch()
  const { medicines, reminders } = useAppSelector((state) => state.medicine)
  const { alerts } = useAppSelector((state) => state.stock)

  const [loading, setLoading] = React.useState(true)
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null)

  const fetchData = async () => {
    setLoading(true)
    setErrorMsg(null)
    try {
      const [medicinesData, remindersData, stocksData, alertsData] = await Promise.all([
        medicineService.getMedicines(),
        medicineService.getReminders(),
        stockService.getStocks(),
        stockService.getAlerts(),
      ])

      dispatch(setMedicines(medicinesData || []))
      dispatch(setReminders(remindersData || []))
      dispatch(setStocks(stocksData || []))
      dispatch(setAlerts(alertsData || []))
    } catch (error: any) {
      console.error('Failed to fetch dashboard data', error)
      setErrorMsg(error?.message || 'Failed to load dashboard data. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleTakeDose = async (reminderId: string) => {
    try {
      toast.loading('Logging dose...', { id: 'take-dose' })
      await medicineService.markReminderAsTaken(reminderId)
      const newReminders = await medicineService.getReminders() // Instantly refresh
      dispatch(setReminders(newReminders || []))
      toast.success('Dose logged! Great job!', { id: 'take-dose' })
    } catch (err: any) {
      console.error(err)
      toast.error('Failed to log dose.', { id: 'take-dose' })
    }
  }

  useEffect(() => {
    fetchData()
  }, [dispatch])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size={50} />
      </div>
    )
  }

  if (errorMsg) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-4">
        <p className="text-danger font-semibold">{errorMsg}</p>
        <button onClick={fetchData} className="btn-primary">Retry</button>
      </div>
    )
  }

  // Calculate stats
  const totalMedicines = medicines.length

  const todayReminders = reminders.filter(r => new Date(r.scheduledTime).toDateString() === new Date().toDateString())
  const lowStockAlerts = alerts.filter(a => a.type === 'low_stock').length
  const expiryAlerts = alerts.filter(a => a.type === 'expiry_approaching').length

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
        <Link to="/medicines/add" className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          Add Medicine
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Medicines</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{totalMedicines}</p>
            </div>
            <Pill className="text-primary" size={40} />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Active Today</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{todayReminders.length}</p>
            </div>
            <Clock className="text-warning" size={40} />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Stock Alerts</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{lowStockAlerts}</p>
            </div>
            <Package className="text-info" size={40} />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Expiry Soon</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{expiryAlerts}</p>
            </div>
            <AlertCircle className="text-danger" size={40} />
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Reminders */}
        <div className="lg:col-span-2 card">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Today's Reminders</h2>
          {todayReminders.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No reminders for today</p>
          ) : (
            <div className="space-y-3">
              {todayReminders.map((reminder) => {
                const medicine = medicines.find(m => m.id === reminder.medicineId)
                return (
                  <div key={reminder.id} className={`flex items-center justify-between p-4 bg-white/60 backdrop-blur-md shadow-sm border border-white/50 rounded-2xl transition-all ${reminder.status === 'taken' ? 'opacity-70' : ''}`}>
                    <div className="flex items-center gap-4">
                      {reminder.status === 'pending' ? (
                        <button 
                          onClick={() => handleTakeDose(reminder.id)}
                          className="flex items-center justify-center w-10 h-10 rounded-full border-2 border-blue-400 bg-blue-50 text-blue-400 hover:bg-blue-400 hover:text-white transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                          title="Mark as Taken"
                        >
                          <CheckCircle2 size={24} />
                        </button>
                      ) : reminder.status === 'taken' ? (
                        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-green-100 text-green-500">
                          <CheckCircle2 size={24} />
                        </div>
                      ) : (
                        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-red-100 text-red-500">
                          <Circle size={24} />
                        </div>
                      )}
                      
                      <div>
                        <p className={`font-semibold text-gray-800 ${reminder.status === 'taken' ? 'line-through text-gray-500' : ''}`}>{medicine?.name || 'Unknown Medicine'}</p>
                        <p className="text-sm text-gray-600">{medicine?.dosage || 'Unknown Dosage'} · {new Date(reminder.scheduledTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                      </div>
                    </div>
                    {reminder.status === 'taken' ? (
                      <span className="badge badge-success">✓ Taken</span>    
                    ) : reminder.status === 'missed' ? (
                      <span className="badge badge-danger">✗ Missed</span>    
                    ) : (
                      <span className="badge badge-warning">Pending</span>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link to="/medicines" className="block w-full p-3 bg-primary text-white text-center rounded-lg hover:bg-blue-700 transition-colors">
              Manage Medicines
            </Link>
            <Link to="/stock" className="block w-full p-3 bg-secondary text-white text-center rounded-lg hover:bg-purple-700 transition-colors">
              Stock Tracker
            </Link>
            <Link to="/reports" className="block w-full p-3 bg-success text-white text-center rounded-lg hover:bg-green-700 transition-colors">
              Medical Reports
            </Link>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="card border-l-4 border-warning bg-yellow-50">
          <h2 className="text-lg font-bold text-gray-800 mb-3">Alerts</h2>
          <div className="space-y-2">
            {alerts.slice(0, 3).map((alert) => (
              <div key={alert.id} className="flex items-start gap-3">
                <AlertCircle className="text-warning flex-shrink-0 mt-0.5" size={20} />
                <p className="text-gray-700">{alert.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default DashboardScreen
