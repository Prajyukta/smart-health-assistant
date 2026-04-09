import { FC, ReactNode } from 'react'
import { AlertCircle, CheckCircle, AlertTriangle, Info } from 'lucide-react'
import toast, { Toast } from 'react-hot-toast'

interface ToastProps {
  message: string
  type?: 'success' | 'error' | 'warning' | 'info'
  duration?: number
}

const toastIcons = {
  success: <CheckCircle className="text-green-500" size={20} />,
  error: <AlertCircle className="text-red-500" size={20} />,
  warning: <AlertTriangle className="text-yellow-500" size={20} />,
  info: <Info className="text-blue-500" size={20} />,
}

export const showToast = ({ message, type = 'info', duration = 3000 }: ToastProps) => {
  toast.custom(
    (t: Toast) => (
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg text-white ${
          type === 'success'
            ? 'bg-green-500'
            : type === 'error'
            ? 'bg-red-500'
            : type === 'warning'
            ? 'bg-yellow-500'
            : 'bg-blue-500'
        } transform transition-all ease-in-out duration-300 ${
          t.visible ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
        }`}
      >
        {toastIcons[type]}
        <span>{message}</span>
      </div>
    ),
    { duration }
  )
}

interface ModalProps {
  isOpen: boolean
  title: string
  children: ReactNode
  onClose: () => void
  onConfirm?: () => void
  confirmText?: string
  cancelText?: string
  isDangerous?: boolean
}

export const Modal: FC<ModalProps> = ({
  isOpen,
  title,
  children,
  onClose,
  onConfirm,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isDangerous = false,
}) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-primary/20 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
        <div className="p-6 border-b border-white/50 bg-white/40">
          <h2 className="text-xl font-bold text-black">{title}</h2>
        </div>
        <div className="p-6 text-gray-800 font-medium">{children}</div>
        <div className="p-6 border-t border-white/50 flex gap-3 justify-end bg-white/30">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-white/50 border border-white/60 text-gray-700 rounded-xl hover:bg-white/80 hover:shadow-sm transition-all font-semibold"
          >
            {cancelText}
          </button>
          {onConfirm && (
            <button
              onClick={onConfirm}
              className={`px-5 py-2.5 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-transform hover:-translate-y-0.5 ${
                isDangerous
                  ? 'bg-gradient-to-r from-red-500 to-rose-400 hover:from-red-600 hover:to-rose-500'
                  : 'bg-gradient-to-r from-primary to-secondary hover:from-blue-700 hover:to-blue-500'
              }`}
            >
              {confirmText}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export const LoadingSpinner: FC<{ size?: number }> = ({ size = 40 }) => {
  // Map common sizes to Tailwind classes to avoid inline styles
  const sizeClass = 
    size === 20 ? 'w-5 h-5' : 
    size === 50 ? 'w-[50px] h-[50px]' : 
    'w-10 h-10'; // default 40px

  return (
    <div className="flex items-center justify-center">
      <div
        className={`animate-spin rounded-full border-4 border-gray-300 border-t-primary ${sizeClass}`}
      />
    </div>
  )
}
