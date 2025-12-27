import React, { useState } from 'react';
import { FaTimes, FaDownload, FaFileExcel } from 'react-icons/fa';
import * as XLSX from 'xlsx';

const BulkUploadModal = ({ isOpen, onClose, onUploadComplete }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploadResults, setUploadResults] = useState(null);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    // Validate file type
    const ext = selectedFile.name.split('.').pop().toLowerCase();
    if (!['xlsx', 'xls', 'csv'].includes(ext)) {
      setError('Only Excel (.xlsx, .xls) or CSV files are allowed');
      return;
    }

    setFile(selectedFile);
    setError('');
    setSuccess('');

    // Parse and preview
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const workbook = XLSX.read(evt.target.result, { type: 'binary' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json(sheet);

        if (data.length === 0) {
          setError('Excel file is empty');
          setFile(null);
          return;
        }

        // Show first 5 rows as preview
        setPreview(data.slice(0, 5));
        setError('');
      } catch (err) {
        setError('Failed to read file: ' + err.message);
        setFile(null);
      }
    };
    reader.readAsBinaryString(selectedFile);
  };

  const downloadTemplate = async () => {
    try {
      const response = await fetch('/api/users/template/download', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.status === 401) {
        setError('Session expired. Please login again.');
        localStorage.removeItem('token');
        setTimeout(() => window.location.href = '/login', 2000);
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to download template');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'user-template.xlsx';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      setError('Error downloading template: ' + err.message);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/users/bulk-upload', {
        method: 'POST',
        body: formData
      });

      if (response.status === 401) {
        setError('Session expired. Please login again.');
        localStorage.removeItem('token');
        setTimeout(() => window.location.href = '/login', 2000);
        setLoading(false);
        return;
      }

      if (!response.ok) {
        const errorText = await response.text();
        let errorMsg = 'Upload failed';
        try {
          const errorData = JSON.parse(errorText);
          errorMsg = errorData.message || errorMsg;
        } catch (e) {
          errorMsg = `Server error: ${response.status}`;
        }
        throw new Error(errorMsg);
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Upload failed');
      }

      setUploadResults(data.results);
      setSuccess(data.message);

      // Reset after success
      setTimeout(() => {
        onUploadComplete();
        setFile(null);
        setPreview([]);
        setUploadResults(null);
        onClose();
      }, 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl p-6 my-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Bulk Upload Users</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition"
          >
            <FaTimes size={24} />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded border border-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-100 text-green-700 rounded border border-green-300">
            {success}
          </div>
        )}

        {/* Template Download */}
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-800 mb-1">Need a Template?</h3>
              <p className="text-sm text-gray-600">
                Download the Excel template to see the required format for bulk upload
              </p>
            </div>
            <button
              onClick={downloadTemplate}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition whitespace-nowrap"
            >
              <FaDownload size={16} />
              Download Template
            </button>
          </div>
        </div>

        {/* File Upload */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Select Excel File <span className="text-red-500">*</span>
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition cursor-pointer">
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileSelect}
              className="hidden"
              id="file-input"
              disabled={loading}
            />
            <label htmlFor="file-input" className="cursor-pointer flex flex-col items-center">
              <FaFileExcel size={32} className="text-gray-400 mb-2" />
              <span className="text-gray-600 font-medium">
                {file ? file.name : 'Click to select Excel file'}
              </span>
              <span className="text-sm text-gray-500 mt-1">
                Supported: .xlsx, .xls, .csv
              </span>
            </label>
          </div>
        </div>

        {/* Preview */}
        {preview.length > 0 && (
          <div className="mb-6">
            <h3 className="font-semibold text-gray-800 mb-3">Preview (First 5 rows)</h3>
            <div className="overflow-x-auto border border-gray-300 rounded-lg">
              <table className="w-full text-sm">
                <thead className="bg-gray-100 border-b">
                  <tr>
                    {Object.keys(preview[0]).map((key) => (
                      <th key={key} className="px-4 py-2 text-left text-gray-700 font-semibold">
                        {key}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview.map((row, idx) => (
                    <tr key={idx} className="border-b hover:bg-gray-50">
                      {Object.values(row).map((val, idx) => (
                        <td key={idx} className="px-4 py-2 text-gray-700">
                          {val || '-'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Showing first 5 rows of {file ? 'selected file' : 'data'}
            </p>
          </div>
        )}

        {/* Upload Results */}
        {uploadResults && (
          <div className="mb-6 space-y-3">
            {uploadResults.created.length > 0 && (
              <div className="p-3 bg-green-50 border border-green-200 rounded">
                <h4 className="font-semibold text-green-800 mb-2">
                  ✓ Created ({uploadResults.created.length})
                </h4>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {uploadResults.created.map((user, idx) => (
                    <p key={idx} className="text-sm text-green-700">
                      {user.name} ({user.email}) - {user.role}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {uploadResults.failed.length > 0 && (
              <div className="p-3 bg-red-50 border border-red-200 rounded">
                <h4 className="font-semibold text-red-800 mb-2">
                  ✗ Failed ({uploadResults.failed.length})
                </h4>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {uploadResults.failed.map((item, idx) => (
                    <p key={idx} className="text-sm text-red-700">
                      {item.row?.Name || 'Unknown'}: {item.error}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition"
            disabled={loading}
          >
            Close
          </button>
          {!uploadResults && (
            <button
              onClick={handleUpload}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition disabled:bg-gray-400"
              disabled={loading || !file}
            >
              {loading ? 'Uploading...' : 'Upload Users'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BulkUploadModal;
