import { FC, useEffect, useState } from 'react'
import { useAppSelector, useAppDispatch } from '@/hooks/useRedux'
import { reportService } from '@/services'
import { setReports, deleteReport } from '@/store/slices/reportSlice'
import { showToast } from '@/components/common/UI'
import { Plus, Trash2, Eye, ChevronDown, ChevronUp } from 'lucide-react'

const ReportsScreen: FC = () => {
  const dispatch = useAppDispatch()
  const { reports } = useAppSelector(state => state.report)
  const [expandedReports, setExpandedReports] = useState<string[]>([])

  const toggleExpand = (reportId: string) => {
    setExpandedReports(prev => 
      prev.includes(reportId) ? prev.filter(id => id !== reportId) : [...prev, reportId]
    )
  }

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const data = await reportService.getReports()
        dispatch(setReports(data))
      } catch (error) {
        showToast({ message: 'Failed to load reports', type: 'error' })
      }
    }
    fetchReports()
  }, [dispatch])

  const handleDelete = async (reportId: string) => {
    if (!window.confirm('Are you sure you want to delete this report?')) return

    try {
      await reportService.deleteReport(reportId)
      dispatch(deleteReport(reportId))
      showToast({ message: 'Report deleted successfully', type: 'success' })
    } catch (error) {
      showToast({ message: 'Failed to delete report', type: 'error' })
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Medical Reports</h1>
        <a href="/reports/analyze" className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          Analyze Report
        </a>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reports.length === 0 ? (
          <div className="col-span-full mt-12 text-center">
            <p className="text-gray-500 text-lg">No medical reports yet</p>
            <a href="/reports/analyze" className="text-primary hover:underline mt-2 inline-block">
              Upload your first report
            </a>
          </div>
        ) : (
          reports.map((report) => (
            <div key={report.id} className="card">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">{report.fileName}</h3>
                  <p className="text-sm text-gray-600">{report.reportType}</p>
                </div>
                {report.analyzed ? (
                  <span className="badge badge-success">Analyzed</span>
                ) : (
                  <span className="badge badge-warning">Pending</span>
                )}
              </div>

              <p className="text-sm text-gray-600 mb-3">
                Uploaded: {new Date(report.uploadDate).toLocaleDateString()}
              </p>

              {report.reportDate && (
                <p className="text-sm text-gray-600 mb-3">
                  Report Date: {new Date(report.reportDate).toLocaleDateString()}
                </p>
              )}

              <div className="flex gap-2">
                <a
                  href={report.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 btn-ghost flex items-center justify-center gap-2"
                >
                  <Eye size={18} />
                  View
                </a>
                <button
                  onClick={() => handleDelete(report.id)}
                  className="flex-1 btn-danger flex items-center justify-center gap-2"
                >
                  <Trash2 size={18} />
                  Delete
                </button>
              </div>

              {report.analyzed && report.analysis && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-semibold text-gray-800">AI Analysis Summary</h4>
                    <button 
                      onClick={() => toggleExpand(report.id)}
                      className="text-primary text-sm flex items-center hover:underline"
                    >
                      {expandedReports.includes(report.id) ? (
                        <>Hide Details <ChevronUp size={16} className="ml-1" /></>
                      ) : (
                        <>View Full Analysis <ChevronDown size={16} className="ml-1" /></>
                      )}
                    </button>
                  </div>
                  <p className="text-sm text-gray-700">{report.analysis.summary}</p>
                  
                  {expandedReports.includes(report.id) && (
                    <div className="mt-4 space-y-4">
                      {report.analysis.parameters && report.analysis.parameters.length > 0 && (
                        <div>
                          <h5 className="font-semibold text-gray-800 text-sm border-b pb-1 mb-2">Detailed Parameters</h5>
                          <div className="space-y-3">
                            {report.analysis.parameters.map((param, idx) => (
                              <div key={idx} className="bg-gray-50 p-3 rounded-md text-sm border border-gray-100">
                                <div className="flex justify-between mb-1">
                                  <span className="font-medium text-gray-800">{param.name}</span>
                                  <div className="font-semibold">
                                    <span className={`mr-2 ${
                                      param.status === 'high' ? 'text-red-600' : 
                                      param.status === 'low' ? 'text-orange-600' : 
                                      'text-green-600'
                                    }`}>
                                      {param.value} {param.unit} ({param.status.toUpperCase()})
                                    </span>
                                  </div>
                                </div>
                                <div className="text-xs text-gray-500 mb-2">Normal Range: {param.normalRange.min} - {param.normalRange.max} {param.unit}</div>
                                {param.explanation && (
                                  <p className="text-gray-700 mb-2"><strong>Description:</strong> {param.explanation}</p>
                                )}
                                {param.suggestions && param.suggestions.length > 0 && (
                                  <div className="mb-1">
                                    <strong className="text-gray-800">Suggestions:</strong>
                                    <ul className="list-disc pl-5 mt-1">
                                      {param.suggestions.map((sug, i) => (
                                        <li key={i} className="text-gray-600">{sug}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {report.analysis.recommendations && report.analysis.recommendations.length > 0 && (
                        <div>
                          <h5 className="font-semibold text-gray-800 text-sm border-b pb-1 mb-2">General Recommendations</h5>
                          <ul className="list-disc pl-5">
                            {report.analysis.recommendations.map((rec, idx) => (
                              <li key={idx} className="text-sm text-gray-700">{rec}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {report.analysis.concerns && report.analysis.concerns.length > 0 && (
                        <div>
                          <h5 className="font-semibold text-red-600 text-sm border-b border-red-100 pb-1 mb-2">Concerns</h5>
                          <ul className="list-disc pl-5 border-l-2 border-red-400">
                            {report.analysis.concerns.map((concern, idx) => (
                              <li key={idx} className="text-sm text-red-700">{concern}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default ReportsScreen
