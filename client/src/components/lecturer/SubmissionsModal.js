import React, { useState, useEffect } from 'react';

const SubmissionsModal = ({ assignmentId, assignmentTitle, onClose }) => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [grade, setGrade] = useState('');
  const [feedback, setFeedback] = useState('');
  const [savingGrade, setSavingGrade] = useState(false);
  const [showPdfViewer, setShowPdfViewer] = useState(false);
  const [pdfUrl, setPdfUrl] = useState(null);

  useEffect(() => {
    fetchSubmissions();
  }, [assignmentId]);

  const fetchSubmissions = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/assignments/${assignmentId}/preview`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (!res.ok) {
        setError('Failed to load submissions');
        setLoading(false);
        return;
      }
      const data = await res.json();
      setSubmissions(data.submissions || []);
      setError('');
    } catch (err) {
      console.error('Error fetching submissions:', err);
      setError('Server error');
    }
    setLoading(false);
  };

  const handleSelectSubmission = (submission) => {
    setSelectedSubmission(submission);
    setGrade(submission.grade || '');
    setFeedback(submission.feedback || '');
  };

  const handleSaveGrade = async () => {
    if (!selectedSubmission) return;
    setSavingGrade(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(
        `/api/assignments/${assignmentId}/grade/${selectedSubmission.student._id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ grade, feedback })
        }
      );
      if (res.ok) {
        const updated = await res.json();
        setSubmissions(updated.submissions || []);
        setSelectedSubmission(null);
        setGrade('');
        setFeedback('');
      } else {
        setError('Failed to save grade');
      }
    } catch (err) {
      console.error('Error saving grade:', err);
      setError('Server error');
    }
    setSavingGrade(false);
  };

  const handleViewSubmission = async (answer, studentId) => {
    if (answer && answer.startsWith('/uploads/')) {
      try {
        const token = localStorage.getItem('token');
        const apiBase = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';
        
        const res = await fetch(
          `${apiBase}/api/assignments/${assignmentId}/submission/${studentId}/download`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        
        if (!res.ok) throw new Error('Failed to load file');
        
        const blob = await res.blob();
        const pdfBlob = new Blob([blob], { type: 'application/pdf' });
        const url = URL.createObjectURL(pdfBlob);
        setPdfUrl(url);
        setShowPdfViewer(true);
      } catch (err) {
        console.error('View error:', err);
        alert('Error viewing file: ' + err.message);
      }
    }
  };

  const handleDownloadSubmission = async (answer, studentId) => {
    if (answer && answer.startsWith('/uploads/')) {
      try {
        const token = localStorage.getItem('token');
        const apiBase = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';
        
        const res = await fetch(
          `${apiBase}/api/assignments/${assignmentId}/submission/${studentId}/download`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        
        if (!res.ok) throw new Error('Download failed');
        
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = answer.file?.filename || 'submission.pdf';
        a.click();
        
        URL.revokeObjectURL(url);
      } catch (err) {
        console.error('Download error:', err);
        alert('Error downloading file: ' + err.message);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold">Submissions for: {assignmentTitle}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
        </div>

        {error && <div className="text-red-600 mb-4">{error}</div>}

        {loading ? (
          <div className="text-center py-8">Loading submissions...</div>
        ) : submissions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">No submissions yet</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Submissions List */}
            <div className="border rounded p-4 overflow-y-auto max-h-[600px]">
              <h3 className="font-semibold mb-3">Students ({submissions.length})</h3>
              {submissions.map((sub) => (
                <div
                  key={sub.student._id}
                  onClick={() => handleSelectSubmission(sub)}
                  className={`p-3 mb-2 border rounded cursor-pointer ${
                    selectedSubmission?.student._id === sub.student._id
                      ? 'bg-blue-100 border-blue-500'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="font-medium">{sub.student.name}</div>
                  <div className="text-sm text-gray-600">{sub.student.email}</div>
                  <div className="text-xs text-gray-500">
                    Submitted: {sub.submittedAt ? new Date(sub.submittedAt).toLocaleString() : 'Not submitted'}
                  </div>
                  {sub.grade && (
                    <div className="text-xs font-semibold text-green-600">Grade: {sub.grade}</div>
                  )}
                </div>
              ))}
            </div>

            {/* Submission Details */}
            {selectedSubmission && (
              <div className="border rounded p-4">
                <h3 className="font-semibold mb-3">Submission Details</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium">Student: {selectedSubmission.student.name}</label>
                    <p className="text-sm text-gray-600">{selectedSubmission.student.email}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium">Submitted At:</label>
                    <p className="text-sm">
                      {selectedSubmission.submittedAt
                        ? new Date(selectedSubmission.submittedAt).toLocaleString()
                        : 'Not submitted'}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium">Answer:</label>
                    {selectedSubmission.answer ? (
                      selectedSubmission.answer.startsWith('/uploads/') ? (
                        <div className="flex gap-2 mt-2">
                          <button
                            onClick={() => handleViewSubmission(selectedSubmission.answer, selectedSubmission.student._id)}
                            className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                          >
                            👁️ View
                          </button>
                          <button
                            onClick={() => handleDownloadSubmission(selectedSubmission.answer, selectedSubmission.student._id)}
                            className="text-sm bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                          >
                            ⬇️ Download
                          </button>
                        </div>
                      ) : (
                        <p className="text-sm bg-gray-50 p-2 rounded whitespace-pre-wrap">
                          {selectedSubmission.answer}
                        </p>
                      )
                    ) : (
                      <p className="text-sm text-gray-500">No answer provided</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Grade</label>
                    <input
                      type="text"
                      value={grade}
                      onChange={(e) => setGrade(e.target.value)}
                      placeholder="e.g., A, B+, 85"
                      className="w-full p-2 border rounded text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Feedback</label>
                    <textarea
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="Enter your feedback..."
                      rows={4}
                      className="w-full p-2 border rounded text-sm"
                    />
                  </div>

                  <button
                    onClick={handleSaveGrade}
                    disabled={savingGrade}
                    className="w-full bg-green-500 text-white py-2 rounded hover:bg-green-600 disabled:bg-gray-400"
                  >
                    {savingGrade ? 'Saving...' : 'Save Grade & Feedback'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* PDF Viewer Modal */}
      {showPdfViewer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-lg w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="text-lg font-semibold">Submitted File</h3>
              <button 
                onClick={() => {
                  if (pdfUrl) URL.revokeObjectURL(pdfUrl);
                  setShowPdfViewer(false);
                }}
                className="text-gray-600 hover:text-gray-800 text-2xl font-bold"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4">
              <iframe 
                src={pdfUrl}
                className="w-full h-full border-0"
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

export default SubmissionsModal;
