import React, { useState, useEffect } from 'react';
import { FaEdit, FaTrash, FaDownload, FaTimes } from 'react-icons/fa';
import axios from 'axios';

const NoticeTable = ({ refreshTrigger }) => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editModal, setEditModal] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState(null);
  const [showDownloadMenu, setShowDownloadMenu] = useState(null);
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    department: '',
    semester: '',
    year: '',
    audience: 'All',
    expiryDate: ''
  });

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    fetchNotices();
  }, [refreshTrigger]);

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/notices/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotices(res.data || []);
      setError('');
    } catch (err) {
      console.error('Error fetching notices:', err);
      setError('Failed to load notices');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (notice) => {
    setSelectedNotice(notice);
    setEditForm({
      title: notice.title || '',
      description: notice.description || '',
      department: notice.department || '',
      semester: notice.semester || '',
      year: notice.year || '',
      audience: notice.audience?.type || 'All',
      expiryDate: notice.expiryDate ? new Date(notice.expiryDate).toISOString().split('T')[0] : ''
    });
    setEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${API_URL}/notices/${selectedNotice._id}`,
        {
          title: editForm.title,
          description: editForm.description,
          department: editForm.department,
          semester: editForm.semester,
          year: editForm.year,
          audienceType: editForm.audience,
          expiryDate: editForm.expiryDate
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setEditModal(false);
      fetchNotices();
      alert('Notice updated successfully');
    } catch (err) {
      console.error('Update error:', err);
      alert('Failed to update notice');
    }
  };

  const handleDownloadFile = async (noticeId, file) => {
    try {
      const token = localStorage.getItem('token');
      console.log('Downloading file:', { noticeId, fileName: file.fileName });
      
      const response = await axios.get(
        `${API_URL}/notices/download/${noticeId}/${file.fileName}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob'
        }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', file.originalName || 'download');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      setShowDownloadMenu(null); // Close menu after download
    } catch (err) {
      console.error('Download error:', err);
      alert('Failed to download file: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDelete = async (noticeId) => {
    if (!window.confirm('Are you sure you want to delete this notice?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/notices/${noticeId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchNotices();
      alert('Notice deleted successfully');
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete notice');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active':
        return 'text-green-600';
      case 'Expired':
        return 'text-red-600';
      case 'Draft':
        return 'text-yellow-600';
      default:
        return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded shadow">
        <p className="text-center text-gray-500">Loading notices...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-6 rounded shadow">
        <p className="text-center text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white p-6 rounded shadow">
        <h2 className="text-lg font-semibold mb-4">Notice List</h2>
        {notices.length === 0 ? (
          <p className="text-center text-gray-500">No notices found</p>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="border-b text-gray-700">
              <tr>
                <th className="pb-2">Title</th>
                <th className="pb-2">Department</th>
                <th className="pb-2">Semester</th>
                <th className="pb-2">Year</th>
                <th className="pb-2">Audience</th>
                <th className="pb-2">Created</th>
                <th className="pb-2">Expires</th>
                <th className="pb-2">Status</th>
                <th className="pb-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {notices.map((notice) => (
                <tr key={notice._id} className="border-b hover:bg-gray-50">
                  <td className="py-2">{notice.title}</td>
                  <td className="py-2">{notice.department || '-'}</td>
                  <td className="py-2">{notice.semester ? `Semester ${notice.semester}` : '-'}</td>
                  <td className="py-2">{notice.year || '-'}</td>
                  <td className="py-2">{notice.audience?.type || '-'}</td>
                  <td className="py-2">{new Date(notice.createdAt).toLocaleDateString()}</td>
                  <td className="py-2">
                    {notice.expiryDate ? new Date(notice.expiryDate).toLocaleDateString() : '-'}
                  </td>
                  <td className={`py-2 font-medium ${getStatusColor(notice.status)}`}>
                    {notice.status}
                  </td>
                  <td className="py-2">
                    <div className="flex gap-2 text-gray-500">
                    {notice.attachments && notice.attachments.length > 0 && (
                      <div className="relative">
                        <FaDownload 
                          className="cursor-pointer hover:text-green-600" 
                          title="Download files"
                          onClick={() => {
                            if (notice.attachments.length === 1) {
                              handleDownloadFile(notice._id, notice.attachments[0]);
                            } else {
                              setShowDownloadMenu(showDownloadMenu === notice._id ? null : notice._id);
                            }
                          }}
                        />
                        {showDownloadMenu === notice._id && notice.attachments.length > 1 && (
                          <div className="absolute bg-white border border-gray-300 rounded shadow-lg p-2 w-64 z-50 left-0 top-8">
                            <div className="mb-2 font-semibold text-gray-700 border-b pb-1">Select file to download:</div>
                            {notice.attachments.map((file, idx) => (
                              <button
                                key={idx}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDownloadFile(notice._id, file);
                                }}
                                className="block text-blue-600 hover:bg-blue-50 truncate w-full text-left py-2 px-2 rounded text-sm"
                              >
                                📎 {file.originalName}
                              </button>
                            ))}
                            <button
                              onClick={() => setShowDownloadMenu(null)}
                              className="mt-2 w-full text-gray-500 hover:bg-gray-100 py-1 px-2 rounded text-xs"
                            >
                              Close
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                      <FaEdit 
                        className="cursor-pointer hover:text-blue-600" 
                        title="Edit"
                        onClick={() => handleEdit(notice)}
                      />
                      <FaTrash
                        className="cursor-pointer hover:text-red-600"
                        onClick={() => handleDelete(notice._id)}
                        title="Delete"
                      />
                    </div>
                  </td>
                </tr>
                ))}
            </tbody>
          </table>
          </div>
        )}
      </div>      {/* Edit Modal */}
      {editModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Edit Notice</h2>
              <button 
                onClick={() => setEditModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <FaTimes size={24} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Notice Title *</label>
                <input
                  type="text"
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className="w-full border p-2 rounded text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description *</label>
                <textarea
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  rows={4}
                  className="w-full border p-2 rounded text-sm"
                  required
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Department</label>
                  <input
                    type="text"
                    value={editForm.department}
                    onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                    className="w-full border p-2 rounded text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Semester</label>
                  <select
                    value={editForm.semester}
                    onChange={(e) => setEditForm({ ...editForm, semester: e.target.value })}
                    className="w-full border p-2 rounded text-sm"
                  >
                    <option value="">Select Semester</option>
                    <option value="1">Semester 1</option>
                    <option value="2">Semester 2</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Year</label>
                  <input
                    type="text"
                    value={editForm.year}
                    onChange={(e) => setEditForm({ ...editForm, year: e.target.value })}
                    className="w-full border p-2 rounded text-sm"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Audience</label>
                  <select
                    value={editForm.audience}
                    onChange={(e) => setEditForm({ ...editForm, audience: e.target.value })}
                    className="w-full border p-2 rounded text-sm"
                  >
                    <option value="All">All</option>
                    <option value="Students">Students</option>
                    <option value="Lecturers">Lecturers</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Expiry Date</label>
                  <input
                    type="date"
                    value={editForm.expiryDate}
                    onChange={(e) => setEditForm({ ...editForm, expiryDate: e.target.value })}
                    className="w-full border p-2 rounded text-sm"
                  />
                </div>
              </div>

              {selectedNotice?.attachments && selectedNotice.attachments.length > 0 && (
                <div>
                  <label className="block text-sm font-medium mb-1">Attached Files</label>
                  <div className="space-y-1">
                    {selectedNotice.attachments.map((file, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                        <span>📎 {file.originalName}</span>
                        <button
                          type="button"
                          onClick={() => handleDownloadFile(selectedNotice._id, file)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          Download
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setEditModal(false)}
                  className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  Update Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default NoticeTable;