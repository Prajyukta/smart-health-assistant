import { FC, useState } from 'react'
import { useAppSelector, useAppDispatch } from '@/hooks/useRedux'
import { authService } from '@/services'
import { setUser } from '@/store/slices/authSlice'
import { showToast, LoadingSpinner } from '@/components/common/UI'

const ProfileScreen: FC = () => {
  const { user } = useAppSelector(state => state.auth)
  const dispatch = useAppDispatch()
  const [loading, setLoading] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    dateOfBirth: user?.dateOfBirth || '',
    gender: user?.gender || '',
  })

  const handleChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value })
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const updatedUser = await authService.updateProfile({
        ...formData,
        gender: formData.gender as 'male' | 'female' | 'other' | undefined,
      })
      dispatch(setUser(updatedUser))
      showToast({ message: 'Profile updated successfully', type: 'success' })
      setEditMode(false)
    } catch (error: any) {
      showToast({
        message: error.response?.data?.message || 'Failed to update profile',
        type: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Profile Settings</h1>

      <div className="max-w-2xl">
        {/* User Avatar & Basic Info */}
        <div className="card mb-6">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center text-white text-4xl font-bold">
              {user?.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{user?.name}</h2>
              <p className="text-gray-600">{user?.email}</p>
              <p className="text-sm text-gray-400 mt-2">Joined {new Date(user?.createdAt || '').toLocaleDateString()}</p>
            </div>
          </div>
        </div>

        {/* Profile Form */}
        {editMode ? (
          <form onSubmit={handleUpdate} className="card space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Full Name</label>
                <input
                  type="text"
                  title="Full Name"
                  placeholder="Enter your full name"
                  className="input"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  disabled={loading}
                />
              </div>
              <div>
                <label className="label">Email</label>
                <input
                  type="email"
                  title="Email"
                  placeholder="Enter your email"
                  className="input"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  disabled={loading}
                />
              </div>
              <div>
                <label className="label">Phone</label>
                <input
                  type="tel"
                  title="Phone"
                  placeholder="Enter your phone number"
                  className="input"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  disabled={loading}
                />
              </div>
              <div>
                <label className="label">Date of Birth</label>
                <input
                  type="date"
                  title="Date of Birth"
                  placeholder="Select your date of birth"
                  className="input"
                  value={formData.dateOfBirth}
                  onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                  disabled={loading}
                />
              </div>
              <div>
                <label className="label">Gender</label>
                <select
                  title="Gender"
                  className="input"
                  value={formData.gender}
                  onChange={(e) => handleChange('gender', e.target.value)}
                  disabled={loading}
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setEditMode(false)}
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
                {loading ? <LoadingSpinner size={20} /> : 'Save Changes'}
              </button>
            </div>
          </form>
        ) : (
          <div className="card space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-gray-600 text-sm">Full Name</p>
                <p className="text-lg font-semibold text-gray-800 mt-1">{user?.name}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Email</p>
                <p className="text-lg font-semibold text-gray-800 mt-1">{user?.email}</p>
              </div>
              {user?.phone && (
                <div>
                  <p className="text-gray-600 text-sm">Phone</p>
                  <p className="text-lg font-semibold text-gray-800 mt-1">{user.phone}</p>
                </div>
              )}
              {user?.dateOfBirth && (
                <div>
                  <p className="text-gray-600 text-sm">Date of Birth</p>
                  <p className="text-lg font-semibold text-gray-800 mt-1">
                    {new Date(user.dateOfBirth).toLocaleDateString()}
                  </p>
                </div>
              )}
              {user?.gender && (
                <div>
                  <p className="text-gray-600 text-sm">Gender</p>
                  <p className="text-lg font-semibold text-gray-800 mt-1 capitalize">{user.gender}</p>
                </div>
              )}
            </div>

            <button onClick={() => setEditMode(true)} className="btn-primary mt-6">
              Edit Profile
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default ProfileScreen
