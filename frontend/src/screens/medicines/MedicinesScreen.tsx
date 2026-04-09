import { FC, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppSelector, useAppDispatch } from '@/hooks/useRedux'
import { medicineService } from '@/services'
import { setMedicines, deleteMedicine } from '@/store/slices/medicineSlice'
import { showToast, Modal, LoadingSpinner } from '@/components/common/UI'
import { Plus, Edit2, Trash2, Search } from 'lucide-react'

const MedicinesScreen: FC = () => {
  const dispatch = useAppDispatch()
  const { medicines, loading } = useAppSelector(state => state.medicine)
  const [searchTerm, setSearchTerm] = useState('')
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; medicineId?: string }>({ isOpen: false })

  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        const data = await medicineService.getMedicines()
        dispatch(setMedicines(data))
      } catch (error) {
        showToast({ message: 'Failed to load medicines', type: 'error' })
      }
    }
    fetchMedicines()
  }, [dispatch])

  const handleDelete = async () => {
    if (!deleteModal.medicineId) return

    try {
      await medicineService.deleteMedicine(deleteModal.medicineId)
      dispatch(deleteMedicine(deleteModal.medicineId))
      showToast({ message: 'Medicine deleted successfully', type: 'success' })
      setDeleteModal({ isOpen: false })
    } catch (error) {
      showToast({ message: 'Failed to delete medicine', type: 'error' })
    }
  }

  const filteredMedicines = medicines.filter(
    (m) =>
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.dosage.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size={50} />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-gray-800">Medicines</h1>
        <Link to="/medicines/add" className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          Add Medicine
        </Link>
      </div>

      {/* Search */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 text-gray-400" size={20} />
          <input
            type="text"
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="Search medicines..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Medicines List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMedicines.length === 0 ? (
          <div className="col-span-full mt-12 text-center">
            <p className="text-gray-500 text-lg">No medicines found</p>
            <Link to="/medicines/add" className="text-primary hover:underline mt-2 inline-block">
              Add your first medicine
            </Link>
          </div>
        ) : (
          filteredMedicines.map((medicine) => (
            <div key={medicine.id} className="card-hover">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">{medicine.name}</h3>
                  <p className="text-sm text-gray-600">{medicine.dosage}</p>
                </div>
                <span className={`badge ${medicine.isActive ? 'badge-success' : 'badge-warning'}`}>
                  {medicine.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              {medicine.purpose && (
                <p className="text-sm text-gray-700 mb-2">
                  <span className="font-semibold">Purpose:</span> {medicine.purpose}
                </p>
              )}

              <p className="text-sm text-gray-600 mb-3">
                <span className="font-semibold">Schedule:</span> {medicine.frequency} - {medicine.times.join(', ')}
              </p>

              {medicine.sideEffects && (
                <p className="text-sm text-orange-600 mb-3">
                  <span className="font-semibold">Side Effects:</span> {medicine.sideEffects}
                </p>
              )}

              <div className="flex gap-2">
                <Link
                  to={`/medicines/${medicine.id}/edit`}
                  className="flex-1 btn-ghost flex items-center justify-center gap-2"
                >
                  <Edit2 size={18} />
                  Edit
                </Link>
                <button
                  onClick={() => setDeleteModal({ isOpen: true, medicineId: medicine.id })}
                  className="flex-1 btn-danger flex items-center justify-center gap-2"
                >
                  <Trash2 size={18} />
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.isOpen}
        title="Delete Medicine"
        onClose={() => setDeleteModal({ isOpen: false })}
        onConfirm={handleDelete}
        confirmText="Delete"
        cancelText="Cancel"
        isDangerous
      >
        <p>Are you sure you want to delete this medicine? This action cannot be undone.</p>
      </Modal>
    </div>
  )
}

export default MedicinesScreen
