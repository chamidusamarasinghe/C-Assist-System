import React, { useState, useEffect } from 'react';

const NoticeForm = ({ onNoticeCreated }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [audienceType, setAudienceType] = useState('All');
  const [recipients, setRecipients] = useState([]);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [expiryDate, setExpiryDate] = useState('');
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (audienceType === 'Custom') {
      fetchUsers();
    }
  }, [audienceType]);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/notices/users/for-notice?role=All', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        const users = await res.json();
        setAvailableUsers(users);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  const handleAddRecipient = (userId) => {
    if (!recipients.includes(userId)) {
      setRecipients([...recipients, userId]);
    }
  };

  const handleRemoveRecipient = (userId) => {
    setRecipients(recipients.filter(id => id !== userId));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title.trim() || !description.trim()) {
      setMessage('Title and description are required');
      return;
    }

    try {
      setLoading(true);
      setMessage('');
      const token = localStorage.getItem('token');
      
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('audienceType', audienceType);
      formData.append('recipients', JSON.stringify(audienceType === 'Custom' ? recipients : []));
      if (expiryDate) formData.append('expiryDate', expiryDate);
      files.forEach(file => formData.append('files', file));

      const res = await fetch('/api/notices', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to create notice');
      }

      const data = await res.json();
      setMessage('✅ Notice published successfully!');
      
      // Reset form
      setTitle('');
      setDescription('');
      setAudienceType('All');
      setRecipients([]);
      setExpiryDate('');
      setFiles([]);
      
      if (onNoticeCreated) {
        onNoticeCreated(data.notice);
      }

      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error('Error creating notice:', err);
      setMessage('❌ ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 shadow rounded space-y-4">
      <h2 className="text-lg font-semibold">➕ Add New Notice</h2>
      
      {message && (
        <div className={`p-3 rounded ${message.includes('✅') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Notice Title"
          className="w-full border p-2 rounded text-sm"
          required
        />
        
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter description"
          rows={4}
          className="w-full border p-2 rounded text-sm"
          required
        />

        <div className="space-y-2">
          <label className="text-sm font-medium">Attach files (optional)</label>
          <input
            type="file"
            multiple
            onChange={(e) => setFiles(Array.from(e.target.files))}
            className="block w-full text-sm"
          />
          {files.length > 0 && (
            <p className="text-xs text-gray-600">{files.length} file(s) selected</p>
          )}
        </div>
        
        <div className="grid md:grid-cols-2 gap-4">
          <select
            value={audienceType}
            onChange={(e) => setAudienceType(e.target.value)}
            className="border p-2 rounded text-sm"
          >
            <option value="All">All (Students & Lecturers)</option>
            <option value="Students">Students Only</option>
            <option value="Lecturers">Lecturers Only</option>
            <option value="Custom">Custom (Select Specific Users)</option>
          </select>
          
          <input
            type="date"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
            className="border p-2 rounded text-sm"
            placeholder="Expiry Date (optional)"
          />
        </div>

        {audienceType === 'Custom' && (
          <div className="border p-3 rounded bg-gray-50 space-y-3">
            <label className="text-sm font-medium">Select Recipients</label>
            <div className="max-h-48 overflow-y-auto border rounded p-2 bg-white space-y-2">
              {availableUsers.map(user => (
                <label key={user._id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={recipients.includes(user._id)}
                    onChange={(e) => e.target.checked ? handleAddRecipient(user._id) : handleRemoveRecipient(user._id)}
                    className="w-4 h-4"
                  />
                  <span>{user.name || user.username} ({user.role})</span>
                </label>
              ))}
            </div>
            <p className="text-xs text-gray-500">Selected: {recipients.length}</p>
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => {
              setTitle('');
              setDescription('');
              setAudienceType('All');
              setRecipients([]);
              setExpiryDate('');
              setFiles([]);
            }}
            className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? 'Publishing...' : 'Publish Notice'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default NoticeForm;
