// import React, { useState, useEffect } from 'react';

// const AssignmentPopup = ({ assignmentId, onSubmitted }) => {
//   const [file, setFile] = useState(null);
//   const [notes, setNotes] = useState('');
//   const [error, setError] = useState('');
//   const [showConfirm, setShowConfirm] = useState(false);
//   const [message, setMessage] = useState('');
//   const [assignment, setAssignment] = useState(null);
//   const [showPdfViewer, setShowPdfViewer] = useState(false);
//   const [pdfUrl, setPdfUrl] = useState(null);

//   const handleViewAssignment = async (e) => {
//     e.preventDefault();
//     try {
//       const token = localStorage.getItem('token');
//       const apiBase = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';
      
//       // Create PDF URL with token and inline=true for inline viewing
//       const viewUrl = `${apiBase}/api/assignments/${assignment._id}/download?token=${token}&inline=true`;
//       setPdfUrl(viewUrl);
//       setShowPdfViewer(true);
//     } catch (err) {
//       console.error('View error:', err);
//       alert('Error viewing file');
//     }
//   };

//   const handleDownloadAssignment = (e) => {
//     e.preventDefault();
//     try {
//       const token = localStorage.getItem('token');
//       const apiBase = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';
//       const downloadUrl = `${apiBase}/api/assignments/${assignment._id}/download?token=${token}&inline=true`;
//       window.open(downloadUrl, '_blank');
//     } catch (err) {
//       console.error('Download error:', err);
//       alert('Error downloading file');
//     }
//   };

//   useEffect(() => {
//     let mounted = true;
//     const fetchAssignment = async () => {
//       try {
//         const token = localStorage.getItem('token');
//         const apiBase = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';
//         const res = await fetch(`${apiBase}/api/assignments/${assignmentId}/preview`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
//         if (!res.ok) return;
//         const data = await res.json();
//         if (!mounted) return;
//         setAssignment(data);
//       } catch (err) {
//         // ignore
//       }
//     };
//     fetchAssignment();
//     return () => { mounted = false; };
//   }, [assignmentId]);

//   const handleSubmit = () => {
//     setError('');
//     if (!file && !notes) {
//       setError('Please upload a file or enter notes before submitting.');
//       return;
//     }
//     setShowConfirm(true);
//   };

//   const handleConfirm = async () => {
//     setError('');
//     try {
//       const form = new FormData();
//       if (file) form.append('file', file);
//       if (notes) form.append('answer', notes);
//       const token = localStorage.getItem('token');
//       const apiBase = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';
//       const res = await fetch(`${apiBase}/api/assignments/${assignmentId}/submit`, {
//         method: 'POST',
//         headers: token ? { Authorization: `Bearer ${token}` } : {},
//         body: form
//       });
//       const data = await res.json();
//       if (res.ok) {
//         setMessage('Assignment submitted successfully!');
//         setFile(null);
//         setNotes('');
//         setShowConfirm(false);
//         if (onSubmitted) onSubmitted(data);
//       } else {
//         setError(data.message || 'Submit failed');
//       }
//     } catch (err) {
//       console.error('submit error', err);
//       setError('Server error');
//     }
//   };

//   return (
//     <>
//       {/* PDF Viewer Modal */}
//       {showPdfViewer && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-lg w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
//             <div className="flex justify-between items-center p-4 border-b">
//               <h3 className="text-lg font-semibold">Assignment File</h3>
//               <button 
//                 onClick={() => setShowPdfViewer(false)}
//                 className="text-gray-600 hover:text-gray-800 text-2xl font-bold"
//               >
//                 ×
//               </button>
//             </div>
//             <div className="flex-1 overflow-auto p-4">
//               <iframe 
//                 src={pdfUrl} 
//                 className="w-full h-[70vh] border-0"
//                 title="Assignment PDF"
//                 frameBorder="0"
//                 style={{ minHeight: '600px' }}
//               />
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Main Assignment Form */}
//       <div className="bg-white p-6 rounded shadow space-y-4 mt-6">
//         <h2 className="text-lg font-semibold text-gray-800">Submit Assignment</h2>
//         {assignment && (
//           <div className="text-sm text-gray-600">
//             <div className="font-medium">{assignment.title}</div>
//             <div className="text-xs">{assignment.instructions}</div>
//             {assignment.file && (
//               <div className="mt-2 flex gap-3">
//                 <button 
//                   className="text-sm text-blue-600 hover:underline bg-none border-none cursor-pointer p-0"
//                   onClick={handleViewAssignment}
//                 >
//                   👁️ View File
//                 </button>
//                 <button 
//                   className="text-sm text-green-600 hover:underline bg-none border-none cursor-pointer p-0"
//                   onClick={handleDownloadAssignment}
//                 >
//                   ⬇️ Download File
//                 </button>
//               </div>
//             )}
//           </div>
//         )}
//         <p className="text-sm text-gray-600">
//           Please complete the following tasks:
//           <ul className="list-disc ml-5 mt-2 text-xs text-gray-500">
//             <li>Solve all problems in the worksheet</li>
//             <li>Show all work clearly</li>
//             <li>Submit as a single PDF</li>
//           </ul>
//         </p>
//         <input type="file" accept=".pdf" className="border p-2 rounded text-sm w-full" onChange={e => setFile(e.target.files[0])} />
//         <textarea placeholder="Add notes..." className="border p-2 rounded w-full text-sm" rows={3} value={notes} onChange={e => setNotes(e.target.value)}></textarea>
//         {error && <div className="text-red-600 text-sm text-center">{error}</div>}
//         {showConfirm && (
//           <div className="text-center mt-2">
//             <div className="mb-2 text-gray-700">Are you sure you want to submit this assignment?</div>
//             <button className="bg-green-600 text-white px-4 py-2 rounded mr-2" onClick={handleConfirm}>Confirm Submit</button>
//             <button className="bg-gray-400 text-white px-4 py-2 rounded" onClick={() => setShowConfirm(false)}>Cancel</button>
//           </div>
//         )}
//         <div className="flex gap-3 mt-2">
//           <button className="bg-gray-400 text-white px-4 py-2 rounded text-sm" onClick={() => { setFile(null); setNotes(''); setError(''); setMessage(''); }}>Cancel</button>
//           <button className="bg-indigo-600 text-white px-4 py-2 rounded text-sm" onClick={handleSubmit}>Submit</button>
//         </div>
//         {message && <div className="text-green-600 text-sm text-center mt-2">{message}</div>}
//       </div>
//     </>
//   );
// };

// export default AssignmentPopup;

import React, { useState, useEffect } from 'react';

const AssignmentPopup = ({ assignmentId, onSubmitted }) => {
  const [file, setFile] = useState(null);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [message, setMessage] = useState('');
  const [assignment, setAssignment] = useState(null);
  const [showPdfViewer, setShowPdfViewer] = useState(false);
  const [pdfUrl, setPdfUrl] = useState(null);

  // ✅ FIXED VIEW PDF (no download)
  const handleViewAssignment = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const apiBase = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';

      const res = await fetch(`${apiBase}/api/assignments/${assignment._id}/download`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!res.ok) throw new Error("Failed to load PDF");

      const blob = await res.blob();
      const pdfBlob = new Blob([blob], { type: 'application/pdf' });
      const url = URL.createObjectURL(pdfBlob);

      setPdfUrl(url);
      setShowPdfViewer(true);

    } catch (err) {
      console.error("View error:", err);
      alert("Error viewing file");
    }
  };

  // ✅ FIXED DOWNLOAD PDF (correct, not corrupted)
  const handleDownloadAssignment = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const apiBase = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';

      const res = await fetch(`${apiBase}/api/assignments/${assignment._id}/download`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!res.ok) throw new Error("Download failed");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = assignment.file?.filename || "assignment.pdf";
      a.click();

      URL.revokeObjectURL(url);

    } catch (err) {
      console.error("Download error:", err);
      alert("Error downloading file");
    }
  };

  useEffect(() => {
    let mounted = true;
    const fetchAssignment = async () => {
      try {
        const token = localStorage.getItem('token');
        const apiBase = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';
        const res = await fetch(`${apiBase}/api/assignments/${assignmentId}/preview`, { 
          headers: token ? { Authorization: `Bearer ${token}` } : {} 
        });

        if (!res.ok) return;
        const data = await res.json();
        if (!mounted) return;
        setAssignment(data);
      } catch (err) {
        // ignore
      }
    };
    fetchAssignment();
    return () => { mounted = false; };
  }, [assignmentId]);

  const handleSubmit = () => {
    setError('');
    if (!file && !notes) {
      setError('Please upload a file or enter notes before submitting.');
      return;
    }
    setShowConfirm(true);
  };

  const handleConfirm = async () => {
    setError('');
    try {
      const form = new FormData();
      if (file) form.append('file', file);
      if (notes) form.append('answer', notes);

      const token = localStorage.getItem('token');
      const apiBase = window.location.hostname === 'localhost' ? 'http://localhost:5000' : '';

      const res = await fetch(`${apiBase}/api/assignments/${assignmentId}/submit`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: form
      });

      const data = await res.json();
      if (res.ok) {
        setMessage('Assignment submitted successfully!');
        setFile(null);
        setNotes('');
        setShowConfirm(false);
        if (onSubmitted) onSubmitted(data);
      } else {
        setError(data.message || 'Submit failed');
      }
    } catch (err) {
      console.error('submit error', err);
      setError('Server error');
    }
  };

  return (
    <>
      {/* PDF Viewer Modal */}
      {showPdfViewer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="text-lg font-semibold">Assignment File</h3>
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
                title="Assignment PDF"
                frameBorder="0"
                style={{ minHeight: '600px' }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Main Assignment Form */}
      <div className="bg-white p-6 rounded shadow space-y-4 mt-6">
        <h2 className="text-lg font-semibold text-gray-800">Submit Assignment</h2>

        {assignment && (
          <div className="text-sm text-gray-600">
            <div className="font-medium">{assignment.title}</div>
            <div className="text-xs">{assignment.instructions}</div>

            {assignment.file && (
              <div className="mt-2 flex gap-3">
                <button 
                  className="text-sm text-blue-600 hover:underline bg-none border-none cursor-pointer p-0"
                  onClick={handleViewAssignment}
                >
                  👁️ View File
                </button>

                <button 
                  className="text-sm text-green-600 hover:underline bg-none border-none cursor-pointer p-0"
                  onClick={handleDownloadAssignment}
                >
                  ⬇️ Download File
                </button>
              </div>
            )}
          </div>
        )}

        <p className="text-sm text-gray-600">
          Please complete the following tasks:
          <ul className="list-disc ml-5 mt-2 text-xs text-gray-500">
            <li>Solve all problems in the worksheet</li>
            <li>Show all work clearly</li>
            <li>Submit as a single PDF</li>
          </ul>
        </p>

        <input 
          type="file" 
          accept=".pdf" 
          className="border p-2 rounded text-sm w-full" 
          onChange={e => setFile(e.target.files[0])} 
        />

        <textarea 
          placeholder="Add notes..." 
          className="border p-2 rounded w-full text-sm" 
          rows={3} 
          value={notes} 
          onChange={e => setNotes(e.target.value)}
        ></textarea>

        {error && <div className="text-red-600 text-sm text-center">{error}</div>}

        {showConfirm && (
          <div className="text-center mt-2">
            <div className="mb-2 text-gray-700">Are you sure you want to submit this assignment?</div>
            <button className="bg-green-600 text-white px-4 py-2 rounded mr-2" onClick={handleConfirm}>Confirm Submit</button>
            <button className="bg-gray-400 text-white px-4 py-2 rounded" onClick={() => setShowConfirm(false)}>Cancel</button>
          </div>
        )}

        <div className="flex gap-3 mt-2">
          <button 
            className="bg-gray-400 text-white px-4 py-2 rounded text-sm" 
            onClick={() => { setFile(null); setNotes(''); setError(''); setMessage(''); }}
          >
            Cancel
          </button>

          <button 
            className="bg-indigo-600 text-white px-4 py-2 rounded text-sm" 
            onClick={handleSubmit}
          >
            Submit
          </button>
        </div>

        {message && <div className="text-green-600 text-sm text-center mt-2">{message}</div>}
      </div>
    </>
  );
};

export default AssignmentPopup;
