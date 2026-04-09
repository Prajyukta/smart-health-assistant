import { FC, useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/hooks/useRedux'
import { addMedicine, updateMedicine, setReminders } from '@/store/slices/medicineSlice'
import { medicineService } from '@/services'
import { showToast, LoadingSpinner } from '@/components/common/UI'
import { ArrowLeft } from 'lucide-react'

interface MedicineForm {
  name: string
  dosage: string
  frequency: 'daily' | 'weekly' | 'custom'
  times: string[]
  purpose?: string
  sideEffects?: string
  notes?: string
}

const AddMedicineScreen: FC = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const dispatch = useAppDispatch()
  const { medicines } = useAppSelector(state => state.medicine)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState<MedicineForm>({
    name: '',
    dosage: '',
    frequency: 'daily',
    times: ['09:00'],
    purpose: '',
    sideEffects: '',
    notes: '',
  })

  useEffect(() => {
    if (id) {
      const medicine = medicines.find(m => m.id === id)
      if (medicine) {
        setForm({
          name: medicine.name,
          dosage: medicine.dosage,
          frequency: medicine.frequency,
          times: medicine.times,
          purpose: medicine.purpose || '',
          sideEffects: medicine.sideEffects || '',
          notes: medicine.notes || '',
        })
      }
    }
  }, [id, medicines])

  const handleChange = (field: string, value: any) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleAddTime = () => {
    setForm((prev) => ({
      ...prev,
      times: [...prev.times, '12:00'],
    }))
  }

  const handleRemoveTime = (index: number) => {
    setForm((prev) => ({
      ...prev,
      times: prev.times.filter((_, i) => i !== index),
    }))
  }

  const handleTimeChange = (index: number, value: string) => {
    const newTimes = [...form.times]
    newTimes[index] = value
    setForm((prev) => ({
      ...prev,
      times: newTimes,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!form.name || !form.dosage) {
      showToast({ message: 'Please fill required fields', type: 'error' })
      return
    }

    setLoading(true)
    try {
      if (id) {
        const updatedMedicine = await medicineService.updateMedicine(id, {
          ...form,
          id: id,
          userId: '',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })
        dispatch(updateMedicine(updatedMedicine))
        showToast({ message: 'Medicine updated successfully!', type: 'success' })
      } else {
        const newMedicine = await medicineService.addMedicine({
          ...form,
          userId: '',
          isActive: true,

        })
        dispatch(addMedicine(newMedicine))
        // Re-fetch reminders so dashboard updates immediately
        const newReminders = await medicineService.getReminders()
        dispatch(setReminders(newReminders))
        showToast({ message: 'Medicine added successfully!', type: 'success' })
      }
      navigate('/medicines')
    } catch (error: any) {
      showToast({ message: error.response?.data?.message || 'Failed to save medicine', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6">
      <button
        onClick={() => navigate('/medicines')}
        className="flex items-center gap-2 text-primary mb-6 hover:underline"
      >
        <ArrowLeft size={20} />
        Back to Medicines
      </button>

      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">
          {id ? 'Edit Medicine' : 'Add New Medicine'}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Basic Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Medicine Name *</label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g., Aspirin"
                  value={form.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  disabled={loading}
                />
              </div>
              <div>
                <label className="label">Dosage *</label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g., 500mg or 2 tablets"
                  value={form.dosage}
                  onChange={(e) => handleChange('dosage', e.target.value)}
                  disabled={loading}
                />
              </div>
              <div>
                <label className="label">Purpose</label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g., Pain relief"
                  value={form.purpose}
                  onChange={(e) => handleChange('purpose', e.target.value)}
                  disabled={loading}
                />
              </div>
              <div>
                <label className="label">Frequency *</label>
                <select
                  title="Select frequency"
                  className="input"
                  value={form.frequency}
                  onChange={(e) => handleChange('frequency', e.target.value)}
                  disabled={loading}
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
            </div>
          </div>

          {/* Schedule */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Schedule Times</h2>
            <div className="space-y-2">
              {form.times.map((time, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    title="Select schedule time"
                    placeholder="Enter time"
                    type="time"
                    className="input"
                    value={time}
                    onChange={(e) => handleTimeChange(index, e.target.value)}
                    disabled={loading}
                  />
                  {form.times.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveTime(index)}
                      className="btn-danger px-4"
                      disabled={loading}
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={handleAddTime}
              className="mt-3 btn-ghost"
              disabled={loading}
            >
              + Add Time
            </button>
          </div>

          {/* Additional Info */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Additional Information</h2>
            <div className="space-y-4">
              <div>
                <label className="label">Side Effects</label>
                <textarea
                  className="input resize-none h-24"
                  placeholder="List any potential side effects"
                  value={form.sideEffects}
                  onChange={(e) => handleChange('sideEffects', e.target.value)}
                  disabled={loading}
                />
              </div>
              <div>
                <label className="label">Notes</label>
                <textarea
                  className="input resize-none h-24"
                  placeholder="Additional notes"
                  value={form.notes}
                  onChange={(e) => handleChange('notes', e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate('/medicines')}
              className="btn-ghost flex-1"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary flex-1"
              disabled={loading}
            >
              {loading ? <LoadingSpinner size={20} /> : id ? 'Update Medicine' : 'Add Medicine'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddMedicineScreen
