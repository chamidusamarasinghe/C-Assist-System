import React, { useState, useEffect } from 'react';

// Decode JWT token to get user ID
const getUserId = () => {
  const token = localStorage.getItem('token');
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.id;
  } catch (e) {
    console.error('Error decoding token:', e);
    return null;
  }
};

const AssignmentTable = ({ refreshTrigger }) => {
  const [submitted, setSubmitted] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [showPdfViewer, setShowPdfViewer] = useState(false);
  const [pdfUrl, setPdfUrl] = useState(null);

  const handleViewSubmission = (e, assignmentId) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const studentId = getUserId();
      const apiBase = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';
      
      console.log('Viewing submission:', { assignmentId, studentId });
      
      // Open file in new window with token in Authorization header
      // Since we can't set headers for window.open, we'll fetch and create blob URL
      fetch(`${apiBase}/api/assignments/${assignmentId}/submission/${studentId}/download?inline=true`, {
        headers: { 
          'Authorization': `Bearer ${token}` 
        }
      })
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to fetch file');
        }
        return response.blob();
      })
      .then(blob => {
        const blobUrl = URL.createObjectURL(blob);
        setPdfUrl(blobUrl);
        setShowPdfViewer(true);
      })
      .catch(err => {
        console.error('View error:', err);
        alert('Error viewing file: ' + err.message);
      });
    } catch (err) {
      console.error('View error:', err);
      alert('Error viewing file: ' + err.message);
    }
  };

  const handleDownloadSubmission = (e, assignmentId) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const studentId = getUserId();
      const apiBase = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';
      
      // Fetch file with proper auth headers and trigger download
      fetch(`${apiBase}/api/assignments/${assignmentId}/submission/${studentId}/download`, {
        headers: { 
          'Authorization': `Bearer ${token}` 
        }
      })
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to download file');
        }
        // Get filename from Content-Disposition header if available
        const contentDisposition = response.headers.get('Content-Disposition');
        let filename = 'submission';
        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename="?([^"]+)"?/);
          if (filenameMatch) {
            filename = filenameMatch[1];
          }
        }
        return response.blob().then(blob => ({ blob, filename }));
      })
      .then(({ blob, filename }) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      })
      .catch(err => {
        console.error('Download error:', err);
        alert('Error downloading file: ' + err.message);
      });
    } catch (err) {
      console.error('Download error:', err);
      alert('Error downloading file: ' + err.message);
    }
  };

  const fetchSubmitted = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please log in again.');
        setLoading(false);
        return;
      }

      const apiBase = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';

      const res = await fetch(`${apiBase}/api/assignments/submitted/list`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        console.log('Fetched submitted assignments:', data);
        setSubmitted(data || []);
        setError('');
      } else {
        setError('Failed to load submitted assignments');
      }
    } catch (err) {
      console.error('Error fetching submitted assignments:', err);
      setError('Server error');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSubmitted();
  }, [refreshTrigger]);

  return (
    <div className="bg-white p-6 rounded shadow overflow-x-auto">
      <h2 className="text-lg font-semibold mb-4 text-gray-800">Submitted Assignments</h2>
      {loading ? (
        <div className="text-sm text-gray-500">Loading...</div>
      ) : error ? (
        <div className="text-sm text-red-600">{error}</div>
      ) : submitted.length === 0 ? (
        <div className="text-sm text-gray-500">No submitted assignments yet</div>
      ) : (
        <table className="w-full text-sm text-left">
          <thead className="border-b text-gray-700">
            <tr>
              <th>Course</th>
              <th>Title</th>
              <th>Submitted</th>
              <th>Grade</th>
              <th>Feedback</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {submitted.map((s, i) => (
              <tr key={s.assignmentId || i} className="border-b">
                <td>{s.course}</td>
                <td>{s.title}</td>
                <td>{s.submittedAt ? new Date(s.submittedAt).toLocaleDateString() : 'N/A'}</td>
                <td className={s.grade ? 'text-green-600' : 'text-gray-500'}>{s.grade || 'Pending'}</td>
                <td>{s.feedback || '-'}</td>
                <td>
                  <div className="flex gap-2">
                    <button 
                      className="text-blue-600 hover:underline text-xs"
                      onClick={() => setSelectedSubmission(s)}
                      title="View details"
                    >
                      Details
                    </button>
                    {s.answer && s.answer.startsWith('/uploads/') && (
                      <button 
                        className="text-green-600 hover:underline text-xs"
                        onClick={(e) => handleViewSubmission(e, s.assignmentId)}
                        title="View submitted file"
                      >
                        View File
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {selectedSubmission && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded shadow-lg p-6 max-w-2xl w-full max-h-96 overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">{selectedSubmission.title}</h3>
            <div className="space-y-3 text-sm text-gray-700">
              <div><strong>Course:</strong> {selectedSubmission.course}</div>
              <div><strong>Submitted:</strong> {selectedSubmission.submittedAt ? new Date(selectedSubmission.submittedAt).toLocaleString() : 'N/A'}</div>
              <div><strong>Grade:</strong> <span className={selectedSubmission.grade ? 'text-green-600' : 'text-gray-500'}>{selectedSubmission.grade || 'Pending'}</span></div>
              <div><strong>Feedback:</strong> <p className="text-gray-600 mt-1">{selectedSubmission.feedback || 'No feedback yet'}</p></div>
              <div>
                <strong>Your Submission:</strong>
                {selectedSubmission.answer ? (
                  selectedSubmission.answer.startsWith('/uploads/') ? (
                    <div className="mt-2 p-3 bg-blue-50 rounded border border-blue-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-sm text-gray-700">📎 Submitted File</span>
                          <p className="text-xs text-gray-500 mt-1">{selectedSubmission.answer.split('/').pop()}</p>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            className="bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700"
                            onClick={(e) => handleViewSubmission(e, selectedSubmission.assignmentId)}
                          >
                            👁️ View
                          </button>
                          <button 
                            className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700"
                            onClick={(e) => handleDownloadSubmission(e, selectedSubmission.assignmentId)}
                          >
                            ⬇️ Download
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2 p-3 bg-gray-50 rounded border border-gray-200">
                      <p className="text-gray-700 whitespace-pre-wrap">{selectedSubmission.answer}</p>
                    </div>
                  )
                ) : (
                  <div className="mt-2 text-gray-500 text-sm italic">No submission content found</div>
                )}
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button 
                className="bg-gray-400 text-white px-4 py-2 rounded text-sm"
                onClick={() => setSelectedSubmission(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PDF Viewer Modal */}
      {showPdfViewer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-lg w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="text-lg font-semibold">Submitted File</h3>
              <button 
                onClick={() => {
                  setShowPdfViewer(false);
                  if (pdfUrl && pdfUrl.startsWith('blob:')) {
                    URL.revokeObjectURL(pdfUrl);
                  }
                  setPdfUrl(null);
                }}
                className="text-gray-600 hover:text-gray-800 text-2xl font-bold"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4">
              <iframe 
                src={pdfUrl} 
                className="w-full h-[70vh] border-0"
                title="Submission PDF"
                frameBorder="0"
                style={{ minHeight: '600px' }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignmentTable;
