import React, { useEffect, useState } from 'react';
import { FaEdit, FaTrash } from 'react-icons/fa';

const NoticeTable = ({ refreshTrigger }) => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const [editingNotice, setEditingNotice] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editAudienceType, setEditAudienceType] = useState('All');
  const [editRecipients, setEditRecipients] = useState([]);
  const [editExpiryDate, setEditExpiryDate] = useState('');
  const [editFiles, setEditFiles] = useState([]);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchNotices();
  }, [refreshTrigger]);

  useEffect(() => {
    if (editingNotice && editAudienceType === 'Custom') {
      fetchUsers();
    }
  }, [editingNotice, editAudienceType]);

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch('/api/notices', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setNotices(data.notices || []);
      }
    } catch (err) {
      console.error('Error fetching notices:', err);
      setMessage('Failed to load notices');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/notices/users/for-notice?role=All', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const users = await res.json();
        setAvailableUsers(users);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  const handleDelete = async (noticeId) => {
    if (!window.confirm('Are you sure you want to delete this notice?')) return;

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/notices/${noticeId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (res.ok) {
        setMessage('✅ Notice deleted');
        fetchNotices();
        setTimeout(() => setMessage(''), 2000);
      } else {
        setMessage('❌ Failed to delete notice');
      }
    } catch (err) {
      console.error('Error deleting notice:', err);
      setMessage('❌ Error deleting notice');
    }
  };

  const getAudienceDisplay = (notice) => {
    const type = notice.audience?.type;
    if (type === 'Custom') {
      return `Custom (${notice.audience?.recipients?.length || 0})`;
    }
    return type || 'All';
  };

  const getStatusColor = (status) => {
    if (status === 'Expired') return 'text-red-600';
    if (status === 'Active') return 'text-green-600';
    return 'text-yellow-600';
  };

  const startEdit = (notice) => {
    setEditingNotice(notice);
    setEditTitle(notice.title || '');
    setEditDescription(notice.description || '');
    const type = notice.audience?.type || 'All';
    setEditAudienceType(type);
    const recips = (notice.audience?.recipients || []).map(r => (r._id || r).toString());
    setEditRecipients(recips);
    setEditExpiryDate(notice.expiryDate ? new Date(notice.expiryDate).toISOString().split('T')[0] : '');
    setEditFiles([]);
    setMessage('');
  };

  const cancelEdit = () => {
    setEditingNotice(null);
    setEditFiles([]);
  };

  const toggleRecipient = (userId, checked) => {
    if (checked) {
      if (!editRecipients.includes(userId)) {
        setEditRecipients([...editRecipients, userId]);
      }
    } else {
      setEditRecipients(editRecipients.filter(id => id !== userId));
    }
  };

  const submitEdit = async (e) => {
    e.preventDefault();
    if (!editingNotice) return;
    if (!editTitle.trim() || !editDescription.trim()) {
      setMessage('Title and description are required');
      return;
    }
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('title', editTitle.trim());
      formData.append('description', editDescription.trim());
      formData.append('audienceType', editAudienceType);
      formData.append('recipients', JSON.stringify(editAudienceType === 'Custom' ? editRecipients : []));
      if (editExpiryDate) formData.append('expiryDate', editExpiryDate);
      editFiles.forEach(file => formData.append('files', file));

      const res = await fetch(`/api/notices/${editingNotice._id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to update notice');
      }

      setMessage('✅ Notice updated');
      setEditingNotice(null);
      setEditFiles([]);
      fetchNotices();
      setTimeout(() => setMessage(''), 2000);
    } catch (err) {
      console.error('Error updating notice:', err);
      setMessage('❌ ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white p-6 shadow rounded">
        <p className="text-center text-gray-500">Loading notices...</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 shadow rounded overflow-x-auto">
      <h2 className="text-lg font-semibold mb-4">📋 Current Notices</h2>
      
      {message && (
        <div className={`p-3 rounded mb-4 ${message.includes('✅') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      {editingNotice && (
        <form onSubmit={submitEdit} className="mb-6 border rounded p-4 bg-gray-50 space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold">Editing: {editingNotice.title}</h3>
            <button type="button" onClick={cancelEdit} className="text-sm text-gray-600 hover:underline">Close</button>
          </div>
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="w-full border p-2 rounded text-sm"
            placeholder="Title"
            required
          />
          <textarea
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            className="w-full border p-2 rounded text-sm"
            rows={4}
            placeholder="Description"
            required
          />
          <div className="grid md:grid-cols-2 gap-3">
            <select
              value={editAudienceType}
              onChange={(e) => setEditAudienceType(e.target.value)}
              className="border p-2 rounded text-sm"
            >
              <option value="All">All (Students & Lecturers)</option>
              <option value="Students">Students Only</option>
              <option value="Lecturers">Lecturers Only</option>
              <option value="Custom">Custom (Select Specific Users)</option>
            </select>
            <input
              type="date"
              value={editExpiryDate}
              onChange={(e) => setEditExpiryDate(e.target.value)}
              className="border p-2 rounded text-sm"
            />
          </div>

          {editAudienceType === 'Custom' && (
            <div className="border p-3 rounded bg-white space-y-2 max-h-48 overflow-y-auto">
              {availableUsers.map(user => (
                <label key={user._id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={editRecipients.includes(user._id)}
                    onChange={(e) => toggleRecipient(user._id, e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span>{user.name || user.username} ({user.role})</span>
                </label>
              ))}
              <p className="text-xs text-gray-500">Selected: {editRecipients.length}</p>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-sm font-medium">Add more attachments (optional)</label>
            <input
              type="file"
              multiple
              onChange={(e) => setEditFiles(Array.from(e.target.files))}
              className="block w-full text-sm"
            />
            {editFiles.length > 0 && (
              <p className="text-xs text-gray-600">{editFiles.length} file(s) selected</p>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={cancelEdit}
              className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}

      {notices.length === 0 ? (
        <p className="text-center text-gray-500">No notices yet</p>
      ) : (
        <table className="w-full text-sm text-left">
          <thead className="border-b text-gray-700">
            <tr>
              <th>Title</th>
              <th>Audience</th>
              <th>Files</th>
              <th>Created On</th>
              <th>Expires</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {notices.map(notice => (
              <tr key={notice._id} className="border-b hover:bg-gray-50">
                <td className="font-medium">{notice.title}</td>
                <td>{getAudienceDisplay(notice)}</td>
                <td className="max-w-xs">
                  {notice.attachments && notice.attachments.length > 0 ? (
                    <div className="flex flex-col gap-1">
                      {notice.attachments.map(file => (
                        <a
                          key={file.fileName}
                          href={file.path || `/uploads/${file.fileName}`}
                          download={file.originalName || file.fileName}
                          className="text-blue-600 hover:underline truncate"
                        >
                          {file.originalName || file.fileName}
                        </a>
                      ))}
                    </div>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
                <td>{new Date(notice.createdAt).toLocaleDateString()}</td>
                <td>{notice.expiryDate ? new Date(notice.expiryDate).toLocaleDateString() : 'Never'}</td>
                <td className={getStatusColor(notice.status)}>
                  {notice.status}
                </td>
                <td className="flex gap-2 text-gray-500">
                  <FaEdit
                    className="cursor-pointer hover:text-blue-600"
                    title="Edit"
                    onClick={() => startEdit(notice)}
                  />
                  <FaTrash 
                    className="cursor-pointer hover:text-red-600"
                    onClick={() => handleDelete(notice._id)}
                    title="Delete"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default NoticeTable;
