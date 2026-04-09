import { FC, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch } from '@/hooks/useRedux'
import { reportService } from '@/services'
import { addReport, setCurrentAnalysis } from '@/store/slices/reportSlice'
import { showToast, LoadingSpinner } from '@/components/common/UI'
import { Upload, ArrowLeft } from 'lucide-react'

const AnalyzeReportScreen: FC = () => {
  const [file, setFile] = useState<File | null>(null)
  const [reportType, setReportType] = useState('blood_test')
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0])
  const [loading, setLoading] = useState(false)
  const [analyzed, setAnalyzed] = useState(false)
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setFile(e.target.files[0])
    }
  }

  const handleUploadAndAnalyze = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!file) {
      showToast({ message: 'Please select a file', type: 'error' })
      return
    }

    setLoading(true)
    try {
      // Upload report
      const uploadedReport = await reportService.uploadReport(file, reportType, reportDate)
      dispatch(addReport(uploadedReport))

      // Analyze report
      const analysis = await reportService.analyzeReport(uploadedReport.id)
      dispatch(setCurrentAnalysis(analysis))

      showToast({ message: 'Report analyzed successfully!', type: 'success' })
      setAnalyzed(true)

      setTimeout(() => {
        navigate('/reports')
      }, 2000)
    } catch (error: any) {
      console.error(error)
      showToast({
        message: error?.response?.data?.message || error?.message || 'Failed to analyze report',
        type: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6">
      <button
        onClick={() => navigate('/reports')}
        className="flex items-center gap-2 text-primary mb-6 hover:underline"
      >
        <ArrowLeft size={20} />
        Back to Reports
      </button>

      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Analyze Medical Report</h1>
        <p className="text-gray-600 mb-6">
          Upload a medical report (PDF or Image) and let AI analyze it for you
        </p>

        <form onSubmit={handleUploadAndAnalyze} className="space-y-6">
          {/* File Upload */}
          <div className="card">
            <label className="block">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:bg-gray-50 cursor-pointer transition-colors">
                <Upload className="mx-auto text-primary mb-3" size={40} />
                <p className="text-gray-800 font-semibold">Click to upload or drag and drop</p>
                <p className="text-gray-600 text-sm mt-1">PDF, PNG, JPG (Max 10MB)</p>
              </div>
              <input
                type="file"
                className="hidden"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={handleFileChange}
                disabled={loading}
              />
            </label>
            {file && (
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded text-green-800">
                ✓ Selected: {file.name}
              </div>
            )}
          </div>

          {/* Report Details */}
          <div className="card space-y-4">
            <div>
              <label className="label">Report Type</label>
              <select
                title="Select report type"
                className="input"
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                disabled={loading}
              >
                <option value="blood_test">Blood Test</option>
                <option value="urine_test">Urine Test</option>
                <option value="xray">X-Ray</option>
                <option value="general">General Report</option>
              </select>
            </div>

            <div>
              <label className="label">Report Date (Optional)</label>
              <input
                type="date"
                title="Select report date"
                placeholder="Optional report date"
                className="input"
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-900 text-sm">
              <strong>Note:</strong> This AI analysis is for informational purposes only and should not be considered
              as medical advice. Always consult with a healthcare professional for proper diagnosis and treatment.
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate('/reports')}
              className="btn-ghost flex-1"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary flex-1"
              disabled={loading || !file}
            >
              {loading ? <LoadingSpinner size={20} /> : 'Analyze Report'}
            </button>
          </div>
        </form>

        {analyzed && (
          <div className="mt-6 p-6 bg-green-50 border-2 border-green-200 rounded-lg text-center">
            <h3 className="text-lg font-bold text-green-800 mb-2">✓ Report Analyzed Successfully</h3>
            <p className="text-green-700">Redirecting you to the reports page...</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default AnalyzeReportScreen
